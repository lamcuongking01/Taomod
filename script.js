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
    buildSeq: 0,
    iconCacheKey: '',
    iconCacheBytes: null,
    lastFormat: 'mcpack',
    lastGradleMeta: null,
    previewShowFull: false,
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
    const key = `${state.iconMotif}|${state.iconColor}|${state.customIconDataUrl || ''}`;
    if (state.iconCacheKey === key && state.iconCacheBytes) {
      return state.iconCacheBytes;
    }
    let bytes = null;
    if (state.customIconDataUrl) {
      try {
        const res = await fetch(state.customIconDataUrl);
        bytes = new Uint8Array(await res.arrayBuffer());
      } catch {
        // fallback to generated icon
      }
    }
    if (!bytes) {
      const canvas = drawIconCanvas(state.iconMotif, state.iconColor, 128);
      bytes = await new Promise((resolve) => {
        canvas.toBlob((blob) => {
          if (!blob) return resolve(null);
          blob.arrayBuffer().then((buf) => resolve(new Uint8Array(buf)));
        }, 'image/png');
      });
    }
    state.iconCacheKey = key;
    state.iconCacheBytes = bytes;
    return bytes;
  }

  function fastLineCount(text) {
    if (!text) return 0;
    let count = 1;
    for (let i = 0; i < text.length; i += 1) {
      if (text.charCodeAt(i) === 10) count += 1;
    }
    return count;
  }

  function nextTick() {
    return new Promise((resolve) => setTimeout(resolve, 0));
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
    return zip.generateAsync({type: 'blob', compression: 'DEFLATE', compressionOptions: {level: 1}});
  }

  async function rebuild() {
    const seq = ++state.buildSeq;
    const raw = el.editor.value;
    const lines = fastLineCount(raw);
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
      if (ch.content.length <= 500000 && ch.content.startsWith('{') && ch.content.endsWith('}')) {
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
    if (seq !== state.buildSeq) return;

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
    // Precompute byte lengths once for instant file-tree rendering
    for (const f of files) {
      f._size = f.binary ? f.content.byteLength : f.content.length;
    }
    state.builtFiles = files;
    state.archiveName = `${modId}-${version}.${format}`;
    // Lazy-build ZIP/Gradle blobs on download click to eliminate typing & mod-loading lag
    state.archiveBlob = null;
    state.gradleBlob = null;

    if (format === 'jar') {
      state.lastGradleMeta = {
        modName,
        modId,
        version,
        author,
        loader: el.cfgLoader.value,
        mcVer: el.cfgMcJava.value.trim() || '1.21.1',
      };
      state.gradleName = `${modId}-${version}-gradle.zip`;
    } else {
      state.lastGradleMeta = null;
      state.gradleName = '';
    }

    const hasZipLib = typeof window.JSZip === 'function';
    if (!hasZipLib) {
      diags.push({
        type: 'warning',
        text: 'Không tải được thư viện nén ZIP từ CDN (kiểm tra kết nối mạng). Bạn vẫn xem và sao chép được từng file bên phải.',
      });
    }

    el.btnDownload.disabled = !hasZipLib || !files.length;
    el.btnDownload.textContent = `Tải .${format}`;
    el.btnGradle.classList.toggle('hidden', !(format === 'jar' && hasZipLib));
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

    state.previewShowFull = false;
    renderTree();
    renderNotes(reqReport);
  }

  function renderTree() {
    el.fileTree.innerHTML = '';
    if (!state.builtFiles.length) return;
    if (!state.selectedPath || !state.builtFiles.some((f) => f.path === state.selectedPath)) {
      state.selectedPath = state.builtFiles[0].path;
    }
    const frag = document.createDocumentFragment();
    state.builtFiles.forEach((f) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.path = f.path;
      btn.className = 'file-item' + (state.selectedPath === f.path ? ' active' : '');
      const size = typeof f._size === 'number' ? f._size : f.binary ? f.content.byteLength : f.content.length;
      btn.innerHTML = `<span>${escapeHtml(f.path)}</span><span class="muted">${formatBytes(size)}</span>`;
      btn.addEventListener('click', () => {
        if (state.selectedPath === f.path) return;
        state.selectedPath = f.path;
        state.previewShowFull = false;
        el.fileTree.querySelectorAll('.file-item.active').forEach((node) => node.classList.remove('active'));
        btn.classList.add('active');
        showPreviewFile(f);
      });
      frag.appendChild(btn);
    });
    el.fileTree.appendChild(frag);
    const active = state.builtFiles.find((f) => f.path === state.selectedPath);
    if (active) showPreviewFile(active);
  }

  const PREVIEW_CHAR_LIMIT = 150000;

  function showPreviewFile(f) {
    el.previewPath.textContent = f.path;
    const oldBar = el.previewContent.parentElement?.querySelector('.preview-truncated-bar');
    if (oldBar) oldBar.remove();

    if (f.binary) {
      el.previewContent.textContent = '[Ảnh PNG icon được nhúng trực tiếp vào gói mod]';
      el.btnCopyPreview.hidden = true;
      return;
    }

    el.btnCopyPreview.hidden = false;
    if (!state.previewShowFull && f.content.length > PREVIEW_CHAR_LIMIT) {
      const bar = document.createElement('div');
      bar.className = 'preview-truncated-bar';
      bar.innerHTML = `<span>Tệp lớn (${formatBytes(f.content.length)}) — đang hiển thị 150 KB đầu để tránh lag.</span><button type="button" class="btn-ghost">Hiện toàn bộ</button>`;
      bar.querySelector('button')?.addEventListener('click', () => {
        state.previewShowFull = true;
        showPreviewFile(f);
      });
      el.previewContent.parentElement?.insertBefore(bar, el.previewContent);
      el.previewContent.textContent = f.content.slice(0, PREVIEW_CHAR_LIMIT) + '\n\n... (đã thu gọn phần sau để mượt máy — sao chép và tải mod vẫn đầy đủ 100%)';
    } else {
      el.previewContent.textContent = f.content;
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
    const raw = el.editor.value;
    const lines = fastLineCount(raw);
    el.lineCount.textContent = `${lines} dòng`;
    el.switchLineCount.textContent = String(lines);
    el.btnClear.disabled = !raw;
    clearTimeout(state.buildTimer);
    const delay = raw.length > 120000 ? 750 : raw.length > 30000 ? 450 : 240;
    state.buildTimer = setTimeout(() => void rebuild(), delay);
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
    input.addEventListener('input', () => {
      clearTimeout(state.buildTimer);
      state.buildTimer = setTimeout(() => void rebuild(), 180);
    });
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
      setMobilePane('editor');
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

  el.btnDownload.addEventListener('click', async () => {
    if (!state.builtFiles.length || typeof window.JSZip !== 'function') return;
    const prevLabel = el.btnDownload.textContent;
    el.btnDownload.disabled = true;
    el.btnDownload.textContent = 'Đang nén...';
    try {
      if (!state.archiveBlob) {
        const zip = new window.JSZip();
        for (const f of state.builtFiles) zip.file(f.path, f.content);
        state.archiveBlob = await zip.generateAsync({
          type: 'blob',
          compression: 'DEFLATE',
          compressionOptions: {level: 1},
        });
      }
      downloadBlob(state.archiveBlob, state.archiveName);
      saveHistoryEntry();
      showToast(`Đã tải xuống ${state.archiveName}`);
    } catch {
      showToast('Chưa thể nén gói mod lúc này.');
    } finally {
      el.btnDownload.disabled = !state.builtFiles.length;
      el.btnDownload.textContent = prevLabel;
    }
  });

  el.btnGradle.addEventListener('click', async () => {
    if (!state.builtFiles.length || !state.lastGradleMeta || typeof window.JSZip !== 'function') return;
    const prevLabel = el.btnGradle.textContent;
    el.btnGradle.disabled = true;
    el.btnGradle.textContent = 'Đang nén...';
    try {
      if (!state.gradleBlob) {
        const g = state.lastGradleMeta;
        state.gradleBlob = await buildGradleZip(
          g.modName,
          g.modId,
          g.version,
          g.author,
          g.loader,
          g.mcVer,
          state.builtFiles
        );
      }
      downloadBlob(state.gradleBlob, state.gradleName);
      showToast(`Đã tải bộ Gradle ${state.gradleName}`);
    } catch {
      showToast('Chưa thể nén dự án Gradle lúc này.');
    } finally {
      el.btnGradle.disabled = false;
      el.btnGradle.textContent = prevLabel;
    }
  });

  el.btnClearHistory.addEventListener('click', () => {
    state.history = [];
    safeSetStorage(HISTORY_KEY, '[]');
    renderHistory();
    showToast('Đã xóa toàn bộ lịch sử');
  });

  el.btnCopyPreview.addEventListener('click', async () => {
    try {
      const active = state.builtFiles.find((f) => f.path === state.selectedPath);
      const fullText = active && !active.binary ? active.content : el.previewContent.textContent;
      await navigator.clipboard.writeText(fullText);
      showToast('Đã sao chép toàn bộ nội dung tệp');
    } catch {
      showToast('Không thể sao chép tự động');
    }
  });

  const TEXT_EXT_RE = /\.(java|js|mjs|ts|json|mcfunction|lang|toml|mcmeta|txt|properties|gradle|xml)$/i;

  async function importFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const parts = [];
    let skippedBin = 0;
    let totalChars = 0;
    let routedToMerger = 0;

    for (const file of files) {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            state.customIconDataUrl = reader.result;
            state.iconCacheKey = '';
            updateIconPreviews();
            void rebuild();
            showToast(`Đã cập nhật icon từ ${file.name}`);
          }
        };
        reader.readAsDataURL(file);
        continue;
      }

      if (/\.(zip|mcpack|mcaddon|jar)$/i.test(file.name)) {
        if (typeof window.JSZip !== 'function') {
          showToast('Cần JSZip để đọc tệp nén.');
          continue;
        }
        showToast(`Đang đọc ${file.name}...`);
        await nextTick();
        try {
          const zip = await JSZip.loadAsync(await file.arrayBuffer());
          const textEntries = Object.values(zip.files).filter(
            (e) => !e.dir && TEXT_EXT_RE.test(e.name) && !e.name.startsWith('__MACOSX/')
          );
          if (textEntries.length > 60 || textEntries.length === 0) {
            routedToMerger += 1;
            const info = await inspectUploadFile(file);
            mergeState.items.push(info);
            renderMergeList();
            continue;
          }
          for (const entry of textEntries) {
            const cleanName = normalizeZipPath(entry.name);
            if (!cleanName) continue;
            const content = await entry.async('string');
            if (totalChars + content.length > 1500000) {
              skippedBin += 1;
              continue;
            }
            totalChars += content.length;
            parts.push(`// file: ${cleanName}\n${content}`);
          }
        } catch {
          showToast(`Không đọc được tệp nén ${file.name}`);
        }
        continue;
      }

      if (file.size > 2 * 1024 * 1024) {
        showToast(`Bỏ qua ${file.name} (> 2 MB). Hãy dùng mục Ghép pack cho tệp lớn.`);
        continue;
      }
      const txt = await file.text();
      parts.push(`// file: ${file.name}\n${txt}`);
    }

    if (parts.length) {
      el.editor.value = parts.join('\n\n');
      el.editor.scrollTop = 0;
      setMobilePane('editor');
      void rebuild();
      showToast(
        `Đã nạp ${parts.length} tệp code${skippedBin ? ` (bỏ qua ${skippedBin} tệp quá lớn)` : ''}`
      );
    }
    if (routedToMerger > 0) {
      document.getElementById('mergerModal')?.classList.remove('hidden');
      showToast(`Đã chuyển ${routedToMerger} gói lớn/nhị phân sang mục Ghép pack`);
    }
  }

  el.fileInput.addEventListener('change', (e) => {
    void importFiles(e.target.files);
    e.target.value = '';
  });

  // Drag & Drop support (counter prevents stuck overlay hiding code)
  let dragDepth = 0;
  el.dropZone.addEventListener('dragenter', (e) => {
    e.preventDefault();
    dragDepth += 1;
    el.dropOverlay.classList.remove('hidden');
  });
  el.dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
  });
  el.dropZone.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) el.dropOverlay.classList.add('hidden');
  });
  el.dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dragDepth = 0;
    el.dropOverlay.classList.add('hidden');
    void importFiles(e.dataTransfer?.files);
  });
  window.addEventListener('dragend', () => {
    dragDepth = 0;
    el.dropOverlay.classList.add('hidden');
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

  // =========================================================================
  // Pack Merger Engine (Unlimited .zip / .mcpack / .mcaddon / .jar merging)
  // =========================================================================
  const mergeEl = {
    modeGroup: document.getElementById('mergeModeGroup'),
    modeHint: document.getElementById('mergeModeHint'),
    dropZone: document.getElementById('mergeDropZone'),
    fileInput: document.getElementById('mergeFileInput'),
    listTitle: document.getElementById('mergeListTitle'),
    list: document.getElementById('mergeList'),
    btnClear: document.getElementById('btnMergeClear'),
    name: document.getElementById('mergeName'),
    version: document.getElementById('mergeVersion'),
    desc: document.getElementById('mergeDesc'),
    conflict: document.getElementById('mergeConflict'),
    smartJson: document.getElementById('mergeSmartJson'),
    subfolderWrap: document.getElementById('mergeSubfolderWrap'),
    subfolder: document.getElementById('mergeSubfolder'),
    report: document.getElementById('mergeReport'),
    summaryMeta: document.getElementById('mergeSummaryMeta'),
    btnRun: document.getElementById('btnMergeRun'),
  };

  const mergeState = {
    mode: 'pe-addon', // 'pe-addon' | 'java-rp' | 'archive'
    items: [], // { id, file, name, size, entryCount, typeLabel, bpCount, rpCount, javaRpCount, javaMod, error }
    busy: false,
    nextId: 1,
  };

  const MERGE_MODE_HINTS = {
    'pe-addon':
      'Tự tách Behavior & Resource Pack, gộp item_texture, terrain_texture, sound_definitions, .lang, script và tạo UUID liên kết mới.',
    'java-rp':
      'Tự bóc thư mục bọc, gộp assets/, lang (.json/.lang), sounds.json, atlases, font, overrides models và cập nhật pack.mcmeta.',
    archive:
      'Gộp không giới hạn file .zip, .mcpack, .mcaddon, .jar thành 1 tệp .zip duy nhất (có tùy chọn tách thư mục riêng).',
  };

  const utf8Dec = new TextDecoder('utf-8');
  const utf8Enc = new TextEncoder();

  function normalizeZipPath(p) {
    const clean = String(p || '')
      .replace(/\\/g, '/')
      .replace(/^(\.\/|\/)+/, '')
      .replace(/\/{2,}/g, '/');
    if (!clean || clean.endsWith('/')) return '';
    if (
      clean.startsWith('__MACOSX/') ||
      clean.includes('/__MACOSX/') ||
      /(^|\/)\.DS_Store$/i.test(clean) ||
      /(^|\/)Thumbs\.db$/i.test(clean)
    ) {
      return '';
    }
    return clean;
  }

  function isSubArchivePath(p) {
    return /\.(mcpack|mcaddon|zip)$/i.test(p);
  }

  function parseJsonLoose(text) {
    if (typeof text !== 'string') return null;
    let s = text.replace(/^\uFEFF/, '');
    try {
      return JSON.parse(s);
    } catch {
      // Strip // and /* */ comments outside string literals, then trailing commas
      let out = '';
      let inStr = false;
      let esc = false;
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        const next = s[i + 1];
        if (inStr) {
          out += ch;
          if (esc) esc = false;
          else if (ch === '\\') esc = true;
          else if (ch === '"') inStr = false;
        } else if (ch === '"') {
          inStr = true;
          out += ch;
        } else if (ch === '/' && next === '/') {
          while (i < s.length && s[i] !== '\n') i++;
          if (i < s.length) out += '\n';
        } else if (ch === '/' && next === '*') {
          i += 2;
          while (i < s.length && !(s[i] === '*' && s[i + 1] === '/')) i++;
          i++;
        } else {
          out += ch;
        }
      }
      out = out.replace(/,\s*([}\]])/g, '$1');
      try {
        return JSON.parse(out);
      } catch {
        return null;
      }
    }
  }

  function compareVerTuple(a, b) {
    for (let i = 0; i < 3; i++) {
      const diff = (a[i] || 0) - (b[i] || 0);
      if (diff !== 0) return diff;
    }
    return 0;
  }

  function compareSemverStr(a, b) {
    const strip = (v) => String(v || '0.0.0').split('-')[0].split('.').map((n) => parseInt(n, 10) || 0);
    const av = strip(a);
    const bv = strip(b);
    for (let i = 0; i < Math.max(av.length, bv.length); i++) {
      const d = (av[i] || 0) - (bv[i] || 0);
      if (d !== 0) return d;
    }
    return String(a).includes('beta') ? -1 : String(b).includes('beta') ? 1 : 0;
  }

  function uniqueRenamedPath(map, relPath) {
    if (!map.has(relPath)) return relPath;
    const slashIdx = relPath.lastIndexOf('/');
    const dir = slashIdx >= 0 ? relPath.slice(0, slashIdx + 1) : '';
    const base = slashIdx >= 0 ? relPath.slice(slashIdx + 1) : relPath;
    const dotIdx = base.lastIndexOf('.');
    const stem = dotIdx > 0 ? base.slice(0, dotIdx) : base;
    const ext = dotIdx > 0 ? base.slice(dotIdx) : '';
    let n = 1;
    while (map.has(`${dir}${stem}_${n}${ext}`)) n++;
    return `${dir}${stem}_${n}${ext}`;
  }

  function putEntryWithConflict(map, relPath, bytes, conflict, stats, source) {
    if (!map.has(relPath)) {
      map.set(relPath, {bytes, source});
      return relPath;
    }
    if (conflict === 'first') {
      stats.skipped += 1;
      return null;
    }
    if (conflict === 'rename') {
      const target = uniqueRenamedPath(map, relPath);
      map.set(target, {bytes, source});
      stats.renamed += 1;
      return target;
    }
    // default: 'last' (overwrite)
    map.set(relPath, {bytes, source});
    stats.overwritten += 1;
    return relPath;
  }

  function mergeLangText(existingBytes, incomingBytes, conflict) {
    const parseLines = (bytes) => {
      const text = utf8Dec.decode(bytes).replace(/^\uFEFF/, '');
      const lines = text.split(/\r?\n/);
      const map = new Map();
      const extras = [];
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('##') || trimmed.startsWith('#')) continue;
        const eq = line.indexOf('=');
        if (eq > 0) {
          const key = line.slice(0, eq).trim();
          const val = line.slice(eq + 1);
          map.set(key, val);
        } else {
          extras.push(line);
        }
      }
      return {map, extras};
    };
    const base = parseLines(existingBytes);
    const inc = parseLines(incomingBytes);
    for (const [k, v] of inc.map.entries()) {
      if (!base.map.has(k) || conflict !== 'first') {
        base.map.set(k, v);
      }
    }
    const out = [];
    for (const [k, v] of base.map.entries()) out.push(`${k}=${v}`);
    for (const e of [...base.extras, ...inc.extras]) {
      if (e.trim() && !out.includes(e)) out.push(e);
    }
    return utf8Enc.encode(out.join('\n') + '\n');
  }

  function mergeObjectKeyedJson(existingObj, incomingObj, conflict) {
    const out = {...existingObj};
    for (const [k, v] of Object.entries(incomingObj)) {
      if (!(k in out) || conflict !== 'first') {
        out[k] = v;
      }
    }
    return out;
  }

  function mergeUniqueArray(a, b) {
    const seen = new Set();
    const out = [];
    for (const item of [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])]) {
      const key = typeof item === 'string' ? item : JSON.stringify(item);
      if (!seen.has(key)) {
        seen.add(key);
        out.push(item);
      }
    }
    return out;
  }

  function classifyBedrockManifest(manifestObj, filePaths) {
    if (manifestObj && Array.isArray(manifestObj.modules)) {
      for (const m of manifestObj.modules) {
        const t = String(m?.type || '').toLowerCase();
        if (t === 'data' || t === 'script') return 'bp';
        if (t === 'resources' || t === 'skin_pack') return 'rp';
      }
    }
    const joined = filePaths.join('\n').toLowerCase();
    if (/(^|\/)(entities|items|recipes|scripts|functions|loot_tables|spawn_rules|trading)\//.test(joined)) {
      return 'bp';
    }
    if (/(^|\/)(textures|models|sounds|ui|texts|particles|render_controllers|animations)\//.test(joined)) {
      return 'rp';
    }
    return 'bp';
  }

  async function extractZipTree(zip, depth = 0) {
    const files = new Map(); // normPath -> Uint8Array
    const nestedPacks = []; // { name, files: Map }
    const entries = Object.values(zip.files);

    for (const entry of entries) {
      if (entry.dir) continue;
      const cleanPath = normalizeZipPath(entry.name);
      if (!cleanPath) continue;
      const bytes = await entry.async('uint8array');

      if (depth < 2 && isSubArchivePath(cleanPath)) {
        try {
          const subZip = await JSZip.loadAsync(bytes);
          const subExtracted = await extractZipTree(subZip, depth + 1);
          if (subExtracted.files.size > 0) {
            nestedPacks.push({name: cleanPath, files: subExtracted.files});
          }
          for (const np of subExtracted.nestedPacks) nestedPacks.push(np);
          continue;
        } catch {
          // treat as regular binary file if not a valid zip
        }
      }
      files.set(cleanPath, bytes);
    }

    return {files, nestedPacks};
  }

  function splitBedrockPacks(filesMap, sourceName) {
    const allPaths = [...filesMap.keys()];
    const manifestDirs = [];
    for (const p of allPaths) {
      if (/(^|\/)manifest\.json$/i.test(p)) {
        const dir = p.includes('/') ? p.slice(0, p.lastIndexOf('/') + 1) : '';
        manifestDirs.push(dir);
      }
    }

    const packs = [];
    if (manifestDirs.length > 0) {
      // Sort longest prefix first so nested manifests match properly
      manifestDirs.sort((a, b) => b.length - a.length);
      const bucket = new Map(manifestDirs.map((d) => [d, new Map()]));

      for (const [p, bytes] of filesMap.entries()) {
        const ownerDir = manifestDirs.find((d) => d === '' || p.startsWith(d));
        if (ownerDir !== undefined) {
          const rel = ownerDir ? p.slice(ownerDir.length) : p;
          if (rel) bucket.get(ownerDir).set(rel, bytes);
        }
      }

      for (const [dir, subMap] of bucket.entries()) {
        const manifestBytes = subMap.get('manifest.json') || subMap.get('MANIFEST.JSON');
        const manifestObj = manifestBytes ? parseJsonLoose(utf8Dec.decode(manifestBytes)) : null;
        const kind = classifyBedrockManifest(manifestObj, [...subMap.keys()]);
        packs.push({
          kind,
          source: dir ? `${sourceName}/${dir.replace(/\/$/, '')}` : sourceName,
          manifest: manifestObj,
          files: subMap,
        });
      }
      return packs;
    }

    // Fallback: detect raw BP/ and RP/ folders without manifest.json
    const bpMap = new Map();
    const rpMap = new Map();
    for (const [p, bytes] of filesMap.entries()) {
      const mBp = p.match(/(?:^|\/)(?:BP|behavior_pack|behavior)\/(.+)$/i);
      const mRp = p.match(/(?:^|\/)(?:RP|resource_pack|resource)\/(.+)$/i);
      if (mBp) bpMap.set(mBp[1], bytes);
      else if (mRp) rpMap.set(mRp[1], bytes);
    }
    if (bpMap.size > 0) packs.push({kind: 'bp', source: `${sourceName}/BP`, manifest: null, files: bpMap});
    if (rpMap.size > 0) packs.push({kind: 'rp', source: `${sourceName}/RP`, manifest: null, files: rpMap});
    if (packs.length === 0 && filesMap.size > 0) {
      const kind = classifyBedrockManifest(null, allPaths);
      packs.push({kind, source: sourceName, manifest: null, files: filesMap});
    }
    return packs;
  }

  function unwrapJavaRpFiles(filesMap) {
    const allPaths = [...filesMap.keys()];
    let mcmetaPrefix = null;
    for (const p of allPaths) {
      if (/(^|\/)pack\.mcmeta$/i.test(p)) {
        const dir = p.includes('/') ? p.slice(0, p.lastIndexOf('/') + 1) : '';
        if (mcmetaPrefix === null || dir.length < mcmetaPrefix.length) mcmetaPrefix = dir;
      }
    }
    if (mcmetaPrefix === null) {
      for (const p of allPaths) {
        const idx = p.toLowerCase().indexOf('assets/');
        if (idx >= 0) {
          const dir = p.slice(0, idx);
          if (mcmetaPrefix === null || dir.length < mcmetaPrefix.length) mcmetaPrefix = dir;
        }
      }
    }
    if (!mcmetaPrefix) return filesMap;
    const out = new Map();
    for (const [p, bytes] of filesMap.entries()) {
      if (p.startsWith(mcmetaPrefix)) {
        const rel = p.slice(mcmetaPrefix.length);
        if (rel) out.set(rel, bytes);
      }
    }
    return out;
  }

  // Fast metadata-only archive inspection (avoids decompressing huge textures/audio on upload)
  async function inspectUploadFile(file) {
    const item = {
      id: mergeState.nextId++,
      file,
      name: file.name,
      size: file.size || 0,
      entryCount: 0,
      bpCount: 0,
      rpCount: 0,
      javaRpCount: 0,
      javaMod: false,
      typeLabel: 'ZIP',
      error: null,
    };
    try {
      const buf = await file.arrayBuffer();
      const zip = await JSZip.loadAsync(buf);
      const fileEntries = Object.values(zip.files).filter((e) => !e.dir);
      const paths = [];
      let nestedCount = 0;

      for (const e of fileEntries) {
        const clean = normalizeZipPath(e.name);
        if (!clean) continue;
        paths.push(clean);
        if (isSubArchivePath(clean)) nestedCount += 1;
      }
      item.entryCount = paths.length;

      let hasJavaMod = /\.jar$/i.test(file.name);
      let hasAssets = false;
      let hasMcmeta = false;

      for (const p of paths) {
        if (/(^|\/)(fabric\.mod\.json|META-INF\/mods\.toml|META-INF\/neoforge\.mods\.toml)$/i.test(p)) {
          hasJavaMod = true;
        }
        if (/(^|\/)pack\.mcmeta$/i.test(p)) hasMcmeta = true;
        if (/(^|\/)assets\//i.test(p)) hasAssets = true;
      }

      // Only decompress tiny manifest.json files to classify BP vs RP
      const manifestEntries = fileEntries.filter((e) => /(^|\/)manifest\.json$/i.test(e.name)).slice(0, 20);
      for (const me of manifestEntries) {
        try {
          const text = await me.async('string');
          const obj = parseJsonLoose(text);
          const kind = classifyBedrockManifest(obj, paths);
          if (kind === 'bp') item.bpCount += 1;
          else item.rpCount += 1;
        } catch {
          // ignore invalid manifest
        }
      }

      if (hasJavaMod) {
        item.javaMod = true;
        if (hasAssets) item.javaRpCount = 1;
        item.typeLabel = 'Java Mod (.jar)';
      } else if (item.bpCount > 0 && item.rpCount > 0) {
        item.typeLabel = `PE Addon (${item.bpCount} BP + ${item.rpCount} RP)`;
      } else if (item.bpCount > 0) {
        item.typeLabel = `PE Behavior (${item.bpCount})`;
      } else if (item.rpCount > 0) {
        item.typeLabel = `PE Resource (${item.rpCount})`;
      } else if (nestedCount > 0 && /\.(mcaddon|zip)$/i.test(file.name)) {
        item.typeLabel = `Gói lồng (${nestedCount} pack con)`;
      } else if (hasMcmeta || hasAssets) {
        item.javaRpCount = 1;
        item.typeLabel = 'Java Resource Pack';
      } else {
        item.typeLabel = 'Tệp nén ZIP';
      }
    } catch {
      item.error = 'Không đọc được tệp nén (hỏng hoặc không đúng định dạng .zip/.mcpack/.mcaddon/.jar)';
      item.typeLabel = 'Lỗi tệp';
    }
    return item;
  }

  function renderMergeList() {
    const items = mergeState.items;
    const totalBytes = items.reduce((s, it) => s + it.size, 0);
    mergeEl.listTitle.textContent = `Danh sách pack đã thêm (${items.length})`;
    mergeEl.btnClear.hidden = items.length === 0;
    mergeEl.summaryMeta.textContent = `${items.length} gói · ${formatBytes(totalBytes)}`;
    const validCount = items.filter((it) => !it.error).length;
    mergeEl.btnRun.disabled = mergeState.busy || validCount === 0;

    if (!items.length) {
      mergeEl.list.innerHTML =
        '<div class="empty-msg">Chưa có tệp nào. Tải lên ít nhất 1 file .zip / .mcpack / .mcaddon / .jar để bắt đầu ghép.</div>';
      return;
    }

    mergeEl.list.innerHTML = items
      .map(
        (it, idx) => `
        <div class="merge-item" data-merge-id="${it.id}">
          <div class="merge-item-main">
            <span class="merge-index">#${idx + 1}</span>
            <div class="merge-item-info">
              <div class="merge-item-name" title="${escapeHtml(it.name)}">${escapeHtml(it.name)}</div>
              <div class="merge-item-meta">
                ${
                  it.error
                    ? `<span class="merge-err">${escapeHtml(it.error)}</span>`
                    : `<span class="merge-type-label">${escapeHtml(it.typeLabel)}</span><span>${it.entryCount} tệp</span><span>${formatBytes(it.size)}</span>`
                }
              </div>
            </div>
          </div>
          <div class="merge-item-actions">
            <button type="button" class="merge-icon-btn" data-act="up" title="Đẩy lên trên" ${idx === 0 ? 'disabled' : ''}>↑</button>
            <button type="button" class="merge-icon-btn" data-act="down" title="Đẩy xuống dưới" ${idx === items.length - 1 ? 'disabled' : ''}>↓</button>
            <button type="button" class="merge-icon-btn danger-hover" data-act="remove" title="Xóa gói này">Xóa</button>
          </div>
        </div>`
      )
      .join('');

    mergeEl.list.querySelectorAll('.merge-item').forEach((row) => {
      const id = Number(row.dataset.mergeId);
      const idx = mergeState.items.findIndex((x) => x.id === id);
      if (idx < 0) return;
      row.querySelector('[data-act="up"]')?.addEventListener('click', () => {
        if (idx <= 0) return;
        const tmp = mergeState.items[idx - 1];
        mergeState.items[idx - 1] = mergeState.items[idx];
        mergeState.items[idx] = tmp;
        renderMergeList();
      });
      row.querySelector('[data-act="down"]')?.addEventListener('click', () => {
        if (idx >= mergeState.items.length - 1) return;
        const tmp = mergeState.items[idx + 1];
        mergeState.items[idx + 1] = mergeState.items[idx];
        mergeState.items[idx] = tmp;
        renderMergeList();
      });
      row.querySelector('[data-act="remove"]')?.addEventListener('click', () => {
        mergeState.items.splice(idx, 1);
        renderMergeList();
      });
    });
  }

  function showMergeReport(title, lines, isError = false) {
    mergeEl.report.classList.toggle('error', isError);
    mergeEl.report.innerHTML = `<div class="merge-report-title">${escapeHtml(title)}</div>${
      lines && lines.length ? `<ul>${lines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>` : ''
    }`;
    mergeEl.report.classList.remove('hidden');
  }

  async function addMergeFiles(fileList) {
    const incoming = [...(fileList || [])];
    if (!incoming.length) return;
    mergeEl.report.classList.add('hidden');
    mergeState.busy = true;
    mergeEl.btnRun.disabled = true;
    mergeEl.btnRun.textContent = 'Đang đọc tệp...';

    try {
      for (let i = 0; i < incoming.length; i += 1) {
        mergeEl.btnRun.textContent = `Đang đọc ${i + 1}/${incoming.length}...`;
        await nextTick();
        const info = await inspectUploadFile(incoming[i]);
        mergeState.items.push(info);
        renderMergeList();
      }
      showToast(`Đã thêm ${incoming.length} tệp vào danh sách ghép`);
    } finally {
      mergeState.busy = false;
      mergeEl.btnRun.textContent = 'Ghép & Tải xuống';
      renderMergeList();
    }
  }

  function updateMergeModeUI() {
    mergeEl.modeGroup.querySelectorAll('button').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mergeMode === mergeState.mode);
    });
    mergeEl.modeHint.textContent = MERGE_MODE_HINTS[mergeState.mode] || '';
    const isArchive = mergeState.mode === 'archive';
    mergeEl.subfolderWrap.classList.toggle('hidden', !isArchive);
  }

  async function runPeAddonMerge(validItems, opts, stats, warnings) {
    const bpMap = new Map();
    const rpMap = new Map();
    const scriptEntries = []; // { importPath }
    const scriptDeps = new Map(); // module_name -> version string
    let minEngine = [1, 21, 0];
    let bpIcon = null;
    let rpIcon = null;
    let bpCount = 0;
    let rpCount = 0;
    let scriptPackIdx = 0;

    for (const item of validItems) {
      const zip = await JSZip.loadAsync(await item.file.arrayBuffer());
      const {files, nestedPacks} = await extractZipTree(zip, 0);
      const packSources = [];
      if (nestedPacks.length > 0) {
        for (const np of nestedPacks) packSources.push(...splitBedrockPacks(np.files, np.name));
      }
      if (files.size > 0) {
        packSources.push(...splitBedrockPacks(files, item.name));
      }

      for (const pk of packSources) {
        const isBp = pk.kind === 'bp';
        const targetMap = isBp ? bpMap : rpMap;
        if (isBp) bpCount += 1;
        else rpCount += 1;

        if (pk.manifest) {
          const eng = pk.manifest?.header?.min_engine_version;
          if (Array.isArray(eng) && eng.length >= 2 && compareVerTuple(eng, minEngine) > 0) {
            minEngine = [eng[0] || 1, eng[1] || 0, eng[2] || 0];
          }
          if (isBp && Array.isArray(pk.manifest.dependencies)) {
            for (const dep of pk.manifest.dependencies) {
              if (dep && dep.module_name && dep.version) {
                const verStr = Array.isArray(dep.version) ? dep.version.join('.') : String(dep.version);
                const prev = scriptDeps.get(dep.module_name);
                if (!prev || compareSemverStr(verStr, prev) > 0) {
                  scriptDeps.set(dep.module_name, verStr);
                }
              }
            }
          }
        }

        // Handle scripts safely when smartJson is enabled and pack has scripts/
        const hasScripts = isBp && [...pk.files.keys()].some((k) => /^scripts\//i.test(k));
        let scriptEntry = null;
        if (hasScripts && pk.manifest && Array.isArray(pk.manifest.modules)) {
          const sm = pk.manifest.modules.find((m) => String(m?.type || '').toLowerCase() === 'script');
          if (sm && typeof sm.entry === 'string') scriptEntry = normalizeZipPath(sm.entry);
        }
        if (hasScripts && !scriptEntry) {
          const guess = [...pk.files.keys()].find((k) => /^scripts\/main\.(js|mjs)$/i.test(k));
          if (guess) scriptEntry = guess;
        }
        const isolateScripts = hasScripts && opts.smartJson && scriptEntry;
        let scriptSubfolder = '';
        if (isolateScripts) {
          scriptPackIdx += 1;
          scriptSubfolder = `pack_${scriptPackIdx}`;
        }

        for (const [relPath, bytes] of pk.files.entries()) {
          const lower = relPath.toLowerCase();
          if (lower === 'manifest.json') continue;
          if (lower === 'pack_icon.png' || lower === 'pack_icon.jpg') {
            if (isBp && !bpIcon) bpIcon = bytes;
            if (!isBp && !rpIcon) rpIcon = bytes;
            continue;
          }

          if (isolateScripts && /^scripts\//i.test(relPath)) {
            const subRel = relPath.slice('scripts/'.length);
            const destPath = `scripts/${scriptSubfolder}/${subRel}`;
            targetMap.set(destPath, {bytes, source: pk.source});
            if (relPath.toLowerCase() === scriptEntry.toLowerCase()) {
              scriptEntries.push(`./${scriptSubfolder}/${subRel}`);
            }
            continue;
          }

          // Smart merge Bedrock JSON & .lang files
          if (opts.smartJson && targetMap.has(relPath)) {
            const existing = targetMap.get(relPath);
            if (
              !isBp &&
              (lower === 'textures/item_texture.json' || lower === 'textures/terrain_texture.json')
            ) {
              const a = parseJsonLoose(utf8Dec.decode(existing.bytes));
              const b = parseJsonLoose(utf8Dec.decode(bytes));
              if (a && b && a.texture_data && b.texture_data) {
                a.texture_data = mergeObjectKeyedJson(a.texture_data, b.texture_data, opts.conflict);
                targetMap.set(relPath, {bytes: utf8Enc.encode(JSON.stringify(a, null, 2)), source: 'merged'});
                stats.smartMerged += 1;
                continue;
              }
            } else if (!isBp && lower === 'sounds/sound_definitions.json') {
              const a = parseJsonLoose(utf8Dec.decode(existing.bytes));
              const b = parseJsonLoose(utf8Dec.decode(bytes));
              if (a && b && a.sound_definitions && b.sound_definitions) {
                a.sound_definitions = mergeObjectKeyedJson(
                  a.sound_definitions,
                  b.sound_definitions,
                  opts.conflict
                );
                targetMap.set(relPath, {bytes: utf8Enc.encode(JSON.stringify(a, null, 2)), source: 'merged'});
                stats.smartMerged += 1;
                continue;
              }
            } else if (!isBp && lower === 'sounds.json') {
              const a = parseJsonLoose(utf8Dec.decode(existing.bytes));
              const b = parseJsonLoose(utf8Dec.decode(bytes));
              if (a && b && typeof a === 'object' && typeof b === 'object') {
                const merged = mergeObjectKeyedJson(a, b, opts.conflict);
                targetMap.set(relPath, {
                  bytes: utf8Enc.encode(JSON.stringify(merged, null, 2)),
                  source: 'merged',
                });
                stats.smartMerged += 1;
                continue;
              }
            } else if (!isBp && lower === 'texts/languages.json') {
              const a = parseJsonLoose(utf8Dec.decode(existing.bytes));
              const b = parseJsonLoose(utf8Dec.decode(bytes));
              if (Array.isArray(a) && Array.isArray(b)) {
                const merged = mergeUniqueArray(a, b);
                targetMap.set(relPath, {
                  bytes: utf8Enc.encode(JSON.stringify(merged, null, 2)),
                  source: 'merged',
                });
                stats.smartMerged += 1;
                continue;
              }
            } else if (isBp && lower === 'functions/tick.json') {
              const a = parseJsonLoose(utf8Dec.decode(existing.bytes));
              const b = parseJsonLoose(utf8Dec.decode(bytes));
              if (a && b && Array.isArray(a.values) && Array.isArray(b.values)) {
                a.values = mergeUniqueArray(a.values, b.values);
                targetMap.set(relPath, {bytes: utf8Enc.encode(JSON.stringify(a, null, 2)), source: 'merged'});
                stats.smartMerged += 1;
                continue;
              }
            } else if (/^texts\/[^/]+\.lang$/i.test(lower)) {
              const merged = mergeLangText(existing.bytes, bytes, opts.conflict);
              targetMap.set(relPath, {bytes: merged, source: 'merged'});
              stats.smartMerged += 1;
              continue;
            }
          }

          putEntryWithConflict(targetMap, relPath, bytes, opts.conflict, stats, pk.source);
        }
      }
    }

    if (bpMap.size === 0 && rpMap.size === 0) {
      throw new Error('Không tìm thấy dữ liệu pack Minecraft PE nào trong các tệp đã tải lên.');
    }

    // Build combined script entrypoint if isolated scripts were collected
    if (scriptEntries.length > 0) {
      const entryCode = [
        '// Combined script entrypoint generated by BlockForge Pack Merger',
        ...scriptEntries.map((imp) => `import "${imp}";`),
        '',
      ].join('\n');
      bpMap.set('scripts/main.js', {bytes: utf8Enc.encode(entryCode), source: 'merged'});
      if (scriptEntries.length > 1) {
        stats.smartMerged += 1;
        warnings.push(`Đã gộp ${scriptEntries.length} Script API vào scripts/main.js (không ghi đè nhau).`);
      }
    }

    const fallbackIcon = await getIconBytes();
    const verTuple = versionTuple(opts.version);
    const outZip = new JSZip();
    const hasBp = bpMap.size > 0;
    const hasRp = rpMap.size > 0;
    const rpHeaderUuid = uuid();
    const bpHeaderUuid = uuid();

    if (hasBp) {
      const prefix = hasRp ? 'BP/' : '';
      const modules = [{type: 'data', uuid: uuid(), version: verTuple}];
      const hasScriptFile = [...bpMap.keys()].some((k) => /^scripts\//i.test(k));
      if (hasScriptFile) {
        modules.push({
          type: 'script',
          language: 'javascript',
          uuid: uuid(),
          version: verTuple,
          entry: 'scripts/main.js',
        });
        if (!scriptDeps.has('@minecraft/server')) scriptDeps.set('@minecraft/server', el.cfgScriptVer.value || '1.13.0');
      }
      const dependencies = [];
      if (hasRp) dependencies.push({uuid: rpHeaderUuid, version: verTuple});
      for (const [modName, modVer] of scriptDeps.entries()) {
        dependencies.push({module_name: modName, version: modVer});
      }

      const bpManifest = {
        format_version: 2,
        header: {
          name: `${opts.name}${hasRp ? ' [BP]' : ''}`,
          description: opts.desc,
          uuid: bpHeaderUuid,
          version: verTuple,
          min_engine_version: minEngine,
        },
        modules,
        ...(dependencies.length ? {dependencies} : {}),
      };
      outZip.file(`${prefix}manifest.json`, JSON.stringify(bpManifest, null, 2));
      outZip.file(`${prefix}pack_icon.png`, bpIcon || rpIcon || fallbackIcon);
      for (const [p, entry] of bpMap.entries()) outZip.file(`${prefix}${p}`, entry.bytes);
    }

    if (hasRp) {
      const prefix = hasBp ? 'RP/' : '';
      const rpManifest = {
        format_version: 2,
        header: {
          name: `${opts.name}${hasBp ? ' [RP]' : ''}`,
          description: opts.desc,
          uuid: rpHeaderUuid,
          version: verTuple,
          min_engine_version: minEngine,
        },
        modules: [{type: 'resources', uuid: uuid(), version: verTuple}],
      };
      outZip.file(`${prefix}manifest.json`, JSON.stringify(rpManifest, null, 2));
      outZip.file(`${prefix}pack_icon.png`, rpIcon || bpIcon || fallbackIcon);
      for (const [p, entry] of rpMap.entries()) outZip.file(`${prefix}${p}`, entry.bytes);
    }

    const guide = [
      `=== ${opts.name} (v${opts.version}) ===`,
      `Được ghép bởi BlockForge Pack Merger`,
      `Số nguồn Behavior Pack: ${bpCount}`,
      `Số nguồn Resource Pack: ${rpCount}`,
      `Tệp được gộp thông minh: ${stats.smartMerged}`,
      `Tệp ghi đè: ${stats.overwritten} | Đổi tên: ${stats.renamed} | Giữ cũ: ${stats.skipped}`,
      '',
      'Danh sách gói nguồn:',
      ...validItems.map((it, i) => `${i + 1}. ${it.name} (${it.typeLabel})`),
      '',
      ...(scriptEntries.length > 0
        ? ['Lưu ý: Có dùng Script API — hãy bật "Beta APIs" trong Experiments khi tạo thế giới.']
        : []),
    ].join('\n');
    outZip.file('HUONG_DAN_GHEP.txt', guide);

    const ext = hasBp && hasRp ? 'mcaddon' : 'mcpack';
    const filename = `${slugify(opts.name)}.${ext}`;
    mergeEl.btnRun.textContent = 'Đang nén...';
    await nextTick();
    const blob = await outZip.generateAsync({
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: {level: 1},
    });
    return {
      blob,
      filename,
      totalFiles: Object.keys(outZip.files).length,
      extraSummary: `${bpCount} BP, ${rpCount} RP → .${ext}`,
    };
  }

  async function runJavaRpMerge(validItems, opts, stats, warnings) {
    const outMap = new Map();
    let bestPackFormat = 0;
    let packIcon = null;
    let rpSources = 0;

    for (const item of validItems) {
      const zip = await JSZip.loadAsync(await item.file.arrayBuffer());
      const {files, nestedPacks} = await extractZipTree(zip, 0);
      const sets = [{name: item.name, files}, ...nestedPacks];

      for (const s of sets) {
        if (!s.files.size) continue;
        const unwrapped = unwrapJavaRpFiles(s.files);
        const hasAssets = [...unwrapped.keys()].some((k) => /^assets\//i.test(k));
        if (hasAssets) rpSources += 1;

        for (const [relPath, bytes] of unwrapped.entries()) {
          const lower = relPath.toLowerCase();
          if (lower === 'pack.mcmeta') {
            const meta = parseJsonLoose(utf8Dec.decode(bytes));
            const pf = Number(meta?.pack?.pack_format);
            if (Number.isFinite(pf) && pf > bestPackFormat) bestPackFormat = pf;
            continue;
          }
          if (lower === 'pack.png') {
            if (!packIcon) packIcon = bytes;
            continue;
          }
          // Skip Java mod bytecode / metadata when extracting textures from .jar
          if (
            item.javaMod &&
            !/^assets\//i.test(relPath) &&
            !/^data\//i.test(relPath)
          ) {
            continue;
          }

          if (opts.smartJson && outMap.has(relPath)) {
            const existing = outMap.get(relPath);
            if (/^assets\/[^/]+\/lang\/[^/]+\.json$/i.test(lower)) {
              const a = parseJsonLoose(utf8Dec.decode(existing.bytes));
              const b = parseJsonLoose(utf8Dec.decode(bytes));
              if (a && b && typeof a === 'object' && typeof b === 'object') {
                const merged = mergeObjectKeyedJson(a, b, opts.conflict);
                outMap.set(relPath, {bytes: utf8Enc.encode(JSON.stringify(merged, null, 2)), source: 'merged'});
                stats.smartMerged += 1;
                continue;
              }
            } else if (/^assets\/[^/]+\/lang\/[^/]+\.lang$/i.test(lower)) {
              outMap.set(relPath, {
                bytes: mergeLangText(existing.bytes, bytes, opts.conflict),
                source: 'merged',
              });
              stats.smartMerged += 1;
              continue;
            } else if (/^assets\/[^/]+\/sounds\.json$/i.test(lower)) {
              const a = parseJsonLoose(utf8Dec.decode(existing.bytes));
              const b = parseJsonLoose(utf8Dec.decode(bytes));
              if (a && b && typeof a === 'object' && typeof b === 'object') {
                const merged = mergeObjectKeyedJson(a, b, opts.conflict);
                outMap.set(relPath, {bytes: utf8Enc.encode(JSON.stringify(merged, null, 2)), source: 'merged'});
                stats.smartMerged += 1;
                continue;
              }
            } else if (/^assets\/[^/]+\/atlases\/[^/]+\.json$/i.test(lower)) {
              const a = parseJsonLoose(utf8Dec.decode(existing.bytes));
              const b = parseJsonLoose(utf8Dec.decode(bytes));
              if (a && b && Array.isArray(a.sources) && Array.isArray(b.sources)) {
                a.sources = mergeUniqueArray(a.sources, b.sources);
                outMap.set(relPath, {bytes: utf8Enc.encode(JSON.stringify(a, null, 2)), source: 'merged'});
                stats.smartMerged += 1;
                continue;
              }
            } else if (/^assets\/[^/]+\/font\/[^/]+\.json$/i.test(lower)) {
              const a = parseJsonLoose(utf8Dec.decode(existing.bytes));
              const b = parseJsonLoose(utf8Dec.decode(bytes));
              if (a && b && Array.isArray(a.providers) && Array.isArray(b.providers)) {
                a.providers = mergeUniqueArray(a.providers, b.providers);
                outMap.set(relPath, {bytes: utf8Enc.encode(JSON.stringify(a, null, 2)), source: 'merged'});
                stats.smartMerged += 1;
                continue;
              }
            } else if (/^assets\/[^/]+\/models\/item\/[^/]+\.json$/i.test(lower)) {
              const a = parseJsonLoose(utf8Dec.decode(existing.bytes));
              const b = parseJsonLoose(utf8Dec.decode(bytes));
              if (a && b && Array.isArray(a.overrides) && Array.isArray(b.overrides)) {
                const base = opts.conflict === 'first' ? {...b, ...a} : {...a, ...b};
                base.overrides = mergeUniqueArray(a.overrides, b.overrides);
                outMap.set(relPath, {bytes: utf8Enc.encode(JSON.stringify(base, null, 2)), source: 'merged'});
                stats.smartMerged += 1;
                continue;
              }
            }
          }

          putEntryWithConflict(outMap, relPath, bytes, opts.conflict, stats, s.name);
        }
      }
    }

    if (outMap.size === 0) {
      throw new Error('Không tìm thấy thư mục assets/ hoặc dữ liệu Resource Pack Java nào.');
    }

    const finalPackFormat = bestPackFormat > 0 ? bestPackFormat : 34;
    const outZip = new JSZip();
    outZip.file(
      'pack.mcmeta',
      JSON.stringify(
        {
          pack: {
            pack_format: finalPackFormat,
            description: `${opts.name} — ${opts.desc}`,
          },
        },
        null,
        2
      )
    );
    outZip.file('pack.png', packIcon || (await getIconBytes()));
    for (const [p, entry] of outMap.entries()) outZip.file(p, entry.bytes);

    outZip.file(
      'HUONG_DAN_GHEP.txt',
      [
        `=== ${opts.name} (Java Resource Pack) ===`,
        `pack_format: ${finalPackFormat}`,
        `Số gói đã gộp: ${validItems.length} (có assets: ${rpSources})`,
        `Tệp gộp thông minh: ${stats.smartMerged}`,
        `Tệp ghi đè: ${stats.overwritten} | Đổi tên: ${stats.renamed} | Giữ cũ: ${stats.skipped}`,
        '',
        'Cách cài: Chép file .zip này vào thư mục .minecraft/resourcepacks/ rồi bật trong game.',
        '',
        ...validItems.map((it, i) => `${i + 1}. ${it.name} (${it.typeLabel})`),
      ].join('\n')
    );

    if (rpSources === 0) {
      warnings.push('Không thấy thư mục assets/ chuẩn — vui lòng kiểm tra lại định dạng gói Java.');
    }

    const filename = `${slugify(opts.name)}_java_rp.zip`;
    mergeEl.btnRun.textContent = 'Đang nén...';
    await nextTick();
    const blob = await outZip.generateAsync({
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: {level: 1},
    });
    return {
      blob,
      filename,
      totalFiles: Object.keys(outZip.files).length,
      extraSummary: `pack_format ${finalPackFormat} · .zip`,
    };
  }

  async function runGenericArchiveMerge(validItems, opts, stats) {
    const outMap = new Map();
    const useSubfolder = Boolean(mergeEl.subfolder.checked);

    for (let i = 0; i < validItems.length; i++) {
      const item = validItems[i];
      mergeEl.btnRun.textContent = `Đang ghép ${i + 1}/${validItems.length}...`;
      await nextTick();
      const baseSlug = slugify(item.name.replace(/\.(zip|mcpack|mcaddon|jar)$/i, ''));
      const prefix = useSubfolder ? `${String(i + 1).padStart(2, '0')}_${baseSlug}/` : '';

      const zip = await JSZip.loadAsync(await item.file.arrayBuffer());
      const entries = Object.values(zip.files);
      for (const entry of entries) {
        if (entry.dir) continue;
        const clean = normalizeZipPath(entry.name);
        if (!clean) continue;
        const bytes = await entry.async('uint8array');
        putEntryWithConflict(outMap, `${prefix}${clean}`, bytes, opts.conflict, stats, item.name);
      }
    }

    const outZip = new JSZip();
    for (const [p, entry] of outMap.entries()) outZip.file(p, entry.bytes);
    outZip.file(
      'HUONG_DAN_GHEP.txt',
      [
        `=== ${opts.name} (v${opts.version}) ===`,
        `Số tệp nén đã gộp: ${validItems.length}`,
        `Ghi đè: ${stats.overwritten} | Đổi tên: ${stats.renamed} | Giữ cũ: ${stats.skipped}`,
        '',
        ...validItems.map((it, i) => `${i + 1}. ${it.name} (${it.typeLabel})`),
      ].join('\n')
    );

    const filename = `${slugify(opts.name)}.zip`;
    mergeEl.btnRun.textContent = 'Đang nén...';
    await nextTick();
    const blob = await outZip.generateAsync({
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: {level: 1},
    });
    return {
      blob,
      filename,
      totalFiles: Object.keys(outZip.files).length,
      extraSummary: useSubfolder ? 'Tách thư mục riêng · .zip' : 'Gộp chung · .zip',
    };
  }

  mergeEl.modeGroup.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      mergeState.mode = btn.dataset.mergeMode || 'pe-addon';
      updateMergeModeUI();
      mergeEl.report.classList.add('hidden');
    });
  });

  mergeEl.fileInput.addEventListener('change', (e) => {
    void addMergeFiles(e.target.files);
    e.target.value = '';
  });

  mergeEl.dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    mergeEl.dropZone.classList.add('dragover');
  });
  mergeEl.dropZone.addEventListener('dragleave', () => {
    mergeEl.dropZone.classList.remove('dragover');
  });
  mergeEl.dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    mergeEl.dropZone.classList.remove('dragover');
    void addMergeFiles(e.dataTransfer?.files);
  });

  mergeEl.btnClear.addEventListener('click', () => {
    mergeState.items = [];
    mergeEl.report.classList.add('hidden');
    renderMergeList();
  });

  mergeEl.btnRun.addEventListener('click', async () => {
    const validItems = mergeState.items.filter((it) => !it.error);
    if (!validItems.length) return;
    if (typeof JSZip === 'undefined') {
      showMergeReport('Không tải được thư viện JSZip. Vui lòng kiểm tra kết nối mạng.', [], true);
      return;
    }

    const opts = {
      name: mergeEl.name.value.trim() || 'Gói Ghép BlockForge',
      version: mergeEl.version.value.trim() || '1.0.0',
      desc: mergeEl.desc.value.trim() || 'Được ghép tự động bằng BlockForge',
      conflict: mergeEl.conflict.value || 'last',
      smartJson: Boolean(mergeEl.smartJson.checked),
    };
    const stats = {smartMerged: 0, overwritten: 0, renamed: 0, skipped: 0};
    const warnings = [];

    mergeState.busy = true;
    mergeEl.btnRun.disabled = true;
    mergeEl.btnRun.textContent = 'Đang ghép...';
    mergeEl.report.classList.add('hidden');

    try {
      let result;
      if (mergeState.mode === 'pe-addon') {
        result = await runPeAddonMerge(validItems, opts, stats, warnings);
      } else if (mergeState.mode === 'java-rp') {
        result = await runJavaRpMerge(validItems, opts, stats, warnings);
      } else {
        result = await runGenericArchiveMerge(validItems, opts, stats);
      }

      downloadBlob(result.blob, result.filename);
      showMergeReport(`Đã ghép xong & tải về ${result.filename}`, [
        `Tổng cộng ${validItems.length} gói nguồn → ${result.totalFiles} tệp (${formatBytes(result.blob.size)}) · ${result.extraSummary}`,
        `Gộp thông minh JSON/ngôn ngữ/script: ${stats.smartMerged} tệp · Ghi đè: ${stats.overwritten} · Đổi tên: ${stats.renamed} · Giữ cũ: ${stats.skipped}`,
        ...warnings,
      ]);
      showToast(`Đã tải xuống ${result.filename}`);
    } catch (err) {
      showMergeReport(err?.message || 'Chưa thể ghép các tệp này. Hãy thử kiểm tra lại định dạng gói.', [], true);
    } finally {
      mergeState.busy = false;
      mergeEl.btnRun.textContent = 'Ghép & Tải xuống';
      renderMergeList();
    }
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
  updateMergeModeUI();
  renderMergeList();
  void checkAiStatus();
  void rebuild();
})();
