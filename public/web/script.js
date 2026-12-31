(() => {
  const TEMPLATES = [
    {
      title: 'Kiếm Lửa Addon',
      meta: 'Bedrock 1.21 · .mcaddon',
      desc: 'Item kiếm lửa + công thức chế tạo + Script API gây cháy.',
      format: 'mcaddon',
      code: `// file: BP/items/flame_sword.json
{
  "format_version": "1.21.10",
  "minecraft:item": {
    "description": { "identifier": "bf:flame_sword" },
    "components": {
      "minecraft:display_name": { "value": "Kiếm Hỏa Diệm" },
      "minecraft:icon": { "texture": "flame_sword" },
      "minecraft:damage": 12,
      "minecraft:max_stack_size": 1
    }
  }
}

// file: BP/scripts/main.js
import { world } from "@minecraft/server";
world.afterEvents.entityHitEntity.subscribe(({ damagingEntity, hitEntity }) => {
  if (damagingEntity && hitEntity) {
    hitEntity.setOnFire(5, true);
  }
});`,
    },
    {
      title: 'Script Hiện Tọa Độ',
      meta: 'Bedrock 1.21 · .mcpack',
      desc: 'Hiển thị X / Y / Z trực tiếp trên thanh ActionBar.',
      format: 'mcpack',
      code: `// file: BP/scripts/main.js
import { world, system } from "@minecraft/server";
system.runInterval(() => {
  for (const player of world.getAllPlayers()) {
    const { x, y, z } = player.location;
    player.onScreenDisplay.setActionBar(\`§eX: \${Math.floor(x)}  §aY: \${Math.floor(y)}  §bZ: \${Math.floor(z)}\`);
  }
}, 20);`,
    },
    {
      title: 'Java Fabric — Ruby Mod',
      meta: 'Java 1.21.1 · .jar',
      desc: 'Mod Fabric đăng ký vật phẩm Ruby Gem cơ bản.',
      format: 'jar',
      loader: 'fabric',
      code: `package com.blockforge.rubymod;

import net.fabricmc.api.ModInitializer;
import net.minecraft.item.Item;
import net.minecraft.registry.Registries;
import net.minecraft.registry.Registry;
import net.minecraft.util.Identifier;

public class RubyMod implements ModInitializer {
  public static final String MOD_ID = "ruby_mod";
  public static final Item RUBY = Registry.register(
    Registries.ITEM,
    Identifier.of(MOD_ID, "ruby"),
    new Item(new Item.Settings())
  );

  @Override
  public void onInitialize() {}
}`,
    },
    {
      title: 'Lệnh .mcfunction',
      meta: 'Bedrock 1.21 · .mcpack',
      desc: 'Gói command tự động cấp hiệu ứng cho người chơi.',
      format: 'mcpack',
      code: `effect @a night_vision 15 0 true
effect @a jump_boost 2 1 true`,
    },
  ];

  const state = {
    formatMode: 'auto',
    builtFiles: [],
    selectedPath: null,
    archiveBlob: null,
    archiveName: '',
    aiRequirements: [],
    aiNotes: [],
    buildTimer: null,
  };

  const el = {
    editor: document.getElementById('codeEditor'),
    lineCount: document.getElementById('lineCount'),
    metaName: document.getElementById('metaName'),
    metaTarget: document.getElementById('metaTarget'),
    btnDownload: document.getElementById('btnDownload'),
    btnRebuild: document.getElementById('btnRebuild'),
    btnClear: document.getElementById('btnClear'),
    btnSettings: document.getElementById('btnSettings'),
    btnTemplates: document.getElementById('btnTemplates'),
    fileInput: document.getElementById('fileInput'),
    diagnostics: document.getElementById('diagnosticsBox'),
    fileTree: document.getElementById('fileTree'),
    fileCount: document.getElementById('fileCount'),
    reqCount: document.getElementById('reqCount'),
    archiveName: document.getElementById('archiveName'),
    previewPath: document.getElementById('previewPath'),
    previewContent: document.getElementById('previewContent'),
    btnCopyPreview: document.getElementById('btnCopyPreview'),
    tabFiles: document.getElementById('tabFiles'),
    tabNotes: document.getElementById('tabNotes'),
    filesView: document.getElementById('filesView'),
    notesView: document.getElementById('notesView'),
    footerReqSummary: document.getElementById('footerReqSummary'),
    btnToggleNotes: document.getElementById('btnToggleNotes'),
    aiForm: document.getElementById('aiForm'),
    aiPrompt: document.getElementById('aiPrompt'),
    aiStatus: document.getElementById('aiStatus'),
    aiNotice: document.getElementById('aiNotice'),
    btnAiSend: document.getElementById('btnAiSend'),
    cfgName: document.getElementById('cfgName'),
    cfgModId: document.getElementById('cfgModId'),
    cfgVersion: document.getElementById('cfgVersion'),
    cfgAuthor: document.getElementById('cfgAuthor'),
    cfgLoader: document.getElementById('cfgLoader'),
    cfgMcJava: document.getElementById('cfgMcJava'),
    cfgMcBedrock: document.getElementById('cfgMcBedrock'),
    cfgScriptVer: document.getElementById('cfgScriptVer'),
    templateGrid: document.getElementById('templateGrid'),
    toast: document.getElementById('toast'),
  };

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.toast.classList.add('hidden'), 2400);
  }

  function slugify(str) {
    return (
      str
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9_]+/g, '_')
        .replace(/^_+|_+$/g, '') || 'custom_mod'
    );
  }

  function uuid() {
    if (crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === 'x' ? r : (r & 3) | 8).toString(16);
    });
  }

  function versionTuple(ver) {
    const nums = ver
      .split('.')
      .map((n) => parseInt(n, 10))
      .filter((n) => !Number.isNaN(n));
    return [nums[0] || 1, nums[1] || 0, nums[2] || 0];
  }

  function formatBytes(n) {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1048576).toFixed(2) + ' MB';
  }

  function splitChunks(raw) {
    const re =
      /^(?:\/\/\s*file:\s*|\/\*\s*file:\s*|#\s*file:\s*|===\s*)([^\n]+?)(?:\s*\*\/|\s*===)?\s*$/gim;
    const marks = [];
    let m;
    while ((m = re.exec(raw)) !== null) {
      const p = m[1].trim();
      if (p.includes('.') || p.includes('/')) {
        marks.push({index: m.index, len: m[0].length, path: p.replace(/\\/g, '/')});
      }
    }
    if (!marks.length) return [{hint: '', content: raw.trim()}];
    const out = [];
    const lead = raw.slice(0, marks[0].index).trim();
    if (lead) out.push({hint: '', content: lead});
    for (let i = 0; i < marks.length; i += 1) {
      const start = marks[i].index + marks[i].len;
      const end = i + 1 < marks.length ? marks[i + 1].index : raw.length;
      const body = raw.slice(start, end).trim();
      if (body) out.push({hint: marks[i].path, content: body});
    }
    return out;
  }

  function detectFormat(raw) {
    if (state.formatMode !== 'auto') return state.formatMode;
    if (/\bpackage\s+[\w.]+;|\bpublic\s+class\s+\w+|net\.fabricmc|net\.minecraftforge|net\.neoforged/i.test(raw)) {
      return 'jar';
    }
    if (/"minecraft:item"|"minecraft:block"|"minecraft:entity"|RP\//i.test(raw)) {
      return 'mcaddon';
    }
    return 'mcpack';
  }

  function analyzeRequirements(raw, format) {
    const reqs = [];
    const notes = [];
    const seen = new Set();
    const add = (item) => {
      const k = item.name.toLowerCase();
      if (seen.has(k)) return;
      seen.add(k);
      reqs.push(item);
    };

    if (!raw.trim()) return {reqs, notes};

    if (format === 'jar') {
      const loader = el.cfgLoader.value;
      const mcVer = el.cfgMcJava.value || '1.21.1';
      if (loader === 'fabric') {
        add({name: 'Fabric Loader', required: true, version: '>= 0.16.0', reason: 'Mod loader bắt buộc cho mod Fabric.'});
        add({name: 'Fabric API', required: true, version: mcVer, reason: 'Cần để đăng ký vật phẩm, khối và sự kiện.'});
      } else {
        add({name: loader === 'neoforge' ? 'NeoForge' : 'Minecraft Forge', required: true, version: mcVer, reason: 'Mod loader bắt buộc cho mod Java này.'});
      }
      add({name: 'Java 21', required: true, reason: 'Phiên bản Java cho Minecraft 1.20.5+ / 1.21.x.'});
      if (/geckolib/i.test(raw)) add({name: 'GeckoLib', required: true, reason: 'Thư viện animation/model 3D.'});
      if (/curios/i.test(raw)) add({name: 'Curios API', required: true, reason: 'Cần cho ô trang bị phụ kiện.'});
      notes.push('Cài đặt mod loader tương ứng và đặt file .jar đã biên dịch cùng các mod bắt buộc vào thư mục .minecraft/mods/.');
    } else {
      add({name: 'Minecraft Bedrock / PE', required: true, version: '>= ' + (el.cfgMcBedrock.value || '1.21.0'), reason: 'Nhập trực tiếp file gói vào game.'});
      if (/@minecraft\/server(?!-ui)/.test(raw)) {
        add({name: '@minecraft/server', required: true, version: el.cfgScriptVer.value || '1.13.0', reason: 'Module chạy JavaScript Script API.'});
        add({name: 'Beta APIs (Experiments)', required: true, reason: 'Bật trong World Settings > Experiments để chạy script.'});
      }
      if (/@minecraft\/server-ui/.test(raw)) {
        add({name: '@minecraft/server-ui', required: true, version: '1.2.0', reason: 'Module tạo menu / biểu mẫu trong Bedrock.'});
      }
      notes.push(
        format === 'mcaddon'
          ? 'Kích hoạt cả Behavior Pack và Resource Pack trong phần cài đặt thế giới.'
          : 'Kích hoạt gói .mcpack trong cài đặt thế giới để sử dụng.'
      );
    }

    for (const r of state.aiRequirements) {
      if (r && r.name && r.reason) add(r);
    }
    for (const n of state.aiNotes) {
      if (n && !notes.includes(n)) notes.push(n);
    }
    return {reqs, notes};
  }

  function makeIconBytes() {
    return new Promise((resolve) => {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#0f141c';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(28, 28, 72, 72);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(28, 28, 72, 20);
      ctx.strokeStyle = '#05140e';
      ctx.lineWidth = 6;
      ctx.strokeRect(28, 28, 72, 72);
      c.toBlob((blob) => {
        if (!blob) return resolve(null);
        blob.arrayBuffer().then((buf) => resolve(new Uint8Array(buf)));
      }, 'image/png');
    });
  }

  function sanitizePath(p) {
    return p
      .replace(/\\/g, '/')
      .split('/')
      .filter((s) => s && s !== '.' && s !== '..')
      .map((s) => s.replace(/[^a-zA-Z0-9._-]/g, '_'))
      .join('/');
  }

  async function rebuild() {
    const raw = el.editor.value;
    const lines = raw ? raw.split('\n').length : 0;
    el.lineCount.textContent = lines + ' dòng';

    if (!raw.trim()) {
      state.builtFiles = [];
      state.archiveBlob = null;
      state.archiveName = '';
      el.btnDownload.disabled = true;
      el.btnRebuild.disabled = true;
      el.metaTarget.textContent = 'Chưa có code';
      el.archiveName.textContent = 'Chưa có gói mod';
      el.fileCount.textContent = '0';
      el.reqCount.textContent = '0';
      el.footerReqSummary.textContent = 'Chưa có code';
      el.fileTree.innerHTML = '<div class="empty-msg">Dán code để xem cấu trúc tệp trong gói mod.</div>';
      el.notesView.innerHTML = '<div class="empty-msg">Dán code hoặc nhờ Gemini tạo mod để xem các mod/API cần có.</div>';
      el.previewPath.textContent = 'Chọn một tệp để xem';
      el.previewContent.textContent = '';
      el.btnCopyPreview.hidden = true;
      el.diagnostics.innerHTML = '<span class="muted">Sẵn sàng nhận code hoặc yêu cầu tạo mod từ Gemini.</span>';
      return;
    }

    const format = detectFormat(raw);
    const modName = el.cfgName.value.trim() || 'Mod Của Tôi';
    const modId = slugify(el.cfgModId.value.trim() || modName);
    const version = el.cfgVersion.value.trim() || '1.0.0';
    const author = el.cfgAuthor.value.trim() || 'BlockForge Creator';
    const chunks = splitChunks(raw);
    const diags = [];
    const files = [];

    for (const ch of chunks) {
      if (ch.content.startsWith('{') && ch.content.endsWith('}')) {
        try {
          JSON.parse(ch.content);
        } catch (err) {
          diags.push({type: 'error', text: `Lỗi JSON (${ch.hint || 'snippet'}): ${err.message}`});
        }
      }
    }

    const reqReport = analyzeRequirements(raw, format);
    const noteText = [
      `=== LƯU Ý & YÊU CẦU: ${modName} ===`,
      '',
      ...reqReport.reqs.map(
        (r) => `- [${r.required ? 'BẮT BUỘC' : 'KHUYẾN NGHỊ'}] ${r.name}${r.version ? ` (${r.version})` : ''}: ${r.reason}`
      ),
      '',
      ...reqReport.notes.map((n, i) => `${i + 1}. ${n}`),
    ].join('\n');

    const iconBytes = await makeIconBytes();

    if (format === 'jar') {
      const loader = el.cfgLoader.value;
      const mcVer = el.cfgMcJava.value || '1.21.1';
      files.push({
        path: 'META-INF/MANIFEST.MF',
        content: `Manifest-Version: 1.0\nImplementation-Title: ${modId}\nImplementation-Version: ${version}\nImplementation-Vendor: ${author}\n`,
      });
      if (loader === 'fabric') {
        files.push({
          path: 'fabric.mod.json',
          content: JSON.stringify(
            {
              schemaVersion: 1,
              id: modId,
              version,
              name: modName,
              authors: [author],
              depends: {fabricloader: '>=0.16.0', minecraft: `~${mcVer}`, java: '>=21', 'fabric-api': '*'},
            },
            null,
            2
          ),
        });
      } else {
        files.push({
          path: loader === 'neoforge' ? 'META-INF/neoforge.mods.toml' : 'META-INF/mods.toml',
          content: `modLoader="javafml"\nlicense="MIT"\n\n[[mods]]\nmodId="${modId}"\nversion="${version}"\ndisplayName="${modName}"\nauthors="${author}"\n`,
        });
      }
      chunks.forEach((ch, idx) => {
        const clean = sanitizePath(ch.hint) || `src/main/java/mod_${idx + 1}.java`;
        files.push({path: clean, content: ch.content});
      });
    } else {
      const bpUuid = uuid();
      const rpUuid = uuid();
      const hasScript = /@minecraft\/server/.test(raw);
      const hasUi = /@minecraft\/server-ui/.test(raw);
      const bpPrefix = format === 'mcaddon' ? `${modId}_BP/` : '';
      const rpPrefix = format === 'mcaddon' ? `${modId}_RP/` : '';

      const modules = [{type: 'data', uuid: uuid(), version: versionTuple(version)}];
      const deps = [];
      if (format === 'mcaddon') deps.push({uuid: rpUuid, version: versionTuple(version)});
      if (hasScript) {
        modules.push({type: 'script', language: 'javascript', uuid: uuid(), entry: 'scripts/main.js', version: versionTuple(version)});
        deps.push({module_name: '@minecraft/server', version: el.cfgScriptVer.value || '1.13.0'});
      }
      if (hasUi) deps.push({module_name: '@minecraft/server-ui', version: '1.2.0'});

      files.push({
        path: `${bpPrefix}manifest.json`,
        content: JSON.stringify(
          {
            format_version: 2,
            header: {
              name: format === 'mcaddon' ? `${modName} [BP]` : modName,
              description: `Build bởi BlockForge`,
              uuid: bpUuid,
              version: versionTuple(version),
              min_engine_version: versionTuple(el.cfgMcBedrock.value || '1.21.0'),
            },
            modules,
            ...(deps.length ? {dependencies: deps} : {}),
          },
          null,
          2
        ),
      });
      if (iconBytes) files.push({path: `${bpPrefix}pack_icon.png`, content: iconBytes, binary: true});

      chunks.forEach((ch, idx) => {
        const rawPath = sanitizePath(ch.hint);
        if (format === 'mcaddon' && /^RP\//i.test(rawPath)) {
          files.push({path: `${rpPrefix}${rawPath.replace(/^RP\//i, '')}`, content: ch.content});
        } else if (rawPath) {
          files.push({path: `${bpPrefix}${rawPath.replace(/^BP\//i, '')}`, content: ch.content});
        } else if (/@minecraft\/server/.test(ch.content)) {
          files.push({path: `${bpPrefix}scripts/main.js`, content: ch.content});
        } else if (ch.content.startsWith('{')) {
          files.push({path: `${bpPrefix}items/item_${idx + 1}.json`, content: ch.content});
        } else {
          files.push({path: `${bpPrefix}functions/main_${idx + 1}.mcfunction`, content: ch.content});
        }
      });

      if (format === 'mcaddon') {
        files.push({
          path: `${rpPrefix}manifest.json`,
          content: JSON.stringify(
            {
              format_version: 2,
              header: {
                name: `${modName} [RP]`,
                description: `Resource Pack cho ${modName}`,
                uuid: rpUuid,
                version: versionTuple(version),
                min_engine_version: versionTuple(el.cfgMcBedrock.value || '1.21.0'),
              },
              modules: [{type: 'resources', uuid: uuid(), version: versionTuple(version)}],
              dependencies: [{uuid: bpUuid, version: versionTuple(version)}],
            },
            null,
            2
          ),
        });
        if (iconBytes) files.push({path: `${rpPrefix}pack_icon.png`, content: iconBytes, binary: true});
      }
    }

    files.push({path: 'LUU_Y_CAN_CO.txt', content: noteText});
    state.builtFiles = files;

    if (typeof window.JSZip === 'function') {
      const zip = new window.JSZip();
      for (const f of files) zip.file(f.path, f.content);
      state.archiveBlob = await zip.generateAsync({type: 'blob', compression: 'DEFLATE'});
    }
    state.archiveName = `${modId}-${version}.${format}`;

    el.btnDownload.disabled = !state.archiveBlob;
    el.btnDownload.textContent = `Tải .${format}`;
    el.btnRebuild.disabled = false;
    el.metaName.textContent = modName;
    el.metaTarget.textContent = `.${format} · ${files.length} tệp`;
    el.archiveName.textContent = state.archiveName;
    el.fileCount.textContent = String(files.length);
    el.reqCount.textContent = String(reqReport.reqs.length);
    el.footerReqSummary.textContent =
      reqReport.reqs.filter((r) => r.required).map((r) => r.name).join(', ') || 'Chạy trực tiếp';

    diags.unshift({type: 'info', text: `Nhận diện định dạng .${format} (${chunks.length} đoạn code).`});
    el.diagnostics.innerHTML = diags
      .map((d) => `<div class="diag-item ${d.type}">${escapeHtml(d.text)}</div>`)
      .join('');

    renderTree();
    renderNotes(reqReport);
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderTree() {
    el.fileTree.innerHTML = '';
    state.builtFiles.forEach((f) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'file-item' + (state.selectedPath === f.path ? ' active' : '');
      const size = f.binary ? f.content.byteLength : new TextEncoder().encode(f.content).length;
      btn.innerHTML = `<span>${escapeHtml(f.path)}</span><span class="muted">${formatBytes(size)}</span>`;
      btn.addEventListener('click', () => {
        state.selectedPath = f.path;
        el.previewPath.textContent = f.path;
        if (f.binary) {
          el.previewContent.textContent = '[Ảnh PNG pack_icon.png được nhúng trực tiếp vào gói]';
          el.btnCopyPreview.hidden = true;
        } else {
          el.previewContent.textContent = f.content;
          el.btnCopyPreview.hidden = false;
        }
        renderTree();
      });
      el.fileTree.appendChild(btn);
    });
    if (!state.selectedPath && state.builtFiles[0]) {
      el.fileTree.firstChild.click();
    }
  }

  function renderNotes(report) {
    const reqHtml = report.reqs
      .map(
        (r) => `
      <div class="req-row">
        <div class="req-top">
          <span>${escapeHtml(r.name)} ${r.version ? `<span class="mono muted">${escapeHtml(r.version)}</span>` : ''}</span>
          <span class="req-tag ${r.required ? '' : 'optional'}">${r.required ? 'Bắt buộc' : 'Khuyến nghị'}</span>
        </div>
        <p class="req-reason">${escapeHtml(r.reason)}</p>
      </div>`
      )
      .join('');
    const noteHtml = report.notes.map((n) => `<li>${escapeHtml(n)}</li>`).join('');
    el.notesView.innerHTML = `
      <div>
        <strong>Mod &amp; thành phần cần có</strong>
        <div class="req-list" style="margin-top:8px">${reqHtml}</div>
      </div>
      ${noteHtml ? `<div><strong>Lưu ý cài đặt</strong><ul class="note-list" style="margin-top:8px">${noteHtml}</ul></div>` : ''}
    `;
  }

  function switchTab(tab) {
    const showNotes = tab === 'notes';
    el.tabFiles.classList.toggle('active', !showNotes);
    el.tabNotes.classList.toggle('active', showNotes);
    el.filesView.classList.toggle('hidden', showNotes);
    el.notesView.classList.toggle('hidden', !showNotes);
    el.btnToggleNotes.textContent = showNotes ? 'Xem tệp' : 'Xem lưu ý';
  }

  // Render template gallery
  TEMPLATES.forEach((tpl) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'template-card';
    card.innerHTML = `<small>${escapeHtml(tpl.meta)}</small><strong>${escapeHtml(tpl.title)}</strong><p>${escapeHtml(tpl.desc)}</p>`;
    card.addEventListener('click', () => {
      el.editor.value = tpl.code;
      el.cfgName.value = tpl.title;
      el.cfgModId.value = slugify(tpl.title);
      if (tpl.loader) el.cfgLoader.value = tpl.loader;
      state.aiRequirements = [];
      state.aiNotes = [];
      document.getElementById('templatesModal').classList.add('hidden');
      void rebuild();
      showToast(`Đã nạp mẫu "${tpl.title}"`);
    });
    el.templateGrid.appendChild(card);
  });

  // Event bindings
  document.querySelectorAll('.segmented button').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.segmented button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.formatMode = btn.dataset.format;
      void rebuild();
    });
  });

  el.editor.addEventListener('input', () => {
    clearTimeout(state.buildTimer);
    state.buildTimer = setTimeout(() => void rebuild(), 250);
  });

  [el.cfgName, el.cfgModId, el.cfgVersion, el.cfgAuthor, el.cfgLoader, el.cfgMcJava, el.cfgMcBedrock, el.cfgScriptVer].forEach((input) => {
    input.addEventListener('input', () => void rebuild());
  });

  el.btnRebuild.addEventListener('click', () => {
    void rebuild();
    showToast('Đã build lại gói mod');
  });

  el.btnClear.addEventListener('click', () => {
    el.editor.value = '';
    state.selectedPath = null;
    state.aiRequirements = [];
    state.aiNotes = [];
    void rebuild();
  });

  el.btnDownload.addEventListener('click', () => {
    if (!state.archiveBlob) return;
    const url = URL.createObjectURL(state.archiveBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = state.archiveName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast(`Đã tải xuống ${state.archiveName}`);
  });

  el.btnCopyPreview.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(el.previewContent.textContent);
      showToast('Đã sao chép nội dung tệp');
    } catch {
      showToast('Không thể sao chép tự động');
    }
  });

  el.fileInput.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    const parts = [];
    for (const file of files) {
      parts.push(`// file: ${file.name}\n${await file.text()}`);
    }
    if (parts.length) {
      el.editor.value = parts.join('\n\n');
      void rebuild();
      showToast(`Đã nạp ${parts.length} tệp`);
    }
    e.target.value = '';
  });

  el.tabFiles.addEventListener('click', () => switchTab('files'));
  el.tabNotes.addEventListener('click', () => switchTab('notes'));
  el.btnToggleNotes.addEventListener('click', () => {
    switchTab(el.notesView.classList.contains('hidden') ? 'notes' : 'files');
  });

  el.btnSettings.addEventListener('click', () =>
    document.getElementById('settingsModal').classList.remove('hidden')
  );
  el.btnTemplates.addEventListener('click', () =>
    document.getElementById('templatesModal').classList.remove('hidden')
  );
  document.querySelectorAll('[data-close]').forEach((node) => {
    node.addEventListener('click', () => {
      document.getElementById(node.dataset.close).classList.add('hidden');
    });
  });

  // Gemini AI Integration (uses /api/gemini/edit-mod when served by BlockForge backend)
  el.aiForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const prompt = el.aiPrompt.value.trim();
    if (!prompt) return;
    el.btnAiSend.disabled = true;
    el.aiStatus.textContent = 'Đang gửi yêu cầu tới Gemini...';
    el.aiNotice.classList.add('hidden');

    try {
      const res = await fetch('/api/gemini/edit-mod', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          prompt,
          code: el.editor.value,
          format: detectFormat(el.editor.value),
          javaLoader: el.cfgLoader.value,
          bedrockType: detectFormat(el.editor.value) === 'mcaddon' ? 'addon' : 'behavior',
          modName: el.cfgName.value,
          modId: el.cfgModId.value,
          mcVersion:
            detectFormat(el.editor.value) === 'jar' ? el.cfgMcJava.value : el.cfgMcBedrock.value,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.code) {
        throw new Error(data.error || 'Chưa kết nối được API Gemini.');
      }
      el.editor.value = data.code;
      if (data.suggestedName) el.cfgName.value = data.suggestedName;
      if (data.suggestedModId) el.cfgModId.value = data.suggestedModId;
      state.aiRequirements = Array.isArray(data.requiredMods) ? data.requiredMods : [];
      state.aiNotes = Array.isArray(data.installNotes) ? data.installNotes : [];
      el.aiPrompt.value = '';
      el.aiNotice.textContent = data.summary || 'Gemini đã cập nhật code và tự build lại.';
      el.aiNotice.classList.remove('hidden', 'error');
      state.selectedPath = null;
      await rebuild();
      showToast('Gemini đã sửa code & build xong');
    } catch (err) {
      el.aiNotice.textContent =
        err.message ||
        'Tính năng Gemini cần chạy kèm máy chủ BlockForge (server.ts). Bạn vẫn dán code và tự build offline bình thường.';
      el.aiNotice.classList.add('error');
      el.aiNotice.classList.remove('hidden');
    } finally {
      el.btnAiSend.disabled = false;
      el.aiStatus.textContent = 'Tự viết, sửa lỗi và build lại gói mod';
    }
  });

  // Light / Dark theme toggle
  const btnTheme = document.getElementById('btnTheme');
  function applyTheme(next) {
    const mode = next === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = mode;
    if (btnTheme) {
      btnTheme.textContent = mode === 'dark' ? 'Sáng' : 'Tối';
      btnTheme.title = mode === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';
    }
    try {
      localStorage.setItem('blockforge_theme', mode);
    } catch {
      // ignore storage errors
    }
  }
  let initialTheme = 'light';
  try {
    if (localStorage.getItem('blockforge_theme') === 'dark') initialTheme = 'dark';
  } catch {
    // ignore
  }
  applyTheme(initialTheme);
  if (btnTheme) {
    btnTheme.addEventListener('click', () => {
      const current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }
})();
