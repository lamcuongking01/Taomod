import {
  BedrockPackType,
  DetectionResult,
  DiagnosticMessage,
  JavaLoader,
  OutputFormat,
  ParsedChunk,
} from '../types/mod';

export function slugifyModId(input: string): string {
  const normalized = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, '_');
  if (!normalized) return 'custom_mod';
  if (/^[0-9]/.test(normalized)) return `mod_${normalized}`;
  return normalized.slice(0, 32);
}

export function prettifyIdentifier(rawId: string): string {
  const part = rawId.includes(':') ? rawId.split(':')[1] : rawId;
  return part
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function splitMultiFileInput(raw: string): {hintPath?: string; content: string}[] {
  const markerRegex =
    /^(?:\/\/\s*file:\s*|\/\*\s*file:\s*|#\s*file:\s*|===\s*|---\s*file:\s*)([^\n]+?)(?:\s*\*\/|\s*===|\s*---)?\s*$/gim;

  const matches: {index: number; length: number; path: string}[] = [];
  let match: RegExpExecArray | null;
  while ((match = markerRegex.exec(raw)) !== null) {
    const candidate = match[1].trim().replace(/\s*(\*\/|===|---)\s*$/, '').trim();
    if (
      candidate.length > 0 &&
      candidate.length < 240 &&
      (candidate.includes('.') ||
        candidate.includes('/') ||
        candidate.includes('\\'))
    ) {
      matches.push({
        index: match.index,
        length: match[0].length,
        path: candidate.replace(/\\/g, '/').replace(/^\/+/, ''),
      });
    }
  }

  if (matches.length === 0) {
    return [{content: raw.trim()}];
  }

  const sections: {hintPath?: string; content: string}[] = [];
  const before = raw.slice(0, matches[0].index).trim();
  if (before.length > 0) {
    sections.push({content: before});
  }

  for (let i = 0; i < matches.length; i += 1) {
    const start = matches[i].index + matches[i].length;
    const end = i + 1 < matches.length ? matches[i + 1].index : raw.length;
    const body = raw.slice(start, end).trim();
    if (body.length > 0) {
      sections.push({hintPath: matches[i].path, content: body});
    }
  }

  return sections.length > 0 ? sections : [{content: raw.trim()}];
}

function stripJsonComments(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .trim();
}

function checkBalancedDelimiters(content: string, fileLabel: string): DiagnosticMessage[] {
  const issues: DiagnosticMessage[] = [];
  let brace = 0;
  let paren = 0;
  let bracket = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let line = 1;

  for (let i = 0; i < content.length; i += 1) {
    const ch = content[i];
    const prev = content[i - 1];
    if (ch === '\n') {
      line += 1;
      continue;
    }
    if (!inSingle && !inDouble && !inTemplate) {
      if (ch === '/' && content[i + 1] === '/') {
        while (i < content.length && content[i] !== '\n') i += 1;
        line += 1;
        continue;
      }
      if (ch === '/' && content[i + 1] === '*') {
        i += 2;
        while (i < content.length && !(content[i] === '*' && content[i + 1] === '/')) {
          if (content[i] === '\n') line += 1;
          i += 1;
        }
        i += 1;
        continue;
      }
    }

    if (ch === '"' && !inSingle && !inTemplate && prev !== '\\') inDouble = !inDouble;
    else if (ch === "'" && !inDouble && !inTemplate && prev !== '\\') inSingle = !inSingle;
    else if (ch === '`' && !inSingle && !inDouble && prev !== '\\') inTemplate = !inTemplate;

    if (inSingle || inDouble || inTemplate) continue;

    if (ch === '{') brace += 1;
    else if (ch === '}') brace -= 1;
    else if (ch === '(') paren += 1;
    else if (ch === ')') paren -= 1;
    else if (ch === '[') bracket += 1;
    else if (ch === ']') bracket -= 1;

    if (brace < 0) {
      issues.push({
        severity: 'error',
        message: 'Thừa dấu ngoặc nhọn đóng "}"',
        line,
        file: fileLabel,
      });
      brace = 0;
    }
    if (paren < 0) {
      issues.push({
        severity: 'error',
        message: 'Thừa dấu ngoặc đơn đóng ")"',
        line,
        file: fileLabel,
      });
      paren = 0;
    }
    if (bracket < 0) {
      issues.push({
        severity: 'error',
        message: 'Thừa dấu ngoặc vuông đóng "]"',
        line,
        file: fileLabel,
      });
      bracket = 0;
    }
  }

  if (brace > 0) {
    issues.push({
      severity: 'error',
      message: `Thiếu ${brace} dấu ngoặc nhọn đóng "}"`,
      file: fileLabel,
    });
  }
  if (paren > 0) {
    issues.push({
      severity: 'error',
      message: `Thiếu ${paren} dấu ngoặc đơn đóng ")"`,
      file: fileLabel,
    });
  }
  if (bracket > 0) {
    issues.push({
      severity: 'error',
      message: `Thiếu ${bracket} dấu ngoặc vuông đóng "]"`,
      file: fileLabel,
    });
  }

  return issues;
}

function classifyChunk(
  content: string,
  hintPath: string | undefined,
  index: number,
  diagnostics: DiagnosticMessage[],
): ParsedChunk {
  const lowerHint = (hintPath || '').toLowerCase();
  const trimmed = content.trim();
  const label = hintPath || `snippet_${index + 1}`;

  // Explicit meta file hints
  if (lowerHint.endsWith('fabric.mod.json')) {
    return {name: 'fabric.mod.json', hintPath, content: trimmed, kind: 'fabric-meta'};
  }
  if (lowerHint.endsWith('neoforge.mods.toml')) {
    return {name: 'neoforge.mods.toml', hintPath, content: trimmed, kind: 'neoforge-meta'};
  }
  if (lowerHint.endsWith('mods.toml')) {
    return {name: 'mods.toml', hintPath, content: trimmed, kind: 'forge-meta'};
  }
  if (lowerHint.endsWith('pack.mcmeta')) {
    return {name: 'pack.mcmeta', hintPath, content: trimmed, kind: 'pack-mcmeta'};
  }
  if (lowerHint.endsWith('.lang')) {
    return {
      name: hintPath?.split('/').pop() || 'en_US.lang',
      hintPath,
      content: trimmed,
      kind: 'bedrock-lang',
    };
  }

  // Java source detection
  const isJava =
    lowerHint.endsWith('.java') ||
    /\bpackage\s+[a-z0-9_.]+;/i.test(trimmed) ||
    /\bimport\s+(net\.minecraft|net\.fabricmc|net\.minecraftforge|net\.neoforged)/i.test(
      trimmed,
    ) ||
    /\bpublic\s+class\s+\w+/i.test(trimmed);

  if (isJava) {
    const pkgMatch = trimmed.match(/package\s+([a-zA-Z0-9_.]+)\s*;/);
    const clsMatch = trimmed.match(/public\s+(?:final\s+)?class\s+([A-Za-z_][A-Za-z0-9_]*)/);
    const modIdMatch = trimmed.match(/MOD_ID\s*=\s*"([^"]+)"|@Mod\s*\(\s*"([^"]+)"\s*\)/);
    const className = clsMatch?.[1] || 'MainMod';
    diagnostics.push(...checkBalancedDelimiters(trimmed, hintPath || `${className}.java`));
    return {
      name: hintPath?.split('/').pop() || `${className}.java`,
      hintPath,
      content: trimmed,
      kind: 'java',
      packageName: pkgMatch?.[1],
      className,
      identifier: modIdMatch?.[1] || modIdMatch?.[2],
    };
  }

  // JSON detection
  const cleanedJson = stripJsonComments(trimmed);
  if (cleanedJson.startsWith('{') && cleanedJson.endsWith('}')) {
    let parsed: Record<string, any> | null = null;
    try {
      parsed = JSON.parse(cleanedJson);
    } catch (err) {
      diagnostics.push({
        severity: 'error',
        message: `Lỗi cú pháp JSON: ${err instanceof Error ? err.message : 'không hợp lệ'}`,
        file: label,
      });
    }

    if (parsed) {
      if (parsed.schemaVersion === 1 && parsed.id && parsed.entrypoints) {
        return {
          name: 'fabric.mod.json',
          hintPath,
          content: JSON.stringify(parsed, null, 2),
          kind: 'fabric-meta',
          identifier: String(parsed.id),
          displayName: parsed.name ? String(parsed.name) : undefined,
        };
      }
      if (parsed.format_version && parsed.header && parsed.modules) {
        return {
          name: 'manifest.json',
          hintPath,
          content: JSON.stringify(parsed, null, 2),
          kind: 'bedrock-manifest',
          displayName: parsed.header?.name ? String(parsed.header.name) : undefined,
        };
      }
      if (parsed['minecraft:item']) {
        const id = parsed['minecraft:item']?.description?.identifier || `custom:item_${index + 1}`;
        const displayName =
          parsed['minecraft:item']?.components?.['minecraft:display_name']?.value ||
          prettifyIdentifier(id);
        return {
          name: `${id.split(':').pop() || 'item'}.json`,
          hintPath,
          content: JSON.stringify(parsed, null, 2),
          kind: 'bedrock-item',
          identifier: String(id),
          displayName: String(displayName),
        };
      }
      if (parsed['minecraft:block']) {
        const id = parsed['minecraft:block']?.description?.identifier || `custom:block_${index + 1}`;
        const displayName =
          parsed['minecraft:block']?.components?.['minecraft:display_name'] ||
          prettifyIdentifier(id);
        return {
          name: `${id.split(':').pop() || 'block'}.json`,
          hintPath,
          content: JSON.stringify(parsed, null, 2),
          kind: 'bedrock-block',
          identifier: String(id),
          displayName: typeof displayName === 'string' ? displayName : prettifyIdentifier(id),
        };
      }
      if (parsed['minecraft:entity']) {
        const id =
          parsed['minecraft:entity']?.description?.identifier || `custom:entity_${index + 1}`;
        return {
          name: `${id.split(':').pop() || 'entity'}.json`,
          hintPath,
          content: JSON.stringify(parsed, null, 2),
          kind: 'bedrock-entity',
          identifier: String(id),
          displayName: prettifyIdentifier(id),
        };
      }
      if (parsed['minecraft:recipe_shaped'] || parsed['minecraft:recipe_shapeless']) {
        const recipe = parsed['minecraft:recipe_shaped'] || parsed['minecraft:recipe_shapeless'];
        const id = recipe?.description?.identifier || `custom:recipe_${index + 1}`;
        return {
          name: `${id.split(':').pop() || 'recipe'}.json`,
          hintPath,
          content: JSON.stringify(parsed, null, 2),
          kind: 'bedrock-recipe',
          identifier: String(id),
        };
      }
      if (parsed['minecraft:spawn_rules']) {
        const id =
          parsed['minecraft:spawn_rules']?.description?.identifier || `custom:spawn_${index + 1}`;
        return {
          name: `${id.split(':').pop() || 'spawn'}.json`,
          hintPath,
          content: JSON.stringify(parsed, null, 2),
          kind: 'bedrock-spawn',
          identifier: String(id),
        };
      }
      if (parsed.pools && Array.isArray(parsed.pools)) {
        return {
          name: hintPath?.split('/').pop() || `loot_${index + 1}.json`,
          hintPath,
          content: JSON.stringify(parsed, null, 2),
          kind: 'bedrock-loot',
        };
      }
      if (parsed.texture_data) {
        return {
          name: hintPath?.split('/').pop() || 'item_texture.json',
          hintPath,
          content: JSON.stringify(parsed, null, 2),
          kind: 'bedrock-texture-map',
        };
      }
      if (parsed.pack && parsed.pack.pack_format) {
        return {
          name: 'pack.mcmeta',
          hintPath,
          content: JSON.stringify(parsed, null, 2),
          kind: 'pack-mcmeta',
        };
      }
      return {
        name: hintPath?.split('/').pop() || `data_${index + 1}.json`,
        hintPath,
        content: JSON.stringify(parsed, null, 2),
        kind: 'json-generic',
      };
    }

    return {
      name: hintPath?.split('/').pop() || `broken_${index + 1}.json`,
      hintPath,
      content: trimmed,
      kind: 'json-generic',
    };
  }

  // Bedrock Script API (JS / TS)
  const isScript =
    lowerHint.endsWith('.js') ||
    lowerHint.endsWith('.ts') ||
    lowerHint.endsWith('.mjs') ||
    /@minecraft\/server/.test(trimmed) ||
    /\bworld\.(afterEvents|beforeEvents|getDimension|sendMessage)\b/.test(trimmed) ||
    /\bsystem\.(run|runInterval|runTimeout)\b/.test(trimmed) ||
    /\b(import|export|const|let|function)\s+/.test(trimmed);

  if (isScript) {
    diagnostics.push(...checkBalancedDelimiters(trimmed, hintPath || 'scripts/main.js'));
    return {
      name: hintPath?.split('/').pop() || 'main.js',
      hintPath,
      content: trimmed,
      kind: 'bedrock-script',
    };
  }

  // Minecraft PE/Java Commands (.mcfunction)
  const mcCommandLines = trimmed
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));
  const cmdRegex =
    /^\/?(say|tellraw|give|summon|execute|effect|setblock|fill|tp|teleport|gamemode|title|playsound|particle|enchant|kill|tag|scoreboard|event|function|clear|time|weather)\b/i;
  const cmdMatches = mcCommandLines.filter((l) => cmdRegex.test(l)).length;

  if (
    lowerHint.endsWith('.mcfunction') ||
    (mcCommandLines.length > 0 && cmdMatches / mcCommandLines.length >= 0.4)
  ) {
    return {
      name: hintPath?.split('/').pop() || `main.mcfunction`,
      hintPath,
      content: trimmed,
      kind: 'bedrock-function',
    };
  }

  // Key=Value lang snippet
  if (/^[a-z0-9_.:]+=[^\n]+$/im.test(trimmed) && !trimmed.includes('{')) {
    return {
      name: hintPath?.split('/').pop() || 'en_US.lang',
      hintPath,
      content: trimmed,
      kind: 'bedrock-lang',
    };
  }

  if (/\bmodId\s*=/i.test(trimmed) && /\[\[mods\]\]/i.test(trimmed)) {
    return {
      name: 'mods.toml',
      hintPath,
      content: trimmed,
      kind: lowerHint.includes('neoforge') ? 'neoforge-meta' : 'forge-meta',
    };
  }

  return {
    name: hintPath?.split('/').pop() || `file_${index + 1}.txt`,
    hintPath,
    content: trimmed,
    kind: 'text-generic',
  };
}

export function detectCode(rawCode: string): DetectionResult {
  const trimmed = rawCode.trim();
  const diagnostics: DiagnosticMessage[] = [];

  if (!trimmed) {
    return {
      format: 'mcaddon',
      javaLoader: 'fabric',
      bedrockType: 'addon',
      suggestedName: 'Mod Của Tôi',
      suggestedModId: 'my_custom_mod',
      suggestedPackage: 'com.blockforge.my_custom_mod',
      suggestedMainClass: 'MyCustomMod',
      summary: 'Chưa có code — hãy dán code hoặc chọn một mẫu có sẵn để tự động build.',
      chunks: [],
      detectedItems: [],
      detectedBlocks: [],
      diagnostics: [],
      usesScriptApi: false,
      usesFunctions: false,
      hasResourceAssets: false,
    };
  }

  const sections = splitMultiFileInput(trimmed);
  const chunks = sections.map((sec, idx) =>
    classifyChunk(sec.content, sec.hintPath, idx, diagnostics),
  );

  const hasJava = chunks.some((c) => c.kind === 'java');
  const hasFabricMeta = chunks.some((c) => c.kind === 'fabric-meta');
  const hasNeoForgeMeta = chunks.some((c) => c.kind === 'neoforge-meta');
  const hasForgeMeta = chunks.some((c) => c.kind === 'forge-meta');
  const usesScriptApi = chunks.some((c) => c.kind === 'bedrock-script');
  const usesFunctions = chunks.some((c) => c.kind === 'bedrock-function');
  const itemChunks = chunks.filter((c) => c.kind === 'bedrock-item');
  const blockChunks = chunks.filter((c) => c.kind === 'bedrock-block');
  const hasResourceAssets = chunks.some(
    (c) => c.kind === 'bedrock-lang' || c.kind === 'bedrock-texture-map',
  );
  const hasBehaviorData = chunks.some((c) =>
    [
      'bedrock-item',
      'bedrock-block',
      'bedrock-entity',
      'bedrock-recipe',
      'bedrock-loot',
      'bedrock-spawn',
      'bedrock-script',
      'bedrock-function',
    ].includes(c.kind),
  );

  // Detect format & loader
  let format: OutputFormat = 'mcpack';
  let javaLoader: JavaLoader = 'fabric';
  let bedrockType: BedrockPackType = 'behavior';

  if (hasJava || hasFabricMeta || hasForgeMeta || hasNeoForgeMeta) {
    format = 'jar';
    if (hasNeoForgeMeta || /net\.neoforged/i.test(trimmed)) {
      javaLoader = 'neoforge';
    } else if (hasForgeMeta || /net\.minecraftforge|DeferredRegister|@Mod\(/i.test(trimmed)) {
      javaLoader = 'forge';
    } else {
      javaLoader = 'fabric';
    }
  } else if (itemChunks.length > 0 || blockChunks.length > 0 || (hasBehaviorData && hasResourceAssets)) {
    format = 'mcaddon';
    bedrockType = 'addon';
  } else if (hasResourceAssets && !hasBehaviorData) {
    format = 'mcpack';
    bedrockType = 'resource';
  } else {
    format = 'mcpack';
    bedrockType = 'behavior';
  }

  // Extract metadata
  const detectedItems = itemChunks.map((c) => ({
    id: c.identifier || 'custom:item',
    displayName: c.displayName || 'Custom Item',
  }));
  const detectedBlocks = blockChunks.map((c) => ({
    id: c.identifier || 'custom:block',
    displayName: c.displayName || 'Custom Block',
  }));

  let suggestedName = 'My Custom Mod';
  let suggestedModId = 'my_custom_mod';
  let suggestedPackage = 'com.blockforge.custommod';
  let suggestedMainClass = 'MainMod';

  const javaChunk = chunks.find((c) => c.kind === 'java');
  const metaChunk = chunks.find((c) => c.kind === 'fabric-meta' || c.kind === 'bedrock-manifest');

  if (metaChunk?.displayName) {
    suggestedName = metaChunk.displayName;
    suggestedModId = slugifyModId(metaChunk.identifier || metaChunk.displayName);
  } else if (javaChunk) {
    suggestedMainClass = javaChunk.className || 'MainMod';
    suggestedPackage = javaChunk.packageName || 'com.blockforge.custommod';
    suggestedModId = slugifyModId(javaChunk.identifier || suggestedMainClass);
    suggestedName = prettifyIdentifier(suggestedModId);
  } else if (detectedItems.length > 0) {
    suggestedName = `${detectedItems[0].displayName} Addon`;
    suggestedModId = slugifyModId(detectedItems[0].id.split(':').pop() || 'custom_addon');
  } else if (detectedBlocks.length > 0) {
    suggestedName = `${detectedBlocks[0].displayName} Addon`;
    suggestedModId = slugifyModId(detectedBlocks[0].id.split(':').pop() || 'custom_block');
  } else if (usesScriptApi) {
    suggestedName = 'Bedrock Script Pack';
    suggestedModId = 'bedrock_script_pack';
  } else if (usesFunctions) {
    suggestedName = 'Bedrock Function Pack';
    suggestedModId = 'bedrock_function_pack';
  } else if (bedrockType === 'resource') {
    suggestedName = 'Custom Resource Pack';
    suggestedModId = 'custom_resource_pack';
  }

  // Informational checks
  if (format === 'jar') {
    diagnostics.push({
      severity: 'info',
      message: `Nhận diện Java Mod (${javaLoader.toUpperCase()}) · Tự tạo cấu trúc .jar + bộ source Gradle để biên dịch bytecode.`,
    });
    if (!javaChunk?.packageName && javaChunk) {
      diagnostics.push({
        severity: 'warning',
        message: 'Chưa khai báo package trong file Java — sẽ tự gán package mặc định.',
        file: javaChunk.name,
      });
    }
  } else if (format === 'mcaddon') {
    diagnostics.push({
      severity: 'info',
      message: `Nhận diện Bedrock Add-on (.mcaddon) gồm Behavior Pack + Resource Pack tự liên kết UUID (${detectedItems.length} vật phẩm, ${detectedBlocks.length} khối).`,
    });
  } else {
    diagnostics.push({
      severity: 'info',
      message:
        bedrockType === 'resource'
          ? 'Nhận diện Bedrock Resource Pack (.mcpack).'
          : usesScriptApi
            ? 'Nhận diện Bedrock Script API (.mcpack) với @minecraft/server.'
            : usesFunctions
              ? 'Nhận diện Bedrock Function Pack (.mcpack).'
              : 'Nhận diện Bedrock Behavior Pack (.mcpack).',
    });
  }

  if (usesScriptApi && !/@minecraft\/server/.test(trimmed)) {
    diagnostics.push({
      severity: 'warning',
      message: 'Code JS chưa import "@minecraft/server" — vẫn đóng gói Script API đầy đủ để bạn dùng trong Minecraft PE.',
    });
  }

  const summaryParts: string[] = [];
  if (format === 'jar') summaryParts.push(`Java ${javaLoader.toUpperCase()} (.jar)`);
  if (format === 'mcaddon') summaryParts.push('Bedrock Add-on (.mcaddon)');
  if (format === 'mcpack') {
    summaryParts.push(
      bedrockType === 'resource' ? 'Resource Pack (.mcpack)' : 'Behavior Pack (.mcpack)',
    );
  }
  if (chunks.length > 1) summaryParts.push(`${chunks.length} tệp code`);
  if (detectedItems.length > 0) summaryParts.push(`${detectedItems.length} item`);
  if (detectedBlocks.length > 0) summaryParts.push(`${detectedBlocks.length} block`);
  if (usesScriptApi) summaryParts.push('Script API');
  if (usesFunctions) summaryParts.push('MCFunction');

  return {
    format,
    javaLoader,
    bedrockType,
    suggestedName,
    suggestedModId,
    suggestedPackage,
    suggestedMainClass,
    summary: summaryParts.join(' · '),
    chunks,
    detectedItems,
    detectedBlocks,
    diagnostics,
    usesScriptApi,
    usesFunctions,
    hasResourceAssets,
  };
}
