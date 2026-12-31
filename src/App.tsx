import {ChangeEvent, DragEvent, useEffect, useMemo, useRef, useState} from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Box,
  CheckCircle2,
  ClipboardPaste,
  Download,
  FileArchive,
  FolderUp,
  Hammer,
  Moon,
  Sun,
  Trash2,
} from 'lucide-react';
import {
  BuildHistoryEntry,
  BuildResult,
  GeminiEditResponse,
  GeminiEditTurn,
  ModConfig,
  ModRequirement,
  ModTemplate,
  OutputFormat,
  VirtualFile,
} from './types/mod';
import {detectCode, slugifyModId} from './lib/codeDetector';
import {buildModArchive, formatBytes, triggerDownload} from './lib/modBuilder';
import {analyzeRequirements, formatRequirementsText} from './lib/requirementsAnalyzer';
import {generatePackIconPng} from './lib/iconGenerator';
import {FileTree} from './components/FileTree';
import {CodePreview} from './components/CodePreview';
import {ModSettingsDrawer} from './components/ModSettingsDrawer';
import {TemplateGalleryModal} from './components/TemplateGalleryModal';
import {HistoryPanel} from './components/HistoryPanel';
import {GuideModal} from './components/GuideModal';
import {GeminiPromptBar} from './components/GeminiPromptBar';
import {RequirementsPanel} from './components/RequirementsPanel';

const HISTORY_STORAGE_KEY = 'blockforge_build_history_v1';
const THEME_STORAGE_KEY = 'blockforge_theme';

function loadTheme(): 'light' | 'dark' {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

const DEFAULT_CONFIG: ModConfig = {
  name: 'Mod Của Tôi',
  modId: 'my_custom_mod',
  version: '1.0.0',
  author: 'BlockForge Creator',
  description: 'Mod được đóng gói tự động bằng BlockForge.',
  format: 'mcaddon',
  javaLoader: 'fabric',
  bedrockType: 'addon',
  mcVersionJava: '1.21.1',
  mcVersionBedrock: '1.21.0',
  scriptApiVersion: '1.13.0',
  autoDetect: true,
  iconMotif: 'block',
  iconColor: '#2563EB',
  customIconDataUrl: null,
  includeGradleExtras: true,
  enableFunctionTick: true,
};

function loadHistory(): BuildHistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 50) : [];
  } catch {
    return [];
  }
}

function computeLineDiff(before: string, after: string): {added: number; removed: number} {
  const beforeLines = before.trim() ? before.split('\n') : [];
  const afterLines = after.trim() ? after.split('\n') : [];
  const counts = new Map<string, number>();
  for (const line of beforeLines) {
    counts.set(line, (counts.get(line) || 0) + 1);
  }
  let kept = 0;
  for (const line of afterLines) {
    const c = counts.get(line) || 0;
    if (c > 0) {
      counts.set(line, c - 1);
      kept += 1;
    }
  }
  return {
    added: Math.max(0, afterLines.length - kept),
    removed: Math.max(0, beforeLines.length - kept),
  };
}

export default function App() {
  const [code, setCode] = useState<string>('');
  const [config, setConfig] = useState<ModConfig>(DEFAULT_CONFIG);
  const [buildResult, setBuildResult] = useState<BuildResult | null>(null);
  const [isBuilding, setIsBuilding] = useState<boolean>(false);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [mobilePane, setMobilePane] = useState<'editor' | 'output'>('editor');
  const [theme, setTheme] = useState<'light' | 'dark'>(loadTheme);

  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [templatesOpen, setTemplatesOpen] = useState<boolean>(false);
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);
  const [guideOpen, setGuideOpen] = useState<boolean>(false);

  const [history, setHistory] = useState<BuildHistoryEntry[]>(loadHistory);
  const [toast, setToast] = useState<string | null>(null);
  const [geminiLoading, setGeminiLoading] = useState<boolean>(false);
  const [geminiStatus, setGeminiStatus] = useState<string | null>(null);
  const [geminiError, setGeminiError] = useState<string | null>(null);
  const [geminiTurns, setGeminiTurns] = useState<GeminiEditTurn[]>([]);
  const [aiRequirements, setAiRequirements] = useState<ModRequirement[]>([]);
  const [aiInstallNotes, setAiInstallNotes] = useState<string[]>([]);
  const [outputTab, setOutputTab] = useState<'files' | 'notes'>('files');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const buildIdRef = useRef<number>(0);
  const geminiAbortRef = useRef<AbortController | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Synchronous auto-detection
  const detection = useMemo(() => detectCode(code), [code]);

  // Effective config combines auto-detected fields when autoDetect is ON
  const effectiveConfig: ModConfig = useMemo(() => {
    if (!config.autoDetect || !code.trim()) return config;
    return {
      ...config,
      format: detection.format,
      javaLoader: detection.javaLoader,
      bedrockType: detection.bedrockType,
      name:
        config.name === DEFAULT_CONFIG.name || !config.name.trim()
          ? detection.suggestedName
          : config.name,
      modId:
        config.modId === DEFAULT_CONFIG.modId || !config.modId.trim()
          ? detection.suggestedModId
          : config.modId,
    };
  }, [config, code, detection]);

  // Live dependency & requirement analysis
  const requirementsReport = useMemo(
    () =>
      analyzeRequirements(
        code,
        effectiveConfig,
        detection,
        aiRequirements,
        aiInstallNotes,
      ),
    [code, effectiveConfig, detection, aiRequirements, aiInstallNotes],
  );

  // Auto-build archive whenever code or effective config changes
  useEffect(() => {
    if (!code.trim()) {
      setBuildResult(null);
      setSelectedPath(null);
      setIsBuilding(false);
      return;
    }

    const currentBuildId = ++buildIdRef.current;
    setIsBuilding(true);

    const timer = window.setTimeout(async () => {
      try {
        const reqText = formatRequirementsText(effectiveConfig.name, requirementsReport);
        const result = await buildModArchive(effectiveConfig, detection, reqText);
        if (currentBuildId !== buildIdRef.current) return;
        setBuildResult(result);
        setSelectedPath((prev) => {
          if (prev && result.files.some((f) => f.path === prev)) return prev;
          const preferred =
            result.files.find((f) => f.path.endsWith('manifest.json')) ||
            result.files.find((f) => f.path.endsWith('fabric.mod.json')) ||
            result.files.find((f) => f.path.endsWith('mods.toml')) ||
            result.files[0];
          return preferred?.path || null;
        });
      } catch {
        // Keep last valid build result
      } finally {
        if (currentBuildId === buildIdRef.current) setIsBuilding(false);
      }
    }, 240);

    return () => window.clearTimeout(timer);
  }, [code, effectiveConfig, detection, requirementsReport]);

  const selectedFile: VirtualFile | null = useMemo(() => {
    if (!buildResult || !selectedPath) return null;
    return buildResult.files.find((f) => f.path === selectedPath) || null;
  }, [buildResult, selectedPath]);

  const iconPreviewUrl = useMemo(
    () =>
      effectiveConfig.customIconDataUrl ||
      generatePackIconPng(effectiveConfig.iconMotif, effectiveConfig.iconColor, 64).dataUrl,
    [effectiveConfig.customIconDataUrl, effectiveConfig.iconMotif, effectiveConfig.iconColor],
  );

  const errorCount = detection.diagnostics.filter((d) => d.severity === 'error').length;
  const warningCount = detection.diagnostics.filter((d) => d.severity === 'warning').length;
  const lineCount = code ? code.split('\n').length : 0;

  const updateConfig = (patch: Partial<ModConfig>) => {
    setConfig((prev) => ({...prev, ...patch}));
  };

  const handleSelectFormatMode = (mode: 'auto' | OutputFormat) => {
    if (mode === 'auto') {
      updateConfig({autoDetect: true});
      showToast('Đã bật tự nhận diện định dạng từ code');
    } else {
      updateConfig({format: mode, autoDetect: false});
      showToast(`Đã chuyển sang xuất file .${mode}`);
    }
  };

  const handleApplyTemplate = (tpl: ModTemplate) => {
    setCode(tpl.code);
    setAiRequirements([]);
    setAiInstallNotes([]);
    setConfig((prev) => ({
      ...prev,
      ...tpl.configOverrides,
      autoDetect: false,
      name: tpl.configOverrides?.name || tpl.title,
      modId: tpl.configOverrides?.modId || slugifyModId(tpl.title),
    }));
    setSelectedPath(null);
    setMobilePane('editor');
    showToast(`Đã nạp mẫu "${tpl.title}" — đang tự đóng gói`);
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        showToast('Clipboard đang trống');
        return;
      }
      const next = detectCode(text);
      setCode(text);
      setConfig((prev) => ({
        ...prev,
        autoDetect: true,
        name: next.suggestedName,
        modId: next.suggestedModId,
      }));
      showToast('Đã dán code và tự nhận diện định dạng');
    } catch {
      showToast('Không thể đọc clipboard — hãy nhấn Ctrl+V trực tiếp vào ô code');
    }
  };

  const handleImportFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const parts: string[] = [];

    for (const file of files) {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            updateConfig({customIconDataUrl: reader.result});
            showToast(`Đã cập nhật icon từ ${file.name}`);
          }
        };
        reader.readAsDataURL(file);
        continue;
      }
      const text = await file.text();
      if (files.length === 1 && !code.trim()) {
        parts.push(text);
      } else {
        parts.push(`// file: ${file.name}\n${text}`);
      }
    }

    if (parts.length > 0) {
      const combined = parts.join('\n\n');
      const next = detectCode(combined);
      setCode(combined);
      setConfig((prev) => ({
        ...prev,
        autoDetect: true,
        name: next.suggestedName,
        modId: next.suggestedModId,
      }));
      showToast(`Đã nhập ${parts.length} tệp code`);
    }
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    await handleImportFiles(e.dataTransfer.files);
  };

  const saveBuildToHistory = (result: BuildResult) => {
    const entry: BuildHistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: effectiveConfig.name,
      modId: effectiveConfig.modId,
      version: effectiveConfig.version,
      format: result.format,
      javaLoader: effectiveConfig.javaLoader,
      fileName: result.fileName,
      fileCount: result.files.length,
      totalBytes: result.totalBytes,
      code,
      config: effectiveConfig,
      savedAt: Date.now(),
    };
    const next = [entry, ...history.filter((h) => h.fileName !== entry.fileName || h.code !== entry.code)].slice(0, 50);
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage full or disabled
    }
  };

  const handleDownloadMain = async () => {
    if (!code.trim()) {
      showToast('Hãy dán code trước khi tải xuống');
      return;
    }
    const reqText = formatRequirementsText(effectiveConfig.name, requirementsReport);
    const result = buildResult || (await buildModArchive(effectiveConfig, detection, reqText));
    triggerDownload(result.archiveBlob, result.fileName);
    saveBuildToHistory(result);
    showToast(`Đã tải xuống ${result.fileName}`);
  };

  const handleDownloadGradle = () => {
    if (!buildResult?.gradleBlob || !buildResult.gradleFileName) return;
    triggerDownload(buildResult.gradleBlob, buildResult.gradleFileName);
    showToast(`Đã tải bộ source Gradle ${buildResult.gradleFileName}`);
  };

  const handleManualRebuild = async () => {
    if (!code.trim()) {
      showToast('Chưa có code để build');
      return;
    }
    setIsBuilding(true);
    try {
      const reqText = formatRequirementsText(effectiveConfig.name, requirementsReport);
      const result = await buildModArchive(effectiveConfig, detection, reqText);
      setBuildResult(result);
      showToast(`Đã build lại ${result.fileName} (${result.durationMs}ms)`);
    } finally {
      setIsBuilding(false);
    }
  };

  const handleRestoreHistory = (entry: BuildHistoryEntry) => {
    setCode(entry.code);
    setConfig(entry.config);
    setSelectedPath(null);
    showToast(`Đã khôi phục "${entry.name}"`);
  };

  const handleDeleteHistory = (id: string) => {
    const next = history.filter((item) => item.id !== id);
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleCancelGemini = () => {
    if (geminiAbortRef.current) {
      geminiAbortRef.current.abort();
      geminiAbortRef.current = null;
    }
  };

  const handleGeminiEdit = async (prompt: string): Promise<boolean> => {
    if (geminiAbortRef.current) geminiAbortRef.current.abort();
    const controller = new AbortController();
    geminiAbortRef.current = controller;

    setGeminiLoading(true);
    setGeminiStatus('Đang gửi yêu cầu tới Gemini...');
    setGeminiError(null);
    const snapshotCode = code;
    const snapshotConfig = effectiveConfig;

    try {
      const response = await fetch('/api/gemini/edit-mod-stream', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        signal: controller.signal,
        body: JSON.stringify({
          prompt,
          code: snapshotCode,
          format: snapshotConfig.format,
          javaLoader: snapshotConfig.javaLoader,
          bedrockType: snapshotConfig.bedrockType,
          modName: snapshotConfig.name,
          modId: snapshotConfig.modId,
          mcVersion:
            snapshotConfig.format === 'jar'
              ? snapshotConfig.mcVersionJava
              : snapshotConfig.mcVersionBedrock,
          diagnostics: detection.diagnostics
            .filter((d) => d.severity !== 'info')
            .map((d) => `${d.file ? `[${d.file}] ` : ''}${d.message}`),
          history: geminiTurns.slice(-10).map((t) => ({
            prompt: t.prompt,
            summary: t.summary,
          })),
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || !contentType.includes('text/event-stream') || !response.body) {
        if (response.status === 404 || response.status === 405 || contentType.includes('text/html')) {
          setGeminiError(
            'AI Gemini cần chạy kèm máy chủ BlockForge (server.ts). Trên GitHub Pages tĩnh, bạn vẫn dán code, chọn mẫu và tự build mod offline bình thường.',
          );
          return false;
        }
        const errPayload = (await response.json().catch(() => ({}))) as {error?: string};
        setGeminiError(errPayload.error || 'Gemini chưa thể xử lý yêu cầu lúc này.');
        return false;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let finalResult: Partial<GeminiEditResponse> | null = null;
      let streamError: string | null = null;

      while (true) {
        const {done, value} = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, {stream: true});

        const blocks = buffer.split('\n\n');
        buffer = blocks.pop() || '';

        for (const block of blocks) {
          const lines = block.split('\n');
          let eventName = 'message';
          const dataLines: string[] = [];

          for (const line of lines) {
            if (line.startsWith('event:')) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataLines.push(line.slice(5).trim());
            }
          }

          if (dataLines.length === 0) continue;
          const rawData = dataLines.join('\n');
          let parsed: Record<string, any>;
          try {
            parsed = JSON.parse(rawData);
          } catch {
            continue;
          }

          if (eventName === 'status' && typeof parsed.message === 'string') {
            setGeminiStatus(parsed.message);
          } else if (eventName === 'code_progress' && typeof parsed.code === 'string') {
            setCode(parsed.code);
            setGeminiStatus(`Đang viết code (${parsed.code.split('\n').length} dòng)...`);
          } else if (eventName === 'error' && typeof parsed.error === 'string') {
            streamError = parsed.error;
          } else if (eventName === 'done') {
            finalResult = parsed as Partial<GeminiEditResponse>;
          }
        }
      }

      if (streamError || !finalResult?.code) {
        setCode(snapshotCode);
        setGeminiError(streamError || 'Gemini không trả về mã nguồn hợp lệ. Vui lòng thử lại.');
        return false;
      }

      const nextCode = finalResult.code;
      const nextDetection = detectCode(nextCode);
      const nextConfig: ModConfig = {
        ...config,
        autoDetect: false,
        format: finalResult.format || nextDetection.format,
        javaLoader: finalResult.javaLoader || nextDetection.javaLoader,
        bedrockType: finalResult.bedrockType || nextDetection.bedrockType,
        name: finalResult.suggestedName || nextDetection.suggestedName || config.name,
        modId: finalResult.suggestedModId
          ? slugifyModId(finalResult.suggestedModId)
          : nextDetection.suggestedModId || config.modId,
      };

      const diff = computeLineDiff(snapshotCode, nextCode);
      const turn: GeminiEditTurn = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        prompt,
        summary: finalResult.summary || 'Đã cập nhật code và build lại gói mod.',
        previousCode: snapshotCode,
        previousConfig: snapshotConfig,
        addedLines: diff.added,
        removedLines: diff.removed,
        format: nextConfig.format,
        createdAt: Date.now(),
      };

      const nextAiReqs = Array.isArray(finalResult.requiredMods) ? finalResult.requiredMods : [];
      const nextAiNotes = Array.isArray(finalResult.installNotes) ? finalResult.installNotes : [];
      const nextReport = analyzeRequirements(
        nextCode,
        nextConfig,
        nextDetection,
        nextAiReqs,
        nextAiNotes,
      );

      setCode(nextCode);
      setConfig(nextConfig);
      setAiRequirements(nextAiReqs);
      setAiInstallNotes(nextAiNotes);
      setSelectedPath(null);
      setGeminiTurns((prev) => [...prev.slice(-29), turn]);

      // Build immediately so the updated archive is downloadable with zero delay
      const rebuilt = await buildModArchive(
        nextConfig,
        nextDetection,
        formatRequirementsText(nextConfig.name, nextReport),
      );
      setBuildResult(rebuilt);
      const preferred =
        rebuilt.files.find((f) => f.path.endsWith('manifest.json')) ||
        rebuilt.files.find((f) => f.path.endsWith('fabric.mod.json')) ||
        rebuilt.files.find((f) => f.path.endsWith('mods.toml')) ||
        rebuilt.files[0];
      setSelectedPath(preferred?.path || null);

      showToast(`Gemini đã sửa code & build xong ${rebuilt.fileName}`);
      return true;
    } catch (err) {
      if ((err as {name?: string})?.name === 'AbortError') {
        setCode(snapshotCode);
        showToast('Đã dừng yêu cầu Gemini');
        return false;
      }
      setCode(snapshotCode);
      setGeminiError('Không kết nối được tới máy chủ Gemini. Vui lòng thử lại.');
      return false;
    } finally {
      if (geminiAbortRef.current === controller) {
        geminiAbortRef.current = null;
      }
      setGeminiLoading(false);
      setGeminiStatus(null);
    }
  };

  const handleUndoGeminiTurn = () => {
    const last = geminiTurns[geminiTurns.length - 1];
    if (!last) return;
    setCode(last.previousCode);
    setConfig(last.previousConfig);
    setSelectedPath(null);
    setGeminiTurns((prev) => prev.slice(0, -1));
    setGeminiError(null);
    showToast('Đã hoàn tác thay đổi gần nhất của Gemini');
  };

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#F4F7FB] text-[#0F172A]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 border-b border-[#DCE4F0] bg-white flex items-center justify-between gap-4 sm:gap-8 shrink-0">
        {/* Zone 1: Single-line Brand wordmark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="w-7 h-7 rounded-lg bg-blue-600 text-white inline-flex items-center justify-center shrink-0">
            <Box className="w-4 h-4" />
          </span>
          <span className="text-[17px] font-bold tracking-tight text-[#0F172A] whitespace-nowrap">
            Block<span className="text-blue-600">Forge</span>
          </span>
        </div>

        {/* Zone 2: Clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2 text-[13.5px] font-medium text-[#475569]">
          <button
            type="button"
            onClick={() => setTemplatesOpen(true)}
            className="px-3 py-1.5 rounded-lg hover:text-blue-700 hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Mẫu code
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="px-3 py-1.5 rounded-lg hover:text-blue-700 hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Cấu hình
          </button>
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="px-3 py-1.5 rounded-lg hover:text-blue-700 hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lịch sử
          </button>
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="px-3 py-1.5 rounded-lg hover:text-blue-700 hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Hướng dẫn
          </button>
        </nav>

        {/* Zone 3: Theme Toggle + Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            title={theme === 'dark' ? 'Chế độ sáng' : 'Chế độ tối'}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 min-h-[38px] text-[12.5px] font-medium bg-[#F8FAFC] hover:bg-blue-50 text-[#334155] hover:text-blue-700 border border-[#CBD5E1] hover:border-blue-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">Sáng</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-blue-600" />
                <span className="hidden sm:inline">Tối</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownloadMain}
            disabled={!code.trim()}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 min-h-[38px] text-[13px] font-semibold bg-blue-600 hover:bg-blue-700 disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            {buildResult ? `Tải .${buildResult.format}` : 'Tải mod'}
          </button>
        </div>
      </header>

      {/* Mobile quick nav strip */}
      <nav
        aria-label="Điều hướng nhanh"
        className="flex md:hidden items-center justify-between gap-1 px-3 py-1.5 border-b border-[#DCE4F0] bg-white text-[13px] font-medium text-[#475569] overflow-x-auto"
      >
        <button
          type="button"
          onClick={() => setTemplatesOpen(true)}
          className="px-3 min-h-[40px] rounded-lg whitespace-nowrap shrink-0 hover:text-blue-700 hover:bg-blue-50 active:bg-blue-100"
        >
          Mẫu code
        </button>
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="px-3 min-h-[40px] rounded-lg whitespace-nowrap shrink-0 hover:text-blue-700 hover:bg-blue-50 active:bg-blue-100"
        >
          Cấu hình
        </button>
        <button
          type="button"
          onClick={() => setHistoryOpen(true)}
          className="px-3 min-h-[40px] rounded-lg whitespace-nowrap shrink-0 hover:text-blue-700 hover:bg-blue-50 active:bg-blue-100"
        >
          Lịch sử
        </button>
        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="px-3 min-h-[40px] rounded-lg whitespace-nowrap shrink-0 hover:text-blue-700 hover:bg-blue-50 active:bg-blue-100"
        >
          Hướng dẫn
        </button>
      </nav>

      {/* Workspace Control Toolbar */}
      <div className="px-4 sm:px-6 py-2.5 border-b border-[#DCE4F0] bg-[#F8FAFC] flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 sm:gap-3 shrink-0">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-4 min-w-0">
          {/* Format mode segmented control */}
          <div className="inline-flex items-center p-1 bg-[#EEF3F9] border border-[#DCE4F0] rounded-lg shrink-0 w-full sm:w-auto overflow-x-auto">
            {(
              [
                {id: 'auto', label: 'Tự động'},
                {id: 'mcaddon', label: '.mcaddon'},
                {id: 'mcpack', label: '.mcpack'},
                {id: 'jar', label: '.jar'},
              ] as const
            ).map((opt) => {
              const active =
                opt.id === 'auto'
                  ? config.autoDetect
                  : !config.autoDetect && config.format === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectFormatMode(opt.id)}
                  className={`flex-1 sm:flex-none px-3 py-1.5 min-h-[34px] text-[12px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Unboxed metadata separator line */}
          <div className="flex items-center gap-2 text-[12.5px] text-[#526580] min-w-0 truncate">
            <img
              src={iconPreviewUrl}
              alt=""
              referrerPolicy="no-referrer"
              className="w-4 h-4 rounded-[3px] [image-rendering:pixelated] shrink-0 border border-[#CBD5E1]"
            />
            <span className="text-[#0F172A] font-semibold truncate">{effectiveConfig.name}</span>
            <span aria-hidden="true" className="text-[#94A3B8]">·</span>
            <span className="font-mono text-[12px] whitespace-nowrap">
              {effectiveConfig.format === 'jar'
                ? `Java ${effectiveConfig.javaLoader}`
                : `Bedrock ${effectiveConfig.mcVersionBedrock}`}
            </span>
            {buildResult && (
              <>
                <span aria-hidden="true" className="text-[#94A3B8]">·</span>
                <span className="font-mono tabular-nums text-[12px] whitespace-nowrap">
                  {buildResult.files.length} tệp
                </span>
                <span aria-hidden="true" className="text-[#94A3B8] hidden sm:inline">·</span>
                <span className="font-mono tabular-nums text-[12px] whitespace-nowrap hidden sm:inline">
                  {formatBytes(buildResult.totalBytes)}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
          {buildResult?.gradleBlob && effectiveConfig.format === 'jar' && (
            <button
              type="button"
              onClick={handleDownloadGradle}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 min-h-[38px] text-[12.5px] font-medium text-blue-700 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileArchive className="w-3.5 h-3.5" />
              Gradle (.zip)
            </button>
          )}
          <button
            type="button"
            onClick={handleManualRebuild}
            disabled={!code.trim() || isBuilding}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 min-h-[38px] text-[12.5px] font-medium text-[#1E293B] hover:text-blue-700 bg-white hover:bg-blue-50 border border-[#CBD5E1] hover:border-blue-300 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
          >
            <Hammer className="w-3.5 h-3.5" />
            {isBuilding ? 'Đang build...' : 'Build lại'}
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 min-h-[38px] text-[12.5px] font-medium text-[#1E293B] hover:text-blue-700 bg-white hover:bg-blue-50 border border-[#CBD5E1] hover:border-blue-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <FolderUp className="w-3.5 h-3.5" />
            Nạp tệp
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".java,.js,.ts,.mjs,.json,.mcfunction,.lang,.toml,.mcmeta,.txt,image/png,image/jpeg,image/webp"
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              void handleImportFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />
        </div>
      </div>

      {/* Mobile Pane Switcher */}
      <div className="flex lg:hidden border-b border-[#DCE4F0] bg-white">
        <button
          type="button"
          onClick={() => setMobilePane('editor')}
          className={`flex-1 min-h-[46px] py-2.5 text-[13px] font-semibold transition-colors ${
            mobilePane === 'editor'
              ? 'text-blue-700 bg-blue-50/70 border-b-2 border-blue-600'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          Soạn code ({lineCount} dòng)
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('output')}
          className={`flex-1 min-h-[46px] py-2.5 text-[13px] font-semibold transition-colors ${
            mobilePane === 'output'
              ? 'text-blue-700 bg-blue-50/70 border-b-2 border-blue-600'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          Gói xuất ({buildResult?.files.length || 0} tệp)
        </button>
      </div>

      {/* Main Split Workbench */}
      <main className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 lg:p-3 lg:gap-3 bg-[#F4F7FB]">
        {/* Left: Code Editor Pane */}
        <section
          className={`lg:col-span-6 flex flex-col min-h-[500px] lg:min-h-0 bg-white lg:rounded-xl lg:border lg:border-[#DCE4F0] overflow-hidden relative ${
            mobilePane === 'editor' ? 'flex' : 'hidden lg:flex'
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          {/* Editor bar */}
          <div className="px-4 py-2 border-b border-[#DCE4F0] bg-[#F8FAFC] flex items-center justify-between gap-3 shrink-0">
            <div className="text-[12.5px] font-medium text-[#475569] truncate">
              Dán code Java, JSON, Script API hoặc .mcfunction
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11.5px] text-[#64748B] font-mono tabular-nums hidden sm:inline mr-1">
                {lineCount} dòng
              </span>
              <button
                type="button"
                onClick={handlePasteFromClipboard}
                className="inline-flex items-center gap-1 px-2.5 min-h-[32px] text-[12px] font-medium text-[#334155] hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                Dán nhanh
              </button>
              <button
                type="button"
                onClick={() => {
                  setCode('');
                  setBuildResult(null);
                  setSelectedPath(null);
                  setAiRequirements([]);
                  setAiInstallNotes([]);
                }}
                disabled={!code}
                className="inline-flex items-center gap-1 px-2.5 min-h-[32px] text-[12px] font-medium text-[#64748B] hover:text-red-600 disabled:opacity-40 hover:bg-red-50 rounded-md transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Xóa
              </button>
            </div>
          </div>

          {/* Code textarea */}
          <div className="flex-1 min-h-[240px] relative bg-white">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              placeholder={`Dán code mod vào đây — hệ thống tự nhận diện và đóng gói ngay:\n\n• Minecraft Java (.jar): dán class Java Fabric / Forge / NeoForge\n• Minecraft PE Addon (.mcaddon): dán JSON item / block / recipe / entity\n• Minecraft PE Pack (.mcpack): dán Script API (@minecraft/server) hoặc lệnh .mcfunction\n\nMẹo gộp nhiều tệp:\n// file: items/kiem_moi.json\n{ ... }\n// file: scripts/main.js\nimport { world } from "@minecraft/server";`}
              className="editor-textarea w-full h-full p-4 bg-transparent text-[#0F172A] placeholder:text-[#94A3B8] font-mono text-[13px] leading-6 resize-none focus:outline-none overflow-auto"
            />
            {isDragging && (
              <div className="absolute inset-3 rounded-xl border-2 border-dashed border-blue-500 bg-blue-50/95 flex flex-col items-center justify-center gap-2 pointer-events-none">
                <FolderUp className="w-7 h-7 text-blue-600" />
                <p className="text-[14px] font-semibold text-blue-700">
                  Thả tệp code hoặc ảnh PNG icon vào đây
                </p>
              </div>
            )}
          </div>

          {/* Gemini AI Prompt Bar */}
          <GeminiPromptBar
            isLoading={geminiLoading}
            statusMessage={geminiStatus}
            error={geminiError}
            turns={geminiTurns}
            hasCode={Boolean(code.trim())}
            errorCount={errorCount}
            onSubmit={handleGeminiEdit}
            onCancel={handleCancelGemini}
            onUndoLast={handleUndoGeminiTurn}
            onClearError={() => setGeminiError(null)}
          />

          {/* Real Diagnostics Strip */}
          <div className="border-t border-[#DCE4F0] bg-[#F8FAFC] px-4 py-2.5 shrink-0 max-h-24 overflow-y-auto">
            {detection.diagnostics.length === 0 ? (
              <div className="text-[12px] text-[#64748B]">
                Sẵn sàng nhận code. Chọn{' '}
                <button
                  type="button"
                  onClick={() => setTemplatesOpen(true)}
                  className="text-blue-600 font-medium hover:underline cursor-pointer"
                >
                  Mẫu code
                </button>{' '}
                để thử ngay.
              </div>
            ) : (
              <div className="space-y-1.5">
                {detection.diagnostics.map((d, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 text-[12px] leading-relaxed"
                  >
                    {d.severity === 'error' ? (
                      <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                    ) : d.severity === 'warning' ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                    )}
                    <span
                      className={
                        d.severity === 'error'
                          ? 'text-red-700'
                          : d.severity === 'warning'
                            ? 'text-amber-800'
                            : 'text-[#475569]'
                      }
                    >
                      {d.file ? (
                        <span className="font-mono font-medium text-[#0F172A] mr-1.5">
                          {d.file}
                        </span>
                      ) : null}
                      {d.message}
                      {d.line ? (
                        <span className="font-mono tabular-nums text-[#64748B] ml-1.5">
                          (dòng {d.line})
                        </span>
                      ) : null}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right: Live Output Package Inspector */}
        <section
          className={`lg:col-span-6 flex flex-col min-h-[500px] lg:min-h-0 bg-white lg:rounded-xl lg:border lg:border-[#DCE4F0] overflow-hidden ${
            mobilePane === 'output' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Output header with tab switcher */}
          <div className="px-4 py-2 border-b border-[#DCE4F0] bg-[#F8FAFC] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-1 min-w-0">
              <button
                type="button"
                onClick={() => setOutputTab('files')}
                className={`px-3 min-h-[34px] text-[12px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  outputTab === 'files'
                    ? 'bg-blue-600 text-white'
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#EBF2FB]'
                }`}
              >
                Tệp trong gói ({buildResult?.files.length || 0})
              </button>
              <button
                type="button"
                onClick={() => setOutputTab('notes')}
                className={`px-3 min-h-[34px] text-[12px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  outputTab === 'notes'
                    ? 'bg-blue-600 text-white'
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#EBF2FB]'
                }`}
              >
                Lưu ý cần có ({requirementsReport.requirements.length})
              </button>
            </div>
            <div className="flex items-center gap-2 shrink-0 min-w-0">
              {buildResult && (
                <span className="font-mono text-[11.5px] text-[#64748B] truncate hidden sm:inline">
                  {buildResult.fileName}
                </span>
              )}
              {buildResult && (
                <span className="text-[11.5px] text-[#64748B] font-mono tabular-nums whitespace-nowrap shrink-0">
                  {errorCount > 0
                    ? `${errorCount} lỗi`
                    : warningCount > 0
                      ? `${warningCount} cảnh báo`
                      : `${buildResult.durationMs} ms`}
                </span>
              )}
            </div>
          </div>

          {/* Output Body: File Inspector OR Requirements & Notes */}
          {outputTab === 'files' ? (
            <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-[#DCE4F0] overflow-y-auto bg-[#F8FAFC] max-h-56 md:max-h-none">
                <FileTree
                  files={buildResult?.files || []}
                  selectedPath={selectedPath}
                  onSelect={(file) => setSelectedPath(file.path)}
                />
              </div>
              <div className="md:col-span-7 flex flex-col min-h-0 bg-white">
                <CodePreview file={selectedFile} />
              </div>
            </div>
          ) : (
            <RequirementsPanel
              modName={effectiveConfig.name}
              report={requirementsReport}
              hasCode={Boolean(code.trim())}
            />
          )}

          {/* Compact requirements summary footer */}
          {buildResult && (
            <div className="px-4 py-2.5 border-t border-[#DCE4F0] bg-[#F8FAFC] text-[12px] text-[#475569] flex items-center justify-between gap-3 shrink-0">
              <span className="truncate">
                <strong className="text-[#0F172A]">Cần có:</strong>{' '}
                {requirementsReport.requirements
                  .filter((r) => r.required)
                  .slice(0, 4)
                  .map((r) => r.name)
                  .join(', ') || 'Chạy trực tiếp trên Minecraft gốc'}
                {buildResult.format === 'jar' && ' · Kèm bộ Gradle (.zip) để biên dịch'}
              </span>
              <button
                type="button"
                onClick={() =>
                  setOutputTab((prev) => (prev === 'notes' ? 'files' : 'notes'))
                }
                className="text-blue-600 font-semibold hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                {outputTab === 'notes' ? 'Xem tệp' : 'Xem lưu ý'}
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Modals & Drawers */}
      <ModSettingsDrawer
        open={settingsOpen}
        config={effectiveConfig}
        onChange={updateConfig}
        onClose={() => setSettingsOpen(false)}
      />
      <TemplateGalleryModal
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        onSelect={handleApplyTemplate}
      />
      <HistoryPanel
        open={historyOpen}
        items={history}
        onClose={() => setHistoryOpen(false)}
        onRestore={handleRestoreHistory}
        onDelete={handleDeleteHistory}
        onClearAll={handleClearHistory}
      />
      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />

      {/* Subtle Toast */}
      {toast && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:bottom-5 z-50 px-4 py-2.5 bg-[#0F172A] border border-blue-500/30 text-white text-[13px] text-center sm:text-left rounded-lg shadow-lg pointer-events-none">
          {toast}
        </div>
      )}
    </div>
  );
}
