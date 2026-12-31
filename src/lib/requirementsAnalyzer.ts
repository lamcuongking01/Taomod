import {DetectionResult, ModConfig, ModRequirement, RequirementCategory} from '../types/mod';

interface KnownJavaDependency {
  pattern: RegExp;
  name: string;
  category: RequirementCategory;
  required: boolean;
  reason: string;
}

const KNOWN_JAVA_DEPS: KnownJavaDependency[] = [
  {
    pattern: /software\.bernie\.geckolib|geckolib/i,
    name: 'GeckoLib',
    category: 'mod',
    required: true,
    reason: 'Cần để hiển thị mô hình và chuyển động 3D (entity/item/armor).',
  },
  {
    pattern: /mod\.azure\.azurelib|azurelib/i,
    name: 'AzureLib',
    category: 'mod',
    required: true,
    reason: 'Thư viện animation/model được code tham chiếu trực tiếp.',
  },
  {
    pattern: /top\.theillusivec4\.curios|curios/i,
    name: 'Curios API',
    category: 'mod',
    required: true,
    reason: 'Cần cho các ô trang bị phụ kiện (nhẫn, dây chuyền, cánh...).',
  },
  {
    pattern: /dev\.emi\.trinkets|trinkets/i,
    name: 'Trinkets',
    category: 'mod',
    required: true,
    reason: 'Cần cho hệ thống ô trang bị phụ kiện trên Fabric.',
  },
  {
    pattern: /dev\.architectury|architectury/i,
    name: 'Architectury API',
    category: 'mod',
    required: true,
    reason: 'Thư viện đa nền tảng (Fabric / Forge / NeoForge).',
  },
  {
    pattern: /me\.shedaniel\.autoconfig|clothconfig/i,
    name: 'Cloth Config API',
    category: 'mod',
    required: true,
    reason: 'Cần để tạo màn hình cấu hình mod trong game.',
  },
  {
    pattern: /dev\.isxander\.yacl|yetanotherconfiglib/i,
    name: 'YetAnotherConfigLib (YACL)',
    category: 'mod',
    required: true,
    reason: 'Thư viện giao diện tùy chỉnh cài đặt mod.',
  },
  {
    pattern: /com\.terraformersmc\.modmenu|modmenu/i,
    name: 'Mod Menu',
    category: 'mod',
    required: false,
    reason: 'Giúp mở trang cài đặt mod từ menu chính trên Fabric.',
  },
  {
    pattern: /mezz\.jei|jei\./i,
    name: 'JEI (Just Enough Items)',
    category: 'mod',
    required: false,
    reason: 'Hỗ trợ xem công thức chế tạo tích hợp trong game.',
  },
  {
    pattern: /dev\.emi\.emi/i,
    name: 'EMI',
    category: 'mod',
    required: false,
    reason: 'Hỗ trợ hiển thị công thức và tìm kiếm vật phẩm.',
  },
  {
    pattern: /me\.shedaniel\.rei/i,
    name: 'Roughly Enough Items (REI)',
    category: 'mod',
    required: false,
    reason: 'Hỗ trợ xem công thức chế tạo trên Fabric/Forge.',
  },
  {
    pattern: /vazkii\.patchouli/i,
    name: 'Patchouli',
    category: 'mod',
    required: true,
    reason: 'Cần để mở sách hướng dẫn trong game.',
  },
  {
    pattern: /com\.simibubi\.create/i,
    name: 'Create',
    category: 'mod',
    required: true,
    reason: 'Mod gốc cần có cho addon mở rộng Create.',
  },
  {
    pattern: /com\.github\.alexthe666\.citadel/i,
    name: 'Citadel',
    category: 'mod',
    required: true,
    reason: 'Thư viện AI/animation cho mob tùy chỉnh.',
  },
  {
    pattern: /terrablender/i,
    name: 'TerraBlender',
    category: 'mod',
    required: true,
    reason: 'Cần để thêm biome mới vào Overworld / Nether.',
  },
  {
    pattern: /pehkui/i,
    name: 'Pehkui',
    category: 'mod',
    required: true,
    reason: 'Cần để thay đổi kích thước người chơi hoặc quái vật.',
  },
  {
    pattern: /playeranimator/i,
    name: 'playerAnimator',
    category: 'mod',
    required: true,
    reason: 'Cần cho hoạt ảnh nhân vật tùy chỉnh.',
  },
  {
    pattern: /org\.spongepowered\.asm\.mixin|@Mixin\b/i,
    name: 'Sponge Mixin',
    category: 'api',
    required: true,
    reason: 'Đã tích hợp sẵn trong Fabric Loader, Forge và NeoForge.',
  },
];

function javaRuntimeForMc(mcVersion: string): string {
  const parts = mcVersion.split('.').map((n) => parseInt(n, 10));
  const minor = parts[1] || 21;
  const patch = parts[2] || 0;
  if (minor >= 21 || (minor === 20 && patch >= 5)) return 'Java 21';
  if (minor >= 18) return 'Java 17';
  return 'Java 8 / 17';
}

export interface RequirementsReport {
  requirements: ModRequirement[];
  installNotes: string[];
}

export function analyzeRequirements(
  code: string,
  config: ModConfig,
  detection: DetectionResult,
  aiRequirements: ModRequirement[] = [],
  aiNotes: string[] = [],
): RequirementsReport {
  const items: ModRequirement[] = [];
  const notes: string[] = [];
  const seen = new Set<string>();

  const add = (req: ModRequirement) => {
    const key = req.name.trim().toLowerCase();
    if (!key || seen.has(key)) return;
    seen.add(key);
    items.push(req);
  };

  const addNote = (note: string) => {
    const clean = note.trim();
    if (!clean || notes.includes(clean)) return;
    notes.push(clean);
  };

  if (!code.trim()) {
    return {requirements: [], installNotes: []};
  }

  if (config.format === 'jar') {
    const mcVer = config.mcVersionJava || '1.21.1';
    const javaVer = javaRuntimeForMc(mcVer);

    if (config.javaLoader === 'fabric') {
      add({
        name: 'Fabric Loader',
        category: 'loader',
        required: true,
        version: '>= 0.16.0',
        reason: `Bắt buộc để chạy mod Fabric trên Minecraft ${mcVer}.`,
      });
      add({
        name: 'Fabric API',
        category: 'mod',
        required: true,
        version: `bản cho ${mcVer}`,
        reason: 'Cung cấp API đăng ký vật phẩm, khối, sự kiện và tài nguyên cho Fabric.',
      });
    } else if (config.javaLoader === 'neoforge') {
      add({
        name: 'NeoForge',
        category: 'loader',
        required: true,
        version: `bản cho ${mcVer}`,
        reason: `Mod loader bắt buộc cho mod NeoForge trên Minecraft ${mcVer}.`,
      });
    } else {
      add({
        name: 'Minecraft Forge',
        category: 'loader',
        required: true,
        version: `bản cho ${mcVer}`,
        reason: `Mod loader bắt buộc cho mod Forge trên Minecraft ${mcVer}.`,
      });
    }

    add({
      name: javaVer,
      category: 'runtime',
      required: true,
      reason: `Môi trường Java cần có để chạy game và biên dịch mã nguồn (.jar) cho Minecraft ${mcVer}.`,
    });

    for (const dep of KNOWN_JAVA_DEPS) {
      if (dep.pattern.test(code)) {
        add({
          name: dep.name,
          category: dep.category,
          required: dep.required,
          reason: dep.reason,
        });
      }
    }

    addNote(`Gói .jar xuất trực tiếp chứa manifest, metadata và mã nguồn. Để biên dịch bytecode .class chạy trong game, tải kèm bộ Gradle (.zip) và đẩy lên GitHub Actions hoặc chạy "gradle build".`);
    addNote(`Đặt file .jar đã biên dịch cùng các mod bắt buộc ở trên vào thư mục .minecraft/mods/ rồi mở đúng profile ${config.javaLoader.toUpperCase()} ${mcVer}.`);
  } else {
    const usesServer = /@minecraft\/server(?!-ui)/.test(code) || detection.usesScriptApi;
    const usesServerUi = /@minecraft\/server-ui/.test(code);
    const hasEntities = detection.chunks.some((c) => c.kind === 'bedrock-entity');
    const hasBlocks = detection.detectedBlocks.length > 0;
    const hasItems = detection.detectedItems.length > 0;
    const hasBiomes = /"minecraft:biome"|biomes\//i.test(code);

    add({
      name: 'Minecraft Bedrock / PE',
      category: 'runtime',
      required: true,
      version: `>= ${config.mcVersionBedrock || '1.21.0'}`,
      reason: 'Không cần cài mod loader ngoài — chỉ cần nhập thẳng file vào game.',
    });

    if (usesServer) {
      add({
        name: '@minecraft/server',
        category: 'api',
        required: true,
        version: config.scriptApiVersion || '1.13.0',
        reason: 'Module Script API tích hợp sẵn của Bedrock để chạy mã scripts/main.js.',
      });
      add({
        name: 'Beta APIs (Experiments)',
        category: 'setting',
        required: true,
        reason: 'Cần bật trong cài đặt thế giới để Script API chạy đầy đủ sự kiện.',
      });
    }

    if (usesServerUi) {
      add({
        name: '@minecraft/server-ui',
        category: 'api',
        required: true,
        version: '1.2.0',
        reason: 'Module tạo menu / biểu mẫu (ActionFormData, ModalFormData, MessageFormData).',
      });
    }

    if (hasBiomes) {
      add({
        name: 'Custom Biomes (Experiments)',
        category: 'setting',
        required: false,
        reason: 'Một số phiên bản Bedrock cần bật tính năng thử nghiệm cho biome tùy chỉnh.',
      });
    }

    if (config.format === 'mcaddon') {
      addNote('Khi nhập file .mcaddon vào Minecraft PE, hãy bật CẢ Behavior Pack và Resource Pack trong phần cài đặt thế giới.');
    } else if (config.bedrockType === 'resource') {
      addNote('Đây là Resource Pack (.mcpack): chỉ cần kích hoạt trong mục Resource Packs của game hoặc thế giới, không cần bật Experiments.');
    } else {
      addNote('Kích hoạt gói .mcpack trong mục Behavior Packs của thế giới để áp dụng thay đổi.');
    }

    if (detection.usesFunctions) {
      addNote('Nếu muốn chạy tay lệnh .mcfunction trong chat (/function ten_file), hãy bật Cheats (Gian lận).');
    }

    if (hasItems || hasBlocks || hasEntities) {
      addNote('Không yêu cầu cài thêm mod bên thứ ba nào — toàn bộ item/block/entity hoạt động trực tiếp trên Minecraft PE/Bedrock gốc.');
    }

    if (usesServer || usesServerUi) {
      addNote('Nếu Script không chạy, mở World Settings > Experiments và bật "Beta APIs" rồi vào lại thế giới.');
    }
  }

  // Merge AI-reported extra required mods (skip duplicates)
  for (const r of aiRequirements) {
    if (!r?.name || !r?.reason) continue;
    add({
      name: r.name,
      category: r.category || 'mod',
      required: r.required !== false,
      version: r.version,
      reason: r.reason,
    });
  }

  for (const n of aiNotes) {
    addNote(n);
  }

  const order: Record<RequirementCategory, number> = {
    loader: 0,
    runtime: 1,
    mod: 2,
    api: 3,
    setting: 4,
  };

  items.sort((a, b) => {
    if (a.required !== b.required) return a.required ? -1 : 1;
    return order[a.category] - order[b.category];
  });

  return {requirements: items, installNotes: notes};
}

export function formatRequirementsText(
  modName: string,
  report: RequirementsReport,
): string {
  const lines: string[] = [
    `=== LƯU Ý & YÊU CẦU ĐỂ CHẠY: ${modName} ===`,
    `Được tạo tự động bởi BlockForge`,
    ``,
    `1. MOD / THÀNH PHẦN CẦN CÓ:`,
  ];

  if (report.requirements.length === 0) {
    lines.push(`- Không có yêu cầu bổ sung.`);
  } else {
    for (const req of report.requirements) {
      const level = req.required ? '[BẮT BUỘC]' : '[KHUYẾN NGHỊ]';
      const ver = req.version ? ` (${req.version})` : '';
      lines.push(`- ${level} ${req.name}${ver}: ${req.reason}`);
    }
  }

  lines.push(``, `2. HƯỚNG DẪN & LƯU Ý CÀI ĐẶT:`);
  if (report.installNotes.length === 0) {
    lines.push(`- Nhập trực tiếp vào Minecraft và kích hoạt gói.`);
  } else {
    report.installNotes.forEach((n, i) => {
      lines.push(`${i + 1}. ${n}`);
    });
  }

  return lines.join('\n') + '\n';
}
