import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
});

interface EditModRequestBody {
  prompt?: unknown;
  code?: unknown;
  format?: unknown;
  javaLoader?: unknown;
  bedrockType?: unknown;
  modName?: unknown;
  modId?: unknown;
  mcVersion?: unknown;
  diagnostics?: unknown;
  history?: unknown;
}

interface ParsedRequirement {
  name: string;
  category: 'loader' | 'mod' | 'api' | 'runtime' | 'setting';
  required: boolean;
  version?: string;
  reason: string;
}

interface ParsedAiResult {
  code: string;
  summary: string;
  suggestedName?: string;
  suggestedModId?: string;
  format: string;
  javaLoader: string;
  bedrockType: string;
  requiredMods: ParsedRequirement[];
  installNotes: string[];
}

const VALID_FORMATS = new Set(['jar', 'mcpack', 'mcaddon']);
const VALID_LOADERS = new Set(['fabric', 'forge', 'neoforge']);
const VALID_BEDROCK_TYPES = new Set(['behavior', 'resource', 'addon']);
const VALID_REQ_CATEGORIES = new Set(['loader', 'mod', 'api', 'runtime', 'setting']);

const SYSTEM_INSTRUCTION = `Bạn là chuyên gia lập trình mod Minecraft Java Edition (Fabric, Forge, NeoForge) và Minecraft Bedrock / PE (Behavior Pack, Resource Pack, Add-on, Script API @minecraft/server & @minecraft/server-ui, .mcfunction, entities, bosses, animations, models, render controllers, biomes, UI, trading, particles, loot tables).

Nhiệm vụ:
- Tạo mới hoặc chỉnh sửa BẤT KỲ loại mod Minecraft nào người dùng yêu cầu: vũ khí, giáp, quái/boss, biome, chiều không gian, menu/GUI (@minecraft/server-ui), lệnh, hệ thống kỹ năng, resource pack, hoặc mod Java Fabric/Forge/NeoForge đa tệp.
- Luôn viết mã nguồn ĐẦY ĐỦ, giữ nguyên XUỐNG DÒNG và thụt lề chuẩn (không nén code thành 1 dòng, không dùng "..." bỏ sót code).

Định dạng trả lời BẮT BUỘC (dùng đúng 2 khối đánh dấu, KHÔNG bọc toàn bộ trong JSON string):
<<<META>>>
{"summary":"Tóm tắt ngắn 1-2 câu bằng tiếng Việt về thay đổi đã làm.","suggestedName":"Tên mod","suggestedModId":"ten_mod_id","format":"mcaddon","javaLoader":"fabric","bedrockType":"addon","requiredMods":[{"name":"Tên mod/API/cài đặt cần có","category":"mod","required":true,"version":"1.21.x","reason":"Lý do cần thiết bằng tiếng Việt"}],"installNotes":["Lưu ý ngắn gọn khi cài đặt hoặc kích hoạt trong game."]}
<<<END_META>>>
<<<CODE>>>
// file: BP/items/ten_item.json
{
  ...
}
<<<END_CODE>>>

Quy tắc bên trong <<<CODE>>>:
1. Tách mỗi tệp bằng dòng đánh dấu rõ ràng:
   - Bedrock Behavior Pack: // file: BP/items/..., // file: BP/blocks/..., // file: BP/entities/..., // file: BP/recipes/..., // file: BP/loot_tables/..., // file: BP/spawn_rules/..., // file: BP/scripts/main.js, // file: BP/functions/main.mcfunction
   - Bedrock Resource Pack: // file: RP/entity/..., // file: RP/models/entity/..., // file: RP/animations/..., // file: RP/render_controllers/..., // file: RP/attachables/..., // file: RP/ui/..., // file: RP/texts/vi_VN.lang
   - Minecraft Java: // file: src/main/java/com/example/mod/TenMod.java, // file: assets/modid/..., // file: data/modid/...
2. Với JSON Bedrock/Java: tuyệt đối KHÔNG đặt comment // hoặc dấu phẩy thừa bên trong JSON.
3. Với item Bedrock mới: đặt "minecraft:icon": { "texture": "<ten_ngan_khong_namespace>" } để trình đóng gói tự sinh texture 16x16 khớp tên.
4. Với Script API: viết JavaScript ES module chuẩn (import từ "@minecraft/server" và "@minecraft/server-ui" nếu làm menu/GUI).
5. Không viết manifest.json, pack_icon.png, tệp ảnh .png hoặc nội dung giả như [BINARY_DATA_PLACEHOLDER] — hệ thống tự sinh manifest.json, UUID liên kết, texture 16x16 và icon.
6. Không viết văn bản thừa bên ngoài 2 khối <<<META>>> và <<<CODE>>>.`;

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function buildUserMessage(body: EditModRequestBody): {
  error?: string;
  userMessage?: string;
  formatHint: string;
  loaderHint: string;
  bedrockHint: string;
} {
  const prompt = sanitizeString(body.prompt, 20000);
  const code = typeof body.code === 'string' ? body.code.slice(0, 1000000) : '';

  const formatHint = VALID_FORMATS.has(String(body.format)) ? String(body.format) : 'mcaddon';
  const loaderHint = VALID_LOADERS.has(String(body.javaLoader)) ? String(body.javaLoader) : 'fabric';
  const bedrockHint = VALID_BEDROCK_TYPES.has(String(body.bedrockType))
    ? String(body.bedrockType)
    : 'addon';

  if (!prompt) {
    return {
      error: 'Vui lòng nhập yêu cầu chỉnh sửa cho Gemini.',
      formatHint,
      loaderHint,
      bedrockHint,
    };
  }

  const modName = sanitizeString(body.modName, 120);
  const modId = sanitizeString(body.modId, 64);
  const mcVersion = sanitizeString(body.mcVersion, 24);

  const diagList = Array.isArray(body.diagnostics)
    ? body.diagnostics
        .slice(0, 30)
        .map((d) => sanitizeString(typeof d === 'string' ? d : JSON.stringify(d), 400))
        .filter(Boolean)
    : [];

  const historyList = Array.isArray(body.history)
    ? body.history
        .slice(-10)
        .map((h) => {
          if (!h || typeof h !== 'object') return '';
          const item = h as {prompt?: unknown; summary?: unknown};
          const p = sanitizeString(item.prompt, 500);
          const s = sanitizeString(item.summary, 400);
          return p ? `- Yêu cầu trước: ${p}${s ? ` -> Kết quả: ${s}` : ''}` : '';
        })
        .filter(Boolean)
    : [];

  const userMessage = [
    `Ngữ cảnh dự án hiện tại:`,
    `- Tên mod: ${modName || '(tự đặt)'}`,
    `- Mod ID: ${modId || '(tự đặt)'}`,
    `- Định dạng hiện tại: .${formatHint} (${formatHint === 'jar' ? `Java ${loaderHint}` : `Bedrock ${bedrockHint}`})`,
    mcVersion ? `- Phiên bản Minecraft: ${mcVersion}` : '',
    diagList.length > 0
      ? `- Cảnh báo/Lỗi hiện tại:\n${diagList.map((x) => `  * ${x}`).join('\n')}`
      : '',
    historyList.length > 0 ? `- Lịch sử chỉnh sửa gần đây:\n${historyList.join('\n')}` : '',
    ``,
    `Yêu cầu của người dùng:`,
    prompt,
    ``,
    `Mã nguồn hiện tại:`,
    code.trim() ? code : '(Chưa có code — hãy viết mod mới hoàn chỉnh theo yêu cầu.)',
  ]
    .filter((line) => line !== '')
    .join('\n');

  return {userMessage, formatHint, loaderHint, bedrockHint};
}

function stripOuterCodeFence(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/^```[a-zA-Z0-9_-]*\n([\s\S]*?)\n```$/);
  return match ? match[1].trim() : trimmed;
}

function parseStructuredAiOutput(
  rawText: string,
  formatHint: string,
  loaderHint: string,
  bedrockHint: string,
): ParsedAiResult | null {
  const cleaned = rawText.trim();
  if (!cleaned) return null;

  let meta: Record<string, unknown> = {};
  let code = '';

  const metaMatch = cleaned.match(/<<<META>>>\s*([\s\S]*?)\s*<<<END_META>>>/i);
  const codeBlockMatches = [...cleaned.matchAll(/<<<CODE>>>\s*([\s\S]*?)\s*<<<END_CODE>>>/gi)];

  if (metaMatch) {
    const metaRaw = stripOuterCodeFence(metaMatch[1]);
    try {
      meta = JSON.parse(metaRaw) as Record<string, unknown>;
    } catch {
      const jsonObj = metaRaw.match(/\{[\s\S]*\}/);
      if (jsonObj) {
        try {
          meta = JSON.parse(jsonObj[0]) as Record<string, unknown>;
        } catch {
          meta = {};
        }
      }
    }
  }

  if (codeBlockMatches.length > 0) {
    code = codeBlockMatches.map((m) => stripOuterCodeFence(m[1])).filter(Boolean).join('\n\n');
  } else {
    const openCodeMatch = cleaned.match(/<<<CODE>>>\s*([\s\S]*)$/i);
    if (openCodeMatch) {
      code = stripOuterCodeFence(openCodeMatch[1]);
    } else if (cleaned.startsWith('{') && cleaned.endsWith('}')) {
      try {
        const parsed = JSON.parse(cleaned) as Record<string, unknown>;
        if (typeof parsed.code === 'string') {
          meta = parsed;
          code = parsed.code.trim();
        }
      } catch {
        // ignore
      }
    } else {
      const fenceMatch = cleaned.match(/```[a-zA-Z0-9_-]*\n([\s\S]*?)```/);
      code = fenceMatch ? fenceMatch[1].trim() : cleaned;
    }
  }

  if (!code.trim()) return null;

  const nextFormat = VALID_FORMATS.has(String(meta.format)) ? String(meta.format) : formatHint;
  const nextLoader = VALID_LOADERS.has(String(meta.javaLoader))
    ? String(meta.javaLoader)
    : loaderHint;
  const nextBedrockType = VALID_BEDROCK_TYPES.has(String(meta.bedrockType))
    ? String(meta.bedrockType)
    : nextFormat === 'mcaddon'
      ? 'addon'
      : bedrockHint;

  const rawReqs = Array.isArray(meta.requiredMods) ? meta.requiredMods : [];
  const requiredMods: ParsedRequirement[] = [];
  for (const item of rawReqs.slice(0, 20)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const name = sanitizeString(obj.name, 80);
    const reason = sanitizeString(obj.reason, 240);
    if (!name || !reason) continue;
    const catStr = String(obj.category || 'mod');
    const category = (VALID_REQ_CATEGORIES.has(catStr)
      ? catStr
      : 'mod') as ParsedRequirement['category'];
    const version = sanitizeString(obj.version, 40);
    const entry: ParsedRequirement = {
      name,
      category,
      required: obj.required !== false,
      reason,
    };
    if (version) entry.version = version;
    requiredMods.push(entry);
  }

  const installNotes = (Array.isArray(meta.installNotes) ? meta.installNotes : [])
    .slice(0, 12)
    .map((n) => sanitizeString(n, 280))
    .filter(Boolean);

  return {
    code: code.trim(),
    summary:
      sanitizeString(meta.summary, 400) ||
      'Gemini đã cập nhật mã nguồn và tự động build lại gói mod.',
    suggestedName: sanitizeString(meta.suggestedName, 120) || undefined,
    suggestedModId: sanitizeString(meta.suggestedModId, 64) || undefined,
    format: nextFormat,
    javaLoader: nextLoader,
    bedrockType: nextBedrockType,
    requiredMods,
    installNotes,
  };
}

function mapGeminiError(error: unknown): {status: number; message: string} {
  const errObj = error as {status?: number; message?: string} | null;
  const rawMessage = errObj?.message || '';
  const status = typeof errObj?.status === 'number' ? errObj.status : 500;

  if (status === 401 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(rawMessage)) {
    return {
      status: 403,
      message:
        'Khóa API Gemini chưa hợp lệ hoặc thiếu quyền. Vui lòng kiểm tra GEMINI_API_KEY trong phần Settings > Secrets.',
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(rawMessage)) {
    return {
      status: 429,
      message:
        'Đã vượt giới hạn lượt gọi Gemini tạm thời. Vui lòng thử lại sau giây lát hoặc kiểm tra hạn mức trong Settings > Secrets.',
    };
  }
  if (status === 404 || /NOT_FOUND/i.test(rawMessage)) {
    return {
      status: 502,
      message: 'Không tìm thấy mô hình Gemini đã cấu hình. Vui lòng thử lại sau.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: 'Gemini chưa thể xử lý yêu cầu lúc này. Vui lòng thử lại.',
  };
}

function writeSseEvent(res: Response, event: string, data: unknown): void {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '5mb'}));

  app.get('/api/gemini/status', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      available: Boolean(process.env.GEMINI_API_KEY),
      streaming: true,
    });
  });

  // Streaming SSE endpoint for fast live feedback and zero idle timeouts
  app.post('/api/gemini/edit-mod-stream', async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Chưa có GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập trong phần Settings > Secrets.',
      });
      return;
    }

    const prepared = buildUserMessage((req.body || {}) as EditModRequestBody);
    if (prepared.error || !prepared.userMessage) {
      res.status(400).json({error: prepared.error || 'Yêu cầu không hợp lệ.'});
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    let clientClosed = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientClosed = true;
      }
    });

    const keepAlive = setInterval(() => {
      if (!clientClosed) res.write(': ping\n\n');
    }, 10000);

    try {
      writeSseEvent(res, 'status', {stage: 'thinking', message: 'Gemini đang phân tích yêu cầu...'});

      const stream = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        system_instruction: SYSTEM_INSTRUCTION,
        input: prepared.userMessage,
        stream: true,
        store: false,
      });

      let fullText = '';
      let emittedCodeStart = false;
      let sentChars = 0;

      for await (const event of stream) {
        if (clientClosed) break;
        if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
          fullText += event.delta.text;

          if (!emittedCodeStart && fullText.includes('<<<CODE>>>')) {
            emittedCodeStart = true;
            writeSseEvent(res, 'status', {
              stage: 'writing',
              message: 'Gemini đang viết mã nguồn mod...',
            });
          }

          if (fullText.length - sentChars >= 120) {
            sentChars = fullText.length;
            const codeMarkerIdx = fullText.indexOf('<<<CODE>>>');
            const previewCode =
              codeMarkerIdx >= 0
                ? fullText
                    .slice(codeMarkerIdx + '<<<CODE>>>'.length)
                    .replace(/<<<END_CODE>>>[\s\S]*$/i, '')
                    .trimStart()
                : '';
            if (previewCode) {
              writeSseEvent(res, 'code_progress', {
                code: previewCode,
                chars: previewCode.length,
              });
            }
          }
        }
      }

      if (clientClosed) return;

      const parsed = parseStructuredAiOutput(
        fullText,
        prepared.formatHint,
        prepared.loaderHint,
        prepared.bedrockHint,
      );

      if (!parsed) {
        writeSseEvent(res, 'error', {
          error: 'Gemini không trả về mã nguồn hợp lệ. Vui lòng thử mô tả rõ hơn.',
        });
        res.end();
        return;
      }

      writeSseEvent(res, 'done', parsed);
      res.end();
    } catch (err) {
      console.error('[gemini-stream]', err);
      const mapped = mapGeminiError(err);
      if (!clientClosed) {
        writeSseEvent(res, 'error', {error: mapped.message});
        res.end();
      }
    } finally {
      clearInterval(keepAlive);
    }
  });

  // Standard JSON endpoint for compatibility
  app.post('/api/gemini/edit-mod', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'Chưa có GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập trong phần Settings > Secrets.',
        });
        return;
      }

      const prepared = buildUserMessage((req.body || {}) as EditModRequestBody);
      if (prepared.error || !prepared.userMessage) {
        res.status(400).json({error: prepared.error || 'Yêu cầu không hợp lệ.'});
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        system_instruction: SYSTEM_INSTRUCTION,
        input: prepared.userMessage,
        store: false,
      });

      const rawText = interaction.output_text?.trim() || '';
      const parsed = parseStructuredAiOutput(
        rawText,
        prepared.formatHint,
        prepared.loaderHint,
        prepared.bedrockHint,
      );

      if (!parsed) {
        res.status(502).json({
          error: 'Gemini không trả về mã nguồn hợp lệ. Vui lòng thử mô tả rõ hơn.',
        });
        return;
      }

      res.json(parsed);
    } catch (err) {
      console.error('[gemini-json]', err);
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({error: mapped.message});
    }
  });

  if (!IS_PROD) {
    app.get('/style.css', (_req, res) => {
      res.type('text/css').sendFile(path.resolve(__dirname, 'style.css'));
    });
    app.get('/script.js', (_req, res) => {
      res.type('application/javascript').sendFile(path.resolve(__dirname, 'script.js'));
    });
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get(/^(?!\/api).*/, (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BlockForge server listening on http://localhost:${PORT}`);
  });
}

void startServer();
