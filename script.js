(() => {
  const HISTORY_KEY = 'blockforge_build_history_v1';
  const THEME_KEY = 'blockforge_theme';

  const ICON_COLORS = [
    '#2563EB',
    '#38BDF8',
    '#10B981',
    '#F97316',
    '#EF4444',
    '#A78BFA',
    '#F59E0B',
    '#0F172A',
  ];

  const TEMPLATES = [
    {
      title: 'Kiếm Lửa Addon',
      meta: 'Bedrock 1.21 · .mcaddon',
      desc: 'Item kiếm lửa + công thức chế tạo + Script API gây cháy khi đánh quái.',
      format: 'mcaddon',
      bedrockType: 'addon',
      motif: 'sword',
      color: '#F97316',
      code: `// file: BP/items/flame_sword.json
{
  "format_version": "1.21.10",
  "minecraft:item": {
    "description": {
      "identifier": "bf:flame_sword",
      "menu_category": {
        "category": "equipment",
        "group": "itemGroup.name.sword"
      }
    },
    "components": {
      "minecraft:icon": { "texture": "flame_sword" },
      "minecraft:display_name": { "value": "Kiếm Hỏa Diệm" },
      "minecraft:max_stack_size": 1,
      "minecraft:damage": 12,
      "minecraft:hand_equipped": true,
      "minecraft:durability": { "max_durability": 1200 }
    }
  }
}

// file: BP/recipes/flame_sword_recipe.json
{
  "format_version": "1.20.10",
  "minecraft:recipe_shaped": {
    "description": { "identifier": "bf:flame_sword_recipe" },
    "tags": ["crafting_table"],
    "pattern": [" B ", " B ", " S "],
    "key": {
      "B": { "item": "minecraft:blaze_rod" },
      "S": { "item": "minecraft:diamond_sword" }
    },
    "result": { "item": "bf:flame_sword" }
  }
}

// file: BP/scripts/main.js
import { world, EntityEquippableComponent, EquipmentSlot } from "@minecraft/server";

world.afterEvents.entityHitEntity.subscribe((ev) => {
  const attacker = ev.damagingEntity;
  const target = ev.hitEntity;
  if (!attacker || !target) return;
  const equip = attacker.getComponent(EntityEquippableComponent.componentId);
  const held = equip?.getEquipment(EquipmentSlot.Mainhand);
  if (held?.typeId === "bf:flame_sword") {
    target.setOnFire(6, true);
    target.dimension.spawnParticle("minecraft:basic_flame_particle", target.location);
  }
});`,
    },
    {
      title: 'Script API Buff & Chào Mừng',
      meta: 'Bedrock 1.21 · .mcpack',
      desc: 'Tự động tặng tốc độ, hiện tọa độ X/Y/Z và lời chào khi vào thế giới.',
      format: 'mcpack',
      bedrockType: 'behavior',
      motif: 'bolt',
      color: '#2563EB',
      code: `// file: BP/scripts/main.js
import { world, system } from "@minecraft/server";

world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (!initialSpawn) return;
  player.sendMessage("§aChào mừng " + player.name + " đã tham gia thế giới!");
  player.addEffect("speed", 600, { amplifier: 1, showParticles: false });
  player.addEffect("regeneration", 200, { amplifier: 0, showParticles: false });
});

system.runInterval(() => {
  for (const player of world.getAllPlayers()) {
    const loc = player.location;
    player.onScreenDisplay.setActionBar(
      \`§eX: \${Math.floor(loc.x)}  §aY: \${Math.floor(loc.y)}  §bZ: \${Math.floor(loc.z)}\`
    );
  }
}, 20);`,
    },
    {
      title: 'Khối Pha Lê Phát Sáng',
      meta: 'Bedrock 1.21 · .mcaddon',
      desc: 'Custom Block phát ánh sáng cấp 15 kèm texture tự tạo.',
      format: 'mcaddon',
      bedrockType: 'addon',
      motif: 'crystal',
      color: '#38BDF8',
      code: `// file: BP/blocks/glow_crystal.json
{
  "format_version": "1.21.10",
  "minecraft:block": {
    "description": {
      "identifier": "bf:glow_crystal",
      "menu_category": { "category": "construction" }
    },
    "components": {
      "minecraft:display_name": "Khối Pha Lê Sáng",
      "minecraft:light_emission": 15,
      "minecraft:destructible_by_mining": { "seconds_to_destroy": 2.0 },
      "minecraft:destructible_by_explosion": { "explosion_resistance": 6.0 },
      "minecraft:friction": 0.4,
      "minecraft:material_instances": {
        "*": { "texture": "glow_crystal", "render_method": "opaque" }
      }
    }
  }
}`,
    },
    {
      title: 'Lệnh Siêu Năng Lực (.mcfunction)',
      meta: 'Bedrock 1.21 · .mcpack',
      desc: 'Gói command chạy vòng lặp tặng hiệu ứng ban đêm.',
      format: 'mcpack',
      bedrockType: 'behavior',
      motif: 'shield',
      color: '#A78BFA',
      code: `# Hiệu ứng chạy mỗi tick cho tất cả người chơi
effect @a night_vision 15 0 true
effect @a jump_boost 2 1 true
execute as @a at @s if block ~ ~-1 ~ minecraft:diamond_block run effect @s speed 3 2 true
execute as @a at @s if block ~ ~-1 ~ minecraft:emerald_block run effect @s regeneration 3 1 true`,
    },
    {
      title: 'Resource Pack Việt Hóa Gọn',
      meta: 'Bedrock 1.21 · .mcpack (RP)',
      desc: 'Đổi tên vật phẩm và khối sang tiếng Việt trong Minecraft PE.',
      format: 'mcpack',
      bedrockType: 'resource',
      motif: 'block',
      color: '#F59E0B',
      code: `item.diamond_sword.name=Thanh Kiếm Kim Cương
item.netherite_sword.name=Đại Kiếm Hắc Ngục
item.golden_apple.name=Táo Vàng Thánh
item.enchanted_golden_apple.name=Táo Vàng Phép Thuật
tile.diamond_block.name=Khối Kim Cương Tinh Khiết
tile.emerald_block.name=Khối Ngọc Lục Bảo`,
    },
    {
      title: 'Java Fabric — Ruby Mod',
      meta: 'Java 1.21.1 · .jar',
      desc: 'Mod Fabric đăng ký vật phẩm Ruby & khởi tạo Logger.',
      format: 'jar',
      loader: 'fabric',
      mcJava: '1.21.1',
      motif: 'crystal',
      color: '#EF4444',
      code: `package com.blockforge.rubymod;

import net.fabricmc.api.ModInitializer;
import net.minecraft.item.Item;
import net.minecraft.registry.Registries;
import net.minecraft.registry.Registry;
import net.minecraft.util.Identifier;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class RubyMod implements ModInitializer {
    public static final String MOD_ID = "ruby_mod";
    public static final Logger LOGGER = LoggerFactory.getLogger(MOD_ID);

    public static final Item RUBY_GEM = Registry.register(
        Registries.ITEM,
        Identifier.of(MOD_ID, "ruby_gem"),
        new Item(new Item.Settings().maxCount(64))
    );

    @Override
    public void onInitialize() {
        LOGGER.info("Đã tải Ruby Mod thành công!");
    }
}`,
    },
    {
      title: 'Java Forge — Emerald Tools',
      meta: 'Java 1.20.4 · .jar',
      desc: 'Mod Forge dùng DeferredRegister tạo vật phẩm mới.',
      format: 'jar',
      loader: 'forge',
      mcJava: '1.20.4',
      motif: 'pickaxe',
      color: '#10B981',
      code: `package com.blockforge.emeraldtools;

import net.minecraft.world.item.Item;
import net.minecraftforge.eventbus.api.IEventBus;
import net.minecraftforge.fml.common.Mod;
import net.minecraftforge.fml.javafmlmod.FMLJavaModLoadingContext;
import net.minecraftforge.registries.DeferredRegister;
import net.minecraftforge.registries.ForgeRegistries;
import net.minecraftforge.registries.RegistryObject;

@Mod(EmeraldToolsMod.MOD_ID)
public class EmeraldToolsMod {
    public static final String MOD_ID = "emerald_tools";

    public static final DeferredRegister<Item> ITEMS =
        DeferredRegister.create(ForgeRegistries.ITEMS, MOD_ID);

    public static final RegistryObject<Item> EMERALD_CORE =
        ITEMS.register("emerald_core", () -> new Item(new Item.Settings().stacksTo(16)));

    public EmeraldToolsMod() {
        IEventBus bus = FMLJavaModLoadingContext.get().getModEventBus();
        ITEMS.register(bus);
    }
}`,
    },
    {
      title: 'Java NeoForge — Crystal Mod',
      meta: 'Java 1.21.1 · .jar',
      desc: 'Mod NeoForge đăng ký Item qua DeferredRegister.Items.',
      format: 'jar',
      loader: 'neoforge',
      mcJava: '1.21.1',
      motif: 'crystal',
      color: '#38BDF8',
      code: `package com.blockforge.crystalcore;

import net.minecraft.world.item.Item;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.registries.DeferredItem;
import net.neoforged.neoforge.registries.DeferredRegister;

@Mod(CrystalCoreMod.MOD_ID)
public class CrystalCoreMod {
    public static final String MOD_ID = "crystal_core";

    public static final DeferredRegister.Items ITEMS = DeferredRegister.createItems(MOD_ID);
    public static final DeferredItem<Item> STAR_CRYSTAL =
        ITEMS.register("star_crystal", () -> new Item(new Item.Properties().stacksTo(32)));

    public CrystalCoreMod(IEventBus modEventBus) {
        ITEMS.register(modEventBus);
    }
}`,
    },
  ];

  const KNOWN_JAVA_DEPS = [
    [/software\.bernie\.geckolib|geckolib/i, 'GeckoLib', true, 'Cần để hiển thị mô hình và chuyển động 3D (entity/item/armor).'],
    [/mod\.azure\.azurelib|azurelib/i, 'AzureLib', true, 'Thư viện animation/model được code tham chiếu trực tiếp.'],
    [/top\.theillusivec4\.curios|curios/i, 'Curios API', true, 'Cần cho các ô trang bị phụ kiện (nhẫn, dây chuyền, cánh...).'],
    [/dev\.emi\.trinkets|trinkets/i, 'Trinkets', true, 'Cần cho hệ thống ô trang bị phụ kiện trên Fabric.'],
    [/dev\.architectury|architectury/i, 'Architectury API', true, 'Thư viện đa nền tảng (Fabric / Forge / NeoForge).'],
    [/me\.shedaniel\.autoconfig|clothconfig/i, 'Cloth Config API', true, 'Cần để tạo màn hình cấu hình mod trong game.'],
    [/dev\.isxander\.yacl|yetanotherconfiglib/i, 'YetAnotherConfigLib (YACL)', true, 'Thư viện giao diện tùy chỉnh cài đặt mod.'],
    [/com\.terraformersmc\.modmenu|modmenu/i, 'Mod Menu', false, 'Giúp mở trang cài đặt mod từ menu chính trên Fabric.'],
    [/mezz\.jei|jei\./i, 'JEI (Just Enough Items)', false, 'Hỗ trợ xem công thức chế tạo tích hợp trong game.'],
    [/dev\.emi\.emi/i, 'EMI', false, 'Hỗ trợ hiển thị công thức và tìm kiếm vật phẩm.'],
    [/me\.shedaniel\.rei/i, 'Roughly Enough Items (REI)', false, 'Hỗ trợ xem công thức chế tạo trên Fabric/Forge.'],
    [/vazkii\.patchouli/i, 'Patchouli', true, 'Cần để mở sách hướng dẫn trong game.'],
    [/com\.simibubi\.create/i, 'Create', true, 'Mod gốc cần có cho addon mở rộng Create.'],
    [/com\.github\.alexthe666\.citadel/i, 'Citadel', true, 'Thư viện AI/animation cho mob tùy chỉnh.'],
    [/terrablender/i, 'TerraBlender', true, 'Cần để thêm biome mới vào Overworld / Nether.'],
    [/pehkui/i, 'Pehkui', true, 'Cần để thay đổi kích thước người chơi hoặc quái vật.'],
    [/playeranimator/i, 'playerAnimator', true, 'Cần cho hoạt ảnh nhân vật tùy chỉnh.'],
    [/org\.spongepowered\.asm\.mixin|@Mixin\b/i, 'Sponge Mixin', true, 'Đã tích hợp sẵn trong Fabric Loader, Forge và NeoForge.'],
  ];

  const state = {
    formatMode: 'auto',
    iconMotif: 'block',
    iconColor: '#2563EB',
    customIconDataUrl: null,
    builtFiles: [],
    selectedPath: null,
    archiveBlob: null,
    archiveName: '',
    gradleBlob: null,
    gradleName: '',
    aiRequirements: [],
    aiNotes: [],
    aiTurns: [],
    aiAbort: null,
    aiAvailable: null,
    lastDiagnostics: [],
    history: [],
    buildTimer: null,
    lastFormat: 'mcpack',
  };

  const el = {
    editor: document.getElementById('codeEditor'),
    dropZone: document.getElementById('dropZone'),
    dropOverlay: document.getElementById('dropOverlay'),
    editorPane: document.getElementById('editorPane'),
    outputPane: document.getElementById('outputPane'),
    switchEditor: document.getElementById('switchEditor'),
    switchOutput: document.getElementById('switchOutput'),
    switchLineCount: document.getElementById('switchLineCount'),
    switchFileCount: document.getElementById('switchFileCount'),
    lineCount: document.getElementById('lineCount'),
    metaIcon: document.getElementById('metaIcon'),
    metaName: document.getElementById('metaName'),
    metaTarget: document.getElementById('metaTarget'),
    btnDownload: document.getElementById('btnDownload'),
    btnGradle: document.getElementById('btnGradle'),
    btnRebuild: document.getElementById('btnRebuild'),
    btnPaste: document.getElementById('btnPaste'),
    btnClear: document.getElementById('btnClear'),
    btnTheme: document.getElementById('btnTheme'),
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
    aiDiff: document.getElementById('aiDiff'),
    aiChips: document.getElementById('aiChips'),
    btnAiSend: document.getElementById('btnAiSend'),
    btnAiCancel: document.getElementById('btnAiCancel'),
    btnAiUndo: document.getElementById('btnAiUndo'),
    cfgName: document.getElementById('cfgName'),
    cfgModId: document.getElementById('cfgModId'),
    cfgVersion: document.getElementById('cfgVersion'),
    cfgAuthor: document.getElementById('cfgAuthor'),
    cfgLoader: document.getElementById('cfgLoader'),
    cfgBedrockType: document.getElementById('cfgBedrockType'),
    cfgMcJava: document.getElementById('cfgMcJava'),
    cfgMcBedrock: document.getElementById('cfgMcBedrock'),
    cfgScriptVer: document.getElementById('cfgScriptVer'),
    cfgTick: document.getElementById('cfgTick'),
    settingsIconPreview: document.getElementById('settingsIconPreview'),
    motifRow: document.getElementById('motifRow'),
    colorRow: document.getElementById('colorRow'),
    iconFileInput: document.getElementById('iconFileInput'),
    btnResetIcon: document.getElementById('btnResetIcon'),
    templateGrid: document.getElementById('templateGrid'),
    historyCount: document.getElementById('historyCount'),
    historyList: document.getElementById('historyList'),
    btnClearHistory: document.getElementById('btnClearHistory'),
    toast: document.getElementById('toast'),
  };

  function safeGetStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // ignore storage errors
    }
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.toast.classList.add('hidden'), 2600);
  }

  function slugify(str) {
    return (
      String(str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9_]+/g, '_')
        .replace(/^_+|_+$/g, '') || 'custom_mod'
    );
  }

  function uuid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === 'x' ? r : (r & 3) | 8).toString(16);
    });
  }

  function versionTuple(ver) {
    const nums = String(ver || '1.0.0')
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

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  // Pixel-art Icon Generator
  function drawIconCanvas(motif, color, size) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const u = size / 8;

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(u * 0.5, u * 0.5, u * 7, u * 7);

    const fill = (x, y, w, h, col) => {
      ctx.fillStyle = col || color;
      ctx.fillRect(Math.round(x * u), Math.round(y * u), Math.round(w * u), Math.round(h * u));
    };

    if (motif === 'sword') {
      fill(5, 1, 2, 2);
      fill(4, 2, 2, 2);
      fill(3, 3, 2, 2, '#FFFFFF');
      fill(2, 4, 2, 2);
      fill(1, 5, 2, 2, '#94A3B8');
      fill(1.5, 4, 1, 1, '#F59E0B');
      fill(3, 5.5, 1, 1, '#F59E0B');
    } else if (motif === 'crystal') {
      fill(3, 1, 2, 6);
      fill(2, 2, 4, 4);
      fill(1, 3, 6, 2);
      fill(3, 2, 1.5, 2, 'rgba(255,255,255,0.55)');
    } else if (motif === 'bolt') {
      fill(4, 1, 2, 2);
      fill(2.5, 3, 3.5, 1.5);
      fill(2, 4.5, 2, 2.5);
      fill(3.5, 2.5, 1, 2, 'rgba(255,255,255,0.5)');
    } else if (motif === 'shield') {
      fill(2, 1.5, 4, 4);
      fill(2.5, 5.5, 3, 1);
      fill(3.2, 6.5, 1.6, 0.7);
      fill(3, 2.5, 2, 2, 'rgba(255,255,255,0.35)');
    } else if (motif === 'pickaxe') {
      fill(1.5, 1.5, 5, 1.2);
      fill(1, 2.5, 1.5, 1.5);
      fill(5.5, 2.5, 1.5, 1.5);
      fill(3.4, 2.7, 1.2, 4.3, '#B45309');
    } else {
      fill(1.6, 1.6, 4.8, 4.8);
      fill(1.6, 1.6, 4.8, 1.4, 'rgba(255,255,255,0.32)');
      fill(1.6, 5.2, 4.8, 1.2, 'rgba(0,0,0,0.22)');
    }
    return c;
  }

  function updateIconPreviews() {
    const src =
      state.customIconDataUrl || drawIconCanvas(state.iconMotif, state.iconColor, 64).toDataURL('image/png');
    el.metaIcon.src = src;
    el.settingsIconPreview.src = src;
    el.btnResetIcon.classList.toggle('hidden', !state.customIconDataUrl);
  }

  async function getIconBytes() {
    if (state.customIconDataUrl) {
      try {
        const res = await fetch(state.customIconDataUrl);
        return new Uint8Array(await res.arrayBuffer());
      } catch {
        // fallback to generated icon
      }
    }
    const canvas = drawIconCanvas(state.iconMotif, state.iconColor, 128);
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) return resolve(null);
        blob.arrayBuffer().then((buf) => resolve(new Uint8Array(buf)));
      }, 'image/png');
    });
  }

  function splitChunks(raw) {
    const re =
      /^(?:\/\/\s*file:\s*|\/\*\s*file:\s*|#\s*file:\s*|===\s*)([^\n]+?)(?:\s*\*\/|\s*===)?\s*$/gim;
    const marks = [];
    let m;
    while ((m = re.exec(raw)) !== null) {
      const p = m[1].trim();
      if ((p.includes('.') || p.includes('/')) && p.length < 240) {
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

  function detectBedrockType(raw, format) {
    if (format === 'mcaddon') return 'addon';
    if (el.cfgBedrockType.value === 'resource') return 'resource';
    if (/^[a-z0-9_.]+\.name=/im.test(raw) && !/"minecraft:/.test(raw) && !/@minecraft\/server/.test(raw)) {
      return 'resource';
    }
    return el.cfgBedrockType.value || 'behavior';
  }

  function javaRuntimeForMc(mcVersion) {
    const parts = String(mcVersion || '1.21.1').split('.').map((n) => parseInt(n, 10));
    const minor = parts[1] || 21;
    const patch = parts[2] || 0;
    if (minor >= 21 || (minor === 20 && patch >= 5)) return 'Java 21';
    if (minor >= 18) return 'Java 17';
    return 'Java 8 / 17';
  }

  function analyzeRequirements(raw, format, bedrockType) {
    const reqs = [];
    const notes = [];
    const seen = new Set();
    const add = (item) => {
      const k = String(item.name || '').trim().toLowerCase();
      if (!k || seen.has(k)) return;
      seen.add(k);
      reqs.push(item);
    };
    const addNote = (n) => {
      const clean = String(n || '').trim();
      if (clean && !notes.includes(clean)) notes.push(clean);
    };

    if (!raw.trim()) return {reqs, notes};

    if (format === 'jar') {
      const loader = el.cfgLoader.value;
      const mcVer = el.cfgMcJava.value.trim() || '1.21.1';
      if (loader === 'fabric') {
        add({name: 'Fabric Loader', required: true, version: '>= 0.16.0', reason: `Bắt buộc để chạy mod Fabric trên Minecraft ${mcVer}.`});
        add({name: 'Fabric API', required: true, version: `bản cho ${mcVer}`, reason: 'Cung cấp API đăng ký vật phẩm, khối và sự kiện.'});
      } else if (loader === 'neoforge') {
        add({name: 'NeoForge', required: true, version: `bản cho ${mcVer}`, reason: `Mod loader bắt buộc cho mod NeoForge trên Minecraft ${mcVer}.`});
      } else {
        add({name: 'Minecraft Forge', required: true, version: `bản cho ${mcVer}`, reason: `Mod loader bắt buộc cho mod Forge trên Minecraft ${mcVer}.`});
      }
      add({name: javaRuntimeForMc(mcVer), required: true, reason: `Môi trường Java cần có để chạy game và biên dịch .jar cho Minecraft ${mcVer}.`});
      for (const [re, name, required, reason] of KNOWN_JAVA_DEPS) {
        if (re.test(raw)) add({name, required, reason});
      }
      addNote('Gói .jar xuất trực tiếp chứa metadata và mã nguồn. Để biên dịch bytecode .class chạy trong game, bấm "Gradle (.zip)" và chạy gradle build hoặc GitHub Actions.');
      addNote(`Đặt file .jar đã biên dịch cùng các mod bắt buộc vào thư mục .minecraft/mods/ và mở profile ${loader.toUpperCase()} ${mcVer}.`);
    } else {
      add({name: 'Minecraft Bedrock / PE', required: true, version: '>= ' + (el.cfgMcBedrock.value.trim() || '1.21.0'), reason: 'Nhập trực tiếp file gói vào game, không cần loader ngoài.'});
      if (/@minecraft\/server(?!-ui)/.test(raw)) {
        add({name: '@minecraft/server', required: true, version: el.cfgScriptVer.value.trim() || '1.13.0', reason: 'Module chạy JavaScript Script API.'});
        add({name: 'Beta APIs (Experiments)', required: true, reason: 'Cần bật trong World Settings > Experiments để script chạy.'});
      }
      if (/@minecraft\/server-ui/.test(raw)) {
        add({name: '@minecraft/server-ui', required: true, version: '1.2.0', reason: 'Module tạo menu / biểu mẫu trong Bedrock.'});
      }
      if (/"minecraft:biome"|biomes\//i.test(raw)) {
        add({name: 'Custom Biomes (Experiments)', required: false, reason: 'Một số bản Bedrock cần bật thử nghiệm cho biome tùy chỉnh.'});
      }
      if (format === 'mcaddon') {
        addNote('Khi nhập .mcaddon, hãy bật CẢ Behavior Pack và Resource Pack trong cài đặt thế giới.');
      } else if (bedrockType === 'resource') {
        addNote('Đây là Resource Pack (.mcpack): chỉ cần bật trong mục Resource Packs của game hoặc thế giới.');
      } else {
        addNote('Kích hoạt gói .mcpack trong mục Behavior Packs của thế giới để sử dụng.');
      }
      if (/^(?:effect|give|tp|summon|execute|say|title|gamemode|fill|setblock)\s/im.test(raw)) {
        addNote('Nếu muốn gọi tay lệnh .mcfunction (/function ten_file), hãy bật Cheats (Gian lận).');
      }
    }

    for (const r of state.aiRequirements) {
      if (r && r.name && r.reason) add(r);
    }
    for (const n of state.aiNotes) addNote(n);

    reqs.sort((a, b) => (a.required === b.required ? 0 : a.required ? -1 : 1));
    return {reqs, notes};
  }

  function sanitizePath(p) {
    return String(p || '')
      .replace(/\\/g, '/')
      .split('/')
      .filter((s) => s && s !== '.' && s !== '..')
      .map((s) => s.replace(/[^a-zA-Z0-9._-]/g, '_'))
      .join('/');
  }

  function buildGradleZip(modName, modId, version, author, loader, mcVer, files) {
    const zip = new window.JSZip();
    const isFabric = loader === 'fabric';
    zip.file('settings.gradle', `rootProject.name = '${modId}'\n`);
    zip.file(
      'gradle.properties',
      `org.gradle.jvmargs=-Xmx2G\nmod_id=${modId}\nmod_version=${version}\nminecraft_version=${mcVer}\n`
    );
    zip.file(
      'build.gradle',
      isFabric
        ? `plugins {\n  id 'fabric-loom' version '1.7-SNAPSHOT'\n}\nversion = '${version}'\ngroup = 'com.blockforge.${modId}'\ndependencies {\n  minecraft "com.mojang:minecraft:${mcVer}"\n  mappings "net.fabricmc:yarn:${mcVer}+build.3:v2"\n  modImplementation "net.fabricmc:fabric-loader:0.16.5"\n  modImplementation "net.fabricmc.fabric-api:fabric-api:0.102.0+${mcVer}"\n}\n`
        : `// Dự án ${loader.toUpperCase()} cho ${modName} (${mcVer})\n// Tác giả: ${author}\n`
    );
    zip.file(
      '.github/workflows/build.yml',
      `name: Build Mod JAR\non: [push, workflow_dispatch]\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-java@v4\n        with:\n          java-version: '21'\n          distribution: 'temurin'\n      - run: gradle build\n`
    );
    for (const f of files) {
      if (f.path.endsWith('.java')) {
        zip.file(f.path.startsWith('src/') ? f.path : `src/main/java/${f.path}`, f.content);
      } else if (!f.binary) {
        zip.file(`src/main/resources/${f.path}`, f.content);
      }
    }
    return zip.generateAsync({type: 'blob', compression: 'DEFLATE'});
  }

  async function rebuild() {
    const raw = el.editor.value;
    const lines = raw ? raw.split('\n').length : 0;
    el.lineCount.textContent = `${lines} dòng`;
    el.switchLineCount.textContent = String(lines);
    el.btnClear.disabled = !raw;

    if (!raw.trim()) {
      state.builtFiles = [];
      state.archiveBlob = null;
      state.gradleBlob = null;
      state.archiveName = '';
      el.btnDownload.disabled = true;
      el.btnDownload.textContent = 'Tải mod';
      el.btnGradle.classList.add('hidden');
      el.btnRebuild.disabled = true;
      el.metaTarget.textContent = 'Chưa có code';
      el.archiveName.textContent = 'Chưa có gói mod';
      el.fileCount.textContent = '0';
      el.switchFileCount.textContent = '0';
      el.reqCount.textContent = '0';
      el.footerReqSummary.textContent = 'Chưa có code';
      el.fileTree.innerHTML = '<div class="empty-msg">Dán code để xem cấu trúc tệp trong gói mod.</div>';
      el.notesView.innerHTML = '<div class="empty-msg">Dán code hoặc chọn mẫu để xem các mod/API cần có.</div>';
      el.previewPath.textContent = 'Chọn một tệp để xem';
      el.previewContent.textContent = '';
      el.btnCopyPreview.hidden = true;
      el.diagnostics.innerHTML =
        '<span class="muted">Sẵn sàng nhận code. Chọn <button type="button" class="link-btn" data-open="templatesModal">Mẫu code</button> để thử ngay.</span>';
      state.lastDiagnostics = [];
      bindOpenButtons(el.diagnostics);
      return;
    }

    const format = detectFormat(raw);
    const bedrockType = detectBedrockType(raw, format);
    state.lastFormat = format;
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
          diags.push({type: 'error', text: `Lỗi JSON (${ch.hint || 'đoạn code'}): ${err.message}`});
        }
      }
    }

    const reqReport = analyzeRequirements(raw, format, bedrockType);
    const noteText = [
      `=== LƯU Ý & YÊU CẦU: ${modName} ===`,
      'Được tạo tự động bởi BlockForge',
      '',
      ...reqReport.reqs.map(
        (r) => `- [${r.required ? 'BẮT BUỘC' : 'KHUYẾN NGHỊ'}] ${r.name}${r.version ? ` (${r.version})` : ''}: ${r.reason}`
      ),
      '',
      ...reqReport.notes.map((n, i) => `${i + 1}. ${n}`),
    ].join('\n');

    const iconBytes = await getIconBytes();

    if (format === 'jar') {
      const loader = el.cfgLoader.value;
      const mcVer = el.cfgMcJava.value.trim() || '1.21.1';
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
      if (iconBytes) files.push({path: `assets/${modId}/icon.png`, content: iconBytes, binary: true});
      chunks.forEach((ch, idx) => {
        const clean = sanitizePath(ch.hint) || `src/main/java/com/blockforge/${modId}/ModClass${idx + 1}.java`;
        files.push({path: clean, content: ch.content});
      });
    } else {
      const bpUuid = uuid();
      const rpUuid = uuid();
      const hasScript = /@minecraft\/server/.test(raw);
      const hasUi = /@minecraft\/server-ui/.test(raw);
      const bpPrefix = format === 'mcaddon' ? `${modId}_BP/` : '';
      const rpPrefix = format === 'mcaddon' ? `${modId}_RP/` : '';
      const isResourceOnly = bedrockType === 'resource' && format !== 'mcaddon';

      const modules = [
        isResourceOnly
          ? {type: 'resources', uuid: uuid(), version: versionTuple(version)}
          : {type: 'data', uuid: uuid(), version: versionTuple(version)},
      ];
      const deps = [];
      if (format === 'mcaddon') deps.push({uuid: rpUuid, version: versionTuple(version)});
      if (hasScript && !isResourceOnly) {
        modules.push({type: 'script', language: 'javascript', uuid: uuid(), entry: 'scripts/main.js', version: versionTuple(version)});
        deps.push({module_name: '@minecraft/server', version: el.cfgScriptVer.value.trim() || '1.13.0'});
      }
      if (hasUi && !isResourceOnly) deps.push({module_name: '@minecraft/server-ui', version: '1.2.0'});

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
              min_engine_version: versionTuple(el.cfgMcBedrock.value.trim() || '1.21.0'),
            },
            modules,
            ...(deps.length ? {dependencies: deps} : {}),
          },
          null,
          2
        ),
      });
      if (iconBytes) files.push({path: `${bpPrefix}pack_icon.png`, content: iconBytes, binary: true});

      const functionNames = [];
      chunks.forEach((ch, idx) => {
        const rawPath = sanitizePath(ch.hint);
        if (format === 'mcaddon' && /^RP\//i.test(rawPath)) {
          files.push({path: `${rpPrefix}${rawPath.replace(/^RP\//i, '')}`, content: ch.content});
        } else if (rawPath) {
          const finalPath = `${bpPrefix}${rawPath.replace(/^BP\//i, '')}`;
          files.push({path: finalPath, content: ch.content});
          if (finalPath.endsWith('.mcfunction')) {
            const fnName = finalPath.split('/').pop().replace(/\.mcfunction$/, '');
            functionNames.push(fnName);
          }
        } else if (/@minecraft\/server/.test(ch.content)) {
          files.push({path: `${bpPrefix}scripts/main.js`, content: ch.content});
        } else if (/^[a-z0-9_.]+\.name=/im.test(ch.content)) {
          files.push({path: `${isResourceOnly ? '' : rpPrefix}texts/en_US.lang`, content: ch.content});
        } else if (ch.content.startsWith('{')) {
          const folder = /"minecraft:block"/.test(ch.content)
            ? 'blocks'
            : /"minecraft:entity"/.test(ch.content)
              ? 'entities'
              : /"minecraft:recipe_/.test(ch.content)
                ? 'recipes'
                : 'items';
          files.push({path: `${bpPrefix}${folder}/entry_${idx + 1}.json`, content: ch.content});
        } else {
          const fnName = `main_${idx + 1}`;
          functionNames.push(fnName);
          files.push({path: `${bpPrefix}functions/${fnName}.mcfunction`, content: ch.content});
        }
      });

      if (el.cfgTick.checked && functionNames.length > 0 && !isResourceOnly) {
        files.push({
          path: `${bpPrefix}functions/tick.json`,
          content: JSON.stringify({values: functionNames}, null, 2),
        });
      }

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
                min_engine_version: versionTuple(el.cfgMcBedrock.value.trim() || '1.21.0'),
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
    state.archiveName = `${modId}-${version}.${format}`;

    if (typeof window.JSZip === 'function') {
      const zip = new window.JSZip();
      for (const f of files) zip.file(f.path, f.content);
      state.archiveBlob = await zip.generateAsync({type: 'blob', compression: 'DEFLATE'});
      if (format === 'jar') {
        state.gradleBlob = await buildGradleZip(
          modName,
          modId,
          version,
          author,
          el.cfgLoader.value,
          el.cfgMcJava.value.trim() || '1.21.1',
          files
        );
        state.gradleName = `${modId}-${version}-gradle.zip`;
      } else {
        state.gradleBlob = null;
        state.gradleName = '';
      }
    } else {
      state.archiveBlob = null;
      state.gradleBlob = null;
      diags.push({
        type: 'warning',
        text: 'Không tải được thư viện nén ZIP từ CDN (kiểm tra kết nối mạng). Bạn vẫn xem và sao chép được từng file bên phải.',
      });
    }

    el.btnDownload.disabled = !state.archiveBlob;
    el.btnDownload.textContent = `Tải .${format}`;
    el.btnGradle.classList.toggle('hidden', !(format === 'jar' && state.gradleBlob));
    el.btnRebuild.disabled = false;
    el.metaName.textContent = modName;
    el.metaTarget.textContent = `.${format} · ${files.length} tệp`;
    el.archiveName.textContent = state.archiveName;
    el.fileCount.textContent = String(files.length);
    el.switchFileCount.textContent = String(files.length);
    el.reqCount.textContent = String(reqReport.reqs.length);
    el.footerReqSummary.textContent =
      reqReport.reqs.filter((r) => r.required).map((r) => r.name).join(', ') || 'Chạy trực tiếp';

    state.lastDiagnostics = diags
      .filter((d) => d.type === 'error' || d.type === 'warning')
      .map((d) => `[${d.type}] ${d.text}`);
    diags.unshift({type: 'info', text: `Nhận diện định dạng .${format} (${chunks.length} đoạn code).`});
    el.diagnostics.innerHTML = diags
      .map((d) => `<div class="diag-item ${d.type}">${escapeHtml(d.text)}</div>`)
      .join('');

    renderTree();
    renderNotes(reqReport);
  }

  function renderTree() {
    el.fileTree.innerHTML = '';
    if (!state.builtFiles.length) return;
    if (!state.selectedPath || !state.builtFiles.some((f) => f.path === state.selectedPath)) {
      state.selectedPath = state.builtFiles[0].path;
    }
    state.builtFiles.forEach((f) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'file-item' + (state.selectedPath === f.path ? ' active' : '');
      const size = f.binary ? f.content.byteLength : new TextEncoder().encode(f.content).length;
      btn.innerHTML = `<span>${escapeHtml(f.path)}</span><span class="muted">${formatBytes(size)}</span>`;
      btn.addEventListener('click', () => {
        state.selectedPath = f.path;
        showPreviewFile(f);
        renderTree();
      });
      el.fileTree.appendChild(btn);
    });
    const active = state.builtFiles.find((f) => f.path === state.selectedPath);
    if (active) showPreviewFile(active);
  }

  function showPreviewFile(f) {
    el.previewPath.textContent = f.path;
    if (f.binary) {
      el.previewContent.textContent = '[Ảnh PNG icon được nhúng trực tiếp vào gói mod]';
      el.btnCopyPreview.hidden = true;
    } else {
      el.previewContent.textContent = f.content;
      el.btnCopyPreview.hidden = false;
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

  // History persistence
  function loadHistory() {
    try {
      const parsed = JSON.parse(safeGetStorage(HISTORY_KEY) || '[]');
      state.history = Array.isArray(parsed) ? parsed.slice(0, 50) : [];
    } catch {
      state.history = [];
    }
    renderHistory();
  }

  function saveHistoryEntry() {
    if (!el.editor.value.trim()) return;
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: el.cfgName.value.trim() || 'Mod Của Tôi',
      modId: slugify(el.cfgModId.value.trim() || el.cfgName.value),
      version: el.cfgVersion.value.trim() || '1.0.0',
      format: state.lastFormat,
      fileName: state.archiveName,
      fileCount: state.builtFiles.length,
      code: el.editor.value,
      loader: el.cfgLoader.value,
      bedrockType: el.cfgBedrockType.value,
      savedAt: Date.now(),
    };
    state.history = [
      entry,
      ...state.history.filter((h) => h.fileName !== entry.fileName || h.code !== entry.code),
    ].slice(0, 50);
    safeSetStorage(HISTORY_KEY, JSON.stringify(state.history));
    renderHistory();
  }

  function renderHistory() {
    el.historyCount.textContent = String(state.history.length);
    if (!state.history.length) {
      el.historyList.innerHTML =
        '<div class="empty-msg">Chưa có bản build nào được lưu. Khi bấm Tải mod, bản build sẽ tự lưu vào đây.</div>';
      return;
    }
    el.historyList.innerHTML = state.history
      .map(
        (h) => `
      <div class="history-row">
        <div class="truncate-sm">
          <strong>${escapeHtml(h.name)}</strong>
          <div class="history-meta mono">${escapeHtml(h.fileName)} · ${h.fileCount} tệp · ${new Date(h.savedAt).toLocaleString('vi-VN')}</div>
        </div>
        <div class="history-actions">
          <button type="button" class="btn-secondary" data-restore="${escapeHtml(h.id)}">Khôi phục</button>
          <button type="button" class="btn-ghost danger-hover" data-del="${escapeHtml(h.id)}">Xóa</button>
        </div>
      </div>`
      )
      .join('');
    el.historyList.querySelectorAll('[data-restore]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.history.find((h) => h.id === btn.dataset.restore);
        if (!item) return;
        el.editor.value = item.code;
        el.cfgName.value = item.name;
        el.cfgModId.value = item.modId;
        el.cfgVersion.value = item.version;
        if (item.loader) el.cfgLoader.value = item.loader;
        if (item.bedrockType) el.cfgBedrockType.value = item.bedrockType;
        state.selectedPath = null;
        document.getElementById('historyModal').classList.add('hidden');
        setMobilePane('editor');
        void rebuild();
        showToast(`Đã khôi phục "${item.name}"`);
      });
    });
    el.historyList.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.history = state.history.filter((h) => h.id !== btn.dataset.del);
        safeSetStorage(HISTORY_KEY, JSON.stringify(state.history));
        renderHistory();
      });
    });
  }

  function switchTab(tab) {
    const showNotes = tab === 'notes';
    el.tabFiles.classList.toggle('active', !showNotes);
    el.tabNotes.classList.toggle('active', showNotes);
    el.filesView.classList.toggle('hidden', showNotes);
    el.notesView.classList.toggle('hidden', !showNotes);
    el.btnToggleNotes.textContent = showNotes ? 'Xem tệp' : 'Xem lưu ý';
  }

  function setMobilePane(pane) {
    const isOutput = pane === 'output';
    el.switchEditor.classList.toggle('active', !isOutput);
    el.switchOutput.classList.toggle('active', isOutput);
    el.editorPane.classList.toggle('mobile-hidden', isOutput);
    el.outputPane.classList.toggle('mobile-hidden', !isOutput);
  }

  function bindOpenButtons(root) {
    root.querySelectorAll('[data-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modal = document.getElementById(btn.dataset.open);
        if (modal) modal.classList.remove('hidden');
      });
    });
  }

  // Render Icon Swatches
  ICON_COLORS.forEach((hex) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch-btn' + (hex === state.iconColor ? ' active' : '');
    b.style.background = hex;
    b.title = hex;
    b.addEventListener('click', () => {
      state.iconColor = hex;
      state.customIconDataUrl = null;
      el.colorRow.querySelectorAll('.swatch-btn').forEach((s) => s.classList.remove('active'));
      b.classList.add('active');
      updateIconPreviews();
      void rebuild();
    });
    el.colorRow.appendChild(b);
  });

  // Motif picker
  el.motifRow.querySelectorAll('[data-motif]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.iconMotif = btn.dataset.motif;
      state.customIconDataUrl = null;
      el.motifRow.querySelectorAll('[data-motif]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      updateIconPreviews();
      void rebuild();
    });
  });

  el.iconFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        state.customIconDataUrl = reader.result;
        updateIconPreviews();
        void rebuild();
        showToast(`Đã cập nhật icon từ ${file.name}`);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });

  el.btnResetIcon.addEventListener('click', () => {
    state.customIconDataUrl = null;
    updateIconPreviews();
    void rebuild();
  });

  // Render 8 Templates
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
      if (tpl.mcJava) el.cfgMcJava.value = tpl.mcJava;
      if (tpl.bedrockType) el.cfgBedrockType.value = tpl.bedrockType;
      if (tpl.motif) state.iconMotif = tpl.motif;
      if (tpl.color) state.iconColor = tpl.color;
      state.customIconDataUrl = null;
      state.formatMode = tpl.format;
      document.querySelectorAll('.segmented button').forEach((b) => {
        b.classList.toggle('active', b.dataset.format === tpl.format);
      });
      state.aiRequirements = [];
      state.aiNotes = [];
      state.selectedPath = null;
      updateIconPreviews();
      document.getElementById('templatesModal').classList.add('hidden');
      setMobilePane('editor');
      void rebuild();
      showToast(`Đã nạp mẫu "${tpl.title}"`);
    });
    el.templateGrid.appendChild(card);
  });

  // Event bindings
  bindOpenButtons(document);
  document.querySelectorAll('[data-close]').forEach((node) => {
    node.addEventListener('click', () => {
      document.getElementById(node.dataset.close)?.classList.add('hidden');
    });
  });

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
    state.buildTimer = setTimeout(() => void rebuild(), 240);
  });

  [
    el.cfgName,
    el.cfgModId,
    el.cfgVersion,
    el.cfgAuthor,
    el.cfgLoader,
    el.cfgBedrockType,
    el.cfgMcJava,
    el.cfgMcBedrock,
    el.cfgScriptVer,
    el.cfgTick,
  ].forEach((input) => {
    input.addEventListener('input', () => void rebuild());
    input.addEventListener('change', () => void rebuild());
  });

  el.btnRebuild.addEventListener('click', () => {
    void rebuild();
    showToast('Đã build lại gói mod');
  });

  el.btnPaste.addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) return showToast('Clipboard đang trống');
      el.editor.value = text;
      void rebuild();
      showToast('Đã dán code từ clipboard');
    } catch {
      showToast('Hãy nhấn giữ / Ctrl+V trực tiếp vào ô code');
    }
  });

  el.btnClear.addEventListener('click', () => {
    el.editor.value = '';
    state.selectedPath = null;
    state.aiRequirements = [];
    state.aiNotes = [];
    state.lastDiagnostics = [];
    void rebuild();
  });

  el.btnDownload.addEventListener('click', () => {
    if (!state.archiveBlob) return;
    downloadBlob(state.archiveBlob, state.archiveName);
    saveHistoryEntry();
    showToast(`Đã tải xuống ${state.archiveName}`);
  });

  el.btnGradle.addEventListener('click', () => {
    if (!state.gradleBlob) return;
    downloadBlob(state.gradleBlob, state.gradleName);
    showToast(`Đã tải bộ Gradle ${state.gradleName}`);
  });

  el.btnClearHistory.addEventListener('click', () => {
    state.history = [];
    safeSetStorage(HISTORY_KEY, '[]');
    renderHistory();
    showToast('Đã xóa toàn bộ lịch sử');
  });

  el.btnCopyPreview.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(el.previewContent.textContent);
      showToast('Đã sao chép nội dung tệp');
    } catch {
      showToast('Không thể sao chép tự động');
    }
  });

  async function importFiles(fileList) {
    const files = Array.from(fileList || []);
    const parts = [];
    for (const file of files) {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            state.customIconDataUrl = reader.result;
            updateIconPreviews();
            void rebuild();
            showToast(`Đã cập nhật icon từ ${file.name}`);
          }
        };
        reader.readAsDataURL(file);
        continue;
      }
      parts.push(`// file: ${file.name}\n${await file.text()}`);
    }
    if (parts.length) {
      el.editor.value = parts.join('\n\n');
      void rebuild();
      showToast(`Đã nạp ${parts.length} tệp`);
    }
  }

  el.fileInput.addEventListener('change', (e) => {
    void importFiles(e.target.files);
    e.target.value = '';
  });

  // Drag & Drop support
  el.dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    el.dropOverlay.classList.remove('hidden');
  });
  el.dropZone.addEventListener('dragleave', () => {
    el.dropOverlay.classList.add('hidden');
  });
  el.dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    el.dropOverlay.classList.add('hidden');
    void importFiles(e.dataTransfer?.files);
  });

  el.tabFiles.addEventListener('click', () => switchTab('files'));
  el.tabNotes.addEventListener('click', () => switchTab('notes'));
  el.btnToggleNotes.addEventListener('click', () => {
    switchTab(el.notesView.classList.contains('hidden') ? 'notes' : 'files');
  });
  el.switchEditor.addEventListener('click', () => setMobilePane('editor'));
  el.switchOutput.addEventListener('click', () => setMobilePane('output'));

  // Gemini AI Integration (SSE streaming + live status + undo + cancel + static-host guard)
  function syncFormatMode(mode) {
    const valid = ['auto', 'jar', 'mcaddon', 'mcpack'].includes(mode) ? mode : 'auto';
    state.formatMode = valid;
    document.querySelectorAll('.segmented button').forEach((b) => {
      b.classList.toggle('active', b.dataset.format === valid);
    });
  }

  function setAiIdleStatus() {
    el.aiStatus.classList.remove('ai-status-online');
    if (state.aiAvailable === true) {
      el.aiStatus.textContent = 'Sẵn sàng tạo & sửa mod tự động';
      el.aiStatus.classList.add('ai-status-online');
    } else if (state.aiAvailable === false) {
      el.aiStatus.textContent = 'Chưa cấu hình GEMINI_API_KEY trên máy chủ';
    } else {
      el.aiStatus.textContent = 'Chế độ tĩnh offline · tự build mod bình thường';
    }
  }

  function setAiBusy(busy) {
    el.btnAiSend.disabled = busy;
    el.btnAiSend.textContent = busy ? 'Đang viết...' : 'Sửa & Build';
    el.btnAiCancel.classList.toggle('hidden', !busy);
    el.aiChips.querySelectorAll('button').forEach((b) => {
      b.disabled = busy;
    });
  }

  function updateAiUndoAndDiff() {
    const last = state.aiTurns[state.aiTurns.length - 1];
    el.btnAiUndo.classList.toggle('hidden', !last);
    if (!last) {
      el.aiDiff.classList.add('hidden');
      el.aiDiff.innerHTML = '';
      return;
    }
    el.aiDiff.innerHTML = `<span>Thay đổi gần nhất:</span><span class="diff-add">+${last.added} dòng</span><span class="diff-del">-${last.removed} dòng</span><span>· ${escapeHtml(last.prompt.slice(0, 52))}${last.prompt.length > 52 ? '...' : ''}</span>`;
    el.aiDiff.classList.remove('hidden');
  }

  function countLineDiff(prevCode, nextCode) {
    const prevLines = prevCode.trim() ? prevCode.split('\n') : [];
    const nextLines = nextCode.trim() ? nextCode.split('\n') : [];
    const counts = new Map();
    for (const line of prevLines) counts.set(line, (counts.get(line) || 0) + 1);
    let kept = 0;
    for (const line of nextLines) {
      const c = counts.get(line) || 0;
      if (c > 0) {
        kept += 1;
        counts.set(line, c - 1);
      }
    }
    return {
      added: Math.max(0, nextLines.length - kept),
      removed: Math.max(0, prevLines.length - kept),
    };
  }

  function showAiNotice(message, isError = false) {
    el.aiNotice.textContent = message;
    el.aiNotice.classList.toggle('error', isError);
    el.aiNotice.classList.remove('hidden');
  }

  async function checkAiStatus() {
    try {
      const res = await fetch('./api/gemini/status', {cache: 'no-store'});
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('application/json')) {
        state.aiAvailable = null;
      } else {
        const data = await res.json();
        state.aiAvailable = Boolean(data && data.available);
      }
    } catch {
      state.aiAvailable = null;
    }
    setAiIdleStatus();
  }

  async function applyAiResult(data, prompt, snapshot) {
    el.editor.value = data.code;
    if (data.format && ['jar', 'mcpack', 'mcaddon'].includes(data.format)) {
      syncFormatMode(data.format);
    }
    if (data.javaLoader && ['fabric', 'forge', 'neoforge'].includes(data.javaLoader)) {
      el.cfgLoader.value = data.javaLoader;
    }
    if (data.bedrockType && ['behavior', 'resource', 'addon'].includes(data.bedrockType)) {
      el.cfgBedrockType.value = data.bedrockType;
    }
    if (data.suggestedName) el.cfgName.value = data.suggestedName;
    if (data.suggestedModId) el.cfgModId.value = data.suggestedModId;
    state.aiRequirements = Array.isArray(data.requiredMods) ? data.requiredMods : [];
    state.aiNotes = Array.isArray(data.installNotes) ? data.installNotes : [];

    const diff = countLineDiff(snapshot.code, data.code);
    state.aiTurns.push({
      prompt,
      summary: data.summary || 'Gemini đã cập nhật code và tự build lại.',
      added: diff.added,
      removed: diff.removed,
      snapshot,
    });
    if (state.aiTurns.length > 15) state.aiTurns.shift();

    el.aiPrompt.value = '';
    showAiNotice(data.summary || 'Gemini đã cập nhật code và tự build lại.', false);
    updateAiUndoAndDiff();
    state.selectedPath = null;
    await rebuild();
    showToast('Gemini đã sửa code & build xong');
  }

  async function runAiPrompt(rawPrompt) {
    const prompt = (rawPrompt ?? el.aiPrompt.value).trim();
    if (!prompt) {
      showAiNotice('Hãy nhập yêu cầu mô tả mod hoặc chọn một gợi ý nhanh ở trên.', true);
      el.aiPrompt.focus();
      return;
    }

    if (state.aiAbort) state.aiAbort.abort();
    const abortCtrl = new AbortController();
    state.aiAbort = abortCtrl;

    const snapshot = {
      code: el.editor.value,
      formatMode: state.formatMode,
      javaLoader: el.cfgLoader.value,
      bedrockType: el.cfgBedrockType.value,
      modName: el.cfgName.value,
      modId: el.cfgModId.value,
      aiRequirements: [...state.aiRequirements],
      aiNotes: [...state.aiNotes],
    };

    const currentFormat = detectFormat(snapshot.code);
    const payload = {
      prompt,
      code: snapshot.code,
      format: currentFormat,
      javaLoader: snapshot.javaLoader,
      bedrockType: detectBedrockType(snapshot.code, currentFormat),
      modName: snapshot.modName,
      modId: snapshot.modId,
      mcVersion: currentFormat === 'jar' ? el.cfgMcJava.value : el.cfgMcBedrock.value,
      diagnostics: state.lastDiagnostics,
      history: state.aiTurns.slice(-8).map((t) => ({prompt: t.prompt, summary: t.summary})),
    };

    setAiBusy(true);
    el.aiStatus.classList.remove('ai-status-online');
    el.aiStatus.textContent = 'Đang kết nối Gemini...';
    el.aiNotice.classList.add('hidden');

    try {
      const res = await fetch('./api/gemini/edit-mod-stream', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
        signal: abortCtrl.signal,
      });

      const ct = res.headers.get('content-type') || '';
      if (res.status === 404 || res.status === 405 || ct.includes('text/html')) {
        state.aiAvailable = null;
        throw new Error(
          'AI Gemini cần chạy kèm máy chủ BlockForge (server.ts). Trên GitHub Pages tĩnh, bạn vẫn dùng đầy đủ mẫu code, cấu hình, lịch sử và tự build mod offline.'
        );
      }

      if (!res.ok) {
        let errMsg = 'Chưa kết nối được API Gemini.';
        if (ct.includes('application/json')) {
          const errData = await res.json();
          if (errData && errData.error) errMsg = errData.error;
        }
        throw new Error(errMsg);
      }

      if (ct.includes('application/json')) {
        const data = await res.json();
        if (!data || !data.code) throw new Error(data?.error || 'Gemini không trả về mã nguồn.');
        state.aiAvailable = true;
        await applyAiResult(data, prompt, snapshot);
        return;
      }

      if (!ct.includes('text/event-stream') || !res.body) {
        // Fallback to standard JSON endpoint
        const fallback = await fetch('./api/gemini/edit-mod', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(payload),
          signal: abortCtrl.signal,
        });
        const fct = fallback.headers.get('content-type') || '';
        if (!fct.includes('application/json')) {
          throw new Error('Không nhận được phản hồi hợp lệ từ máy chủ AI.');
        }
        const fData = await fallback.json();
        if (!fallback.ok || !fData.code) {
          throw new Error(fData?.error || 'Gemini không trả về mã nguồn hợp lệ.');
        }
        state.aiAvailable = true;
        await applyAiResult(fData, prompt, snapshot);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let finalData = null;

      while (true) {
        const {done, value} = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, {stream: true});
        const frames = buffer.split(/\r?\n\r?\n/);
        buffer = frames.pop() || '';

        for (const frame of frames) {
          const lines = frame.split(/\r?\n/);
          let eventName = 'message';
          const dataLines = [];
          for (const line of lines) {
            if (line.startsWith(':')) continue;
            if (line.startsWith('event:')) eventName = line.slice(6).trim();
            else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
          }
          if (!dataLines.length) continue;
          let parsed;
          try {
            parsed = JSON.parse(dataLines.join('\n'));
          } catch {
            continue;
          }

          if (eventName === 'status' && parsed.message) {
            el.aiStatus.textContent = parsed.message;
          } else if (eventName === 'code_progress' && typeof parsed.code === 'string') {
            el.editor.value = parsed.code;
            const liveLines = parsed.code.split('\n').length;
            el.lineCount.textContent = `${liveLines} dòng`;
            el.switchLineCount.textContent = String(liveLines);
            el.aiStatus.textContent = `Đang viết code (${liveLines} dòng)...`;
          } else if (eventName === 'error') {
            throw new Error(parsed.error || 'Gemini gặp lỗi khi tạo mã nguồn.');
          } else if (eventName === 'done') {
            finalData = parsed;
          }
        }
      }

      if (!finalData || !finalData.code) {
        throw new Error('Luồng phản hồi AI kết thúc sớm trước khi hoàn tất mã nguồn.');
      }
      state.aiAvailable = true;
      await applyAiResult(finalData, prompt, snapshot);
    } catch (err) {
      el.editor.value = snapshot.code;
      const lines = snapshot.code ? snapshot.code.split('\n').length : 0;
      el.lineCount.textContent = `${lines} dòng`;
      el.switchLineCount.textContent = String(lines);

      if (err && err.name === 'AbortError') {
        showAiNotice('Đã dừng yêu cầu Gemini và khôi phục code trước đó.', false);
      } else {
        showAiNotice(
          (err && err.message) ||
            'AI Gemini cần chạy kèm máy chủ BlockForge (server.ts). Bạn vẫn dán code và tự build offline bình thường.',
          true
        );
      }
    } finally {
      if (state.aiAbort === abortCtrl) state.aiAbort = null;
      setAiBusy(false);
      setAiIdleStatus();
    }
  }

  el.aiForm.addEventListener('submit', (e) => {
    e.preventDefault();
    void runAiPrompt();
  });

  el.aiPrompt.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      void runAiPrompt();
    }
  });

  el.btnAiCancel.addEventListener('click', () => {
    if (state.aiAbort) state.aiAbort.abort();
  });

  el.btnAiUndo.addEventListener('click', () => {
    const last = state.aiTurns.pop();
    if (!last) return;
    const s = last.snapshot;
    el.editor.value = s.code;
    syncFormatMode(s.formatMode);
    el.cfgLoader.value = s.javaLoader;
    el.cfgBedrockType.value = s.bedrockType;
    el.cfgName.value = s.modName;
    el.cfgModId.value = s.modId;
    state.aiRequirements = s.aiRequirements;
    state.aiNotes = s.aiNotes;
    state.selectedPath = null;
    updateAiUndoAndDiff();
    showAiNotice('Đã hoàn tác về phiên bản code trước đó.', false);
    void rebuild();
    showToast('Đã hoàn tác thay đổi của Gemini');
  });

  el.aiChips.querySelectorAll('[data-prompt]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const text = chip.dataset.prompt || '';
      el.aiPrompt.value = text;
      el.aiPrompt.focus();
      if (state.aiAvailable === true) {
        void runAiPrompt(text);
      } else {
        showAiNotice(
          'Đã điền gợi ý. Bấm "Sửa & Build" khi chạy kèm máy chủ BlockForge để Gemini viết code tự động.',
          false
        );
      }
    });
  });

  // Light / Dark theme toggle
  function applyTheme(next) {
    const mode = next === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = mode;
    if (el.btnTheme) {
      el.btnTheme.textContent = mode === 'dark' ? 'Sáng' : 'Tối';
      el.btnTheme.title = mode === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';
    }
    safeSetStorage(THEME_KEY, mode);
  }
  applyTheme(safeGetStorage(THEME_KEY) === 'dark' ? 'dark' : 'light');
  el.btnTheme.addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });

  // Boot
  updateIconPreviews();
  loadHistory();
  updateAiUndoAndDiff();
  void checkAiStatus();
  void rebuild();
})();
