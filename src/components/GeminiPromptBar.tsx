import {FormEvent, KeyboardEvent, useEffect, useState} from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Loader2,
  Send,
  Square,
  Undo2,
  X,
} from 'lucide-react';
import {GeminiEditTurn} from '../types/mod';

interface GeminiPromptBarProps {
  isLoading: boolean;
  statusMessage: string | null;
  error: string | null;
  turns: GeminiEditTurn[];
  hasCode: boolean;
  errorCount: number;
  onSubmit: (prompt: string) => Promise<boolean>;
  onCancel: () => void;
  onUndoLast: () => void;
  onClearError: () => void;
}

const QUICK_EDIT_PROMPTS = [
  'Sửa lỗi cú pháp và tối ưu code',
  'Thêm công thức chế tạo',
  'Thêm hiệu ứng sét khi đánh trúng',
  'Chuyển sang Java Fabric 1.21.1',
];

const QUICK_CREATE_PROMPTS = [
  'Tạo addon kiếm lửa cho PE',
  'Tạo script hiện tọa độ người chơi PE',
  'Tạo khối pha lê phát sáng PE',
  'Tạo mod Java Fabric thêm ngọc Ruby',
];

export function GeminiPromptBar({
  isLoading,
  statusMessage,
  error,
  turns,
  hasCode,
  errorCount,
  onSubmit,
  onCancel,
  onUndoLast,
  onClearError,
}: GeminiPromptBarProps) {
  const [prompt, setPrompt] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!isLoading) {
      setElapsedSec(0);
      return;
    }
    const started = Date.now();
    const timer = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - started) / 1000));
    }, 500);
    return () => window.clearInterval(timer);
  }, [isLoading]);

  const latestTurn = turns.length > 0 ? turns[turns.length - 1] : null;

  const submitPrompt = async (text: string) => {
    const clean = text.trim();
    if (!clean || isLoading) return;
    const ok = await onSubmit(clean);
    if (ok) {
      setPrompt('');
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitPrompt(prompt);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitPrompt(prompt);
    }
  };

  return (
    <div className="border-t border-[#DCE4F0] bg-[#F8FAFC] px-4 py-3.5 space-y-2.5 shrink-0">
      {/* Header row */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[12.5px] min-w-0">
          <span className="font-semibold text-[#0F172A] whitespace-nowrap">
            Yêu cầu Gemini
          </span>
          <span aria-hidden="true" className="text-[#CBD5E1]">
            ·
          </span>
          <span className="text-[#526580] truncate">
            {isLoading
              ? `${statusMessage || 'Đang xử lý...'} (${elapsedSec}s)`
              : 'Tự viết, sửa lỗi và build lại gói mod'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {latestTurn && (
            <>
              <button
                type="button"
                onClick={onUndoLast}
                disabled={isLoading}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium text-[#334155] hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
              >
                <Undo2 className="w-3 h-3" />
                Hoàn tác
              </button>
              <button
                type="button"
                onClick={() => setShowHistory((v) => !v)}
                className="inline-flex items-center gap-1 px-2 py-1 text-[12px] text-[#526580] hover:text-[#0F172A] hover:bg-[#E8EEF7] rounded-md transition-colors whitespace-nowrap tabular-nums cursor-pointer"
              >
                {turns.length} lượt
                {showHistory ? (
                  <ChevronDown className="w-3 h-3" />
                ) : (
                  <ChevronUp className="w-3 h-3" />
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Expandable turn history */}
      {showHistory && turns.length > 0 && (
        <div className="max-h-36 overflow-y-auto rounded-lg border border-[#DCE4F0] bg-white divide-y divide-[#EDF2F7]">
          {[...turns].reverse().map((turn) => (
            <div key={turn.id} className="px-3.5 py-2 text-[12px] space-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#0F172A] font-medium truncate">
                  {turn.prompt}
                </span>
                <span className="font-mono tabular-nums text-[11px] text-[#64748B] shrink-0 whitespace-nowrap">
                  .{turn.format} · +{turn.addedLines}/-{turn.removedLines}
                </span>
              </div>
              <p className="text-[#526580] leading-snug">{turn.summary}</p>
            </div>
          ))}
        </div>
      )}

      {/* Latest summary line */}
      {latestTurn && !error && !isLoading && !showHistory && (
        <div className="flex items-center justify-between gap-3 text-[12px] px-3.5 py-2 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE]">
          <span className="text-blue-800 truncate">{latestTurn.summary}</span>
          <span className="font-mono tabular-nums text-[11.5px] text-blue-600 whitespace-nowrap shrink-0">
            +{latestTurn.addedLines} / -{latestTurn.removedLines} dòng
          </span>
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="flex items-start justify-between gap-2 text-[12px] px-3.5 py-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C]">
          <div className="flex items-start gap-2 min-w-0">
            <AlertCircle className="w-3.5 h-3.5 text-[#DC2626] shrink-0 mt-0.5" />
            <span className="leading-snug">{error}</span>
          </div>
          <button
            type="button"
            onClick={onClearError}
            aria-label="Đóng thông báo lỗi"
            className="text-[#DC2626] hover:text-[#991B1B] shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Prompt input form */}
      <form onSubmit={handleFormSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2">
        <textarea
          rows={2}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder={
            hasCode
              ? 'Nhập yêu cầu chỉnh sửa (Enter để gửi, Shift+Enter xuống dòng)...'
              : 'Mô tả mod bạn muốn Gemini tạo mới hoàn chỉnh rồi tự build...'
          }
          className="flex-1 px-3.5 py-2.5 text-[13px] leading-snug bg-white border border-[#CBD5E1] focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 rounded-lg text-[#0F172A] placeholder:text-[#8494AC] resize-none focus:outline-none disabled:opacity-60 transition-colors"
        />
        {isLoading ? (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] sm:h-[56px] px-4 text-[13px] font-semibold bg-[#E2E8F0] hover:bg-[#CBD5E1] text-[#0F172A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
            <Square className="w-3 h-3 fill-current" />
            Dừng
          </button>
        ) : (
          <button
            type="submit"
            disabled={!prompt.trim()}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:h-[56px] px-4 text-[13px] font-semibold bg-blue-600 hover:bg-blue-700 disabled:bg-[#E2E8F0] disabled:text-[#64748B] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed shadow-sm shadow-blue-600/15 disabled:shadow-none"
          >
            <Send className="w-3.5 h-3.5" />
            Sửa &amp; Build
          </button>
        )}
      </form>

      {/* Quick one-click suggestions */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] text-[#64748B]">
        <span>Gợi ý:</span>
        {(!hasCode
          ? QUICK_CREATE_PROMPTS
          : errorCount > 0
            ? ['Sửa hết lỗi JSON và cú pháp hiện tại', ...QUICK_EDIT_PROMPTS.slice(1)]
            : QUICK_EDIT_PROMPTS
        ).map((item) => (
          <button
            key={item}
            type="button"
            disabled={isLoading}
            onClick={() => void submitPrompt(item)}
            className="text-blue-700 hover:text-blue-800 hover:underline transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap"
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
