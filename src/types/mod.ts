export type OutputFormat = 'jar' | 'mcpack' | 'mcaddon';
export type JavaLoader = 'fabric' | 'forge' | 'neoforge';
export type BedrockPackType = 'behavior' | 'resource' | 'addon';
export type IconMotif = 'sword' | 'block' | 'crystal' | 'pickaxe' | 'shield' | 'bolt';

export interface ModConfig {
  name: string;
  modId: string;
  version: string;
  author: string;
  description: string;
  format: OutputFormat;
  javaLoader: JavaLoader;
  bedrockType: BedrockPackType;
  mcVersionJava: string;
  mcVersionBedrock: string;
  scriptApiVersion: string;
  autoDetect: boolean;
  iconMotif: IconMotif;
  iconColor: string;
  customIconDataUrl: string | null;
  includeGradleExtras: boolean;
  enableFunctionTick: boolean;
}

export interface DiagnosticMessage {
  severity: 'error' | 'warning' | 'info';
  message: string;
  line?: number;
  file?: string;
}

export interface ParsedChunk {
  name: string;
  hintPath?: string;
  content: string;
  kind:
    | 'java'
    | 'bedrock-script'
    | 'bedrock-item'
    | 'bedrock-block'
    | 'bedrock-entity'
    | 'bedrock-recipe'
    | 'bedrock-loot'
    | 'bedrock-spawn'
    | 'bedrock-manifest'
    | 'bedrock-lang'
    | 'bedrock-texture-map'
    | 'bedrock-function'
    | 'fabric-meta'
    | 'forge-meta'
    | 'neoforge-meta'
    | 'pack-mcmeta'
    | 'json-generic'
    | 'text-generic';
  identifier?: string;
  displayName?: string;
  packageName?: string;
  className?: string;
}

export interface DetectionResult {
  format: OutputFormat;
  javaLoader: JavaLoader;
  bedrockType: BedrockPackType;
  suggestedName: string;
  suggestedModId: string;
  suggestedPackage: string;
  suggestedMainClass: string;
  summary: string;
  chunks: ParsedChunk[];
  detectedItems: {id: string; displayName: string}[];
  detectedBlocks: {id: string; displayName: string}[];
  diagnostics: DiagnosticMessage[];
  usesScriptApi: boolean;
  usesFunctions: boolean;
  hasResourceAssets: boolean;
}

export interface VirtualFile {
  path: string;
  content: string | Uint8Array;
  isBinary: boolean;
  mimeType?: string;
  dataUrl?: string;
  category: 'meta' | 'code' | 'data' | 'asset' | 'gradle';
  sizeBytes: number;
}

export interface BuildResult {
  fileName: string;
  format: OutputFormat;
  files: VirtualFile[];
  totalBytes: number;
  archiveBlob: Blob;
  gradleBlob?: Blob;
  gradleFileName?: string;
  bpUuid?: string;
  rpUuid?: string;
  builtAt: number;
  durationMs: number;
}

export interface ModTemplate {
  id: string;
  title: string;
  subtitle: string;
  format: OutputFormat;
  javaLoader?: JavaLoader;
  bedrockType?: BedrockPackType;
  mcVersion: string;
  code: string;
  configOverrides?: Partial<ModConfig>;
}

export interface BuildHistoryEntry {
  id: string;
  name: string;
  modId: string;
  version: string;
  format: OutputFormat;
  javaLoader: JavaLoader;
  fileName: string;
  fileCount: number;
  totalBytes: number;
  code: string;
  config: ModConfig;
  savedAt: number;
}

export interface GeminiEditTurn {
  id: string;
  prompt: string;
  summary: string;
  previousCode: string;
  previousConfig: ModConfig;
  addedLines: number;
  removedLines: number;
  format: OutputFormat;
  createdAt: number;
}

export type RequirementCategory = 'loader' | 'mod' | 'api' | 'runtime' | 'setting';

export interface ModRequirement {
  name: string;
  category: RequirementCategory;
  required: boolean;
  version?: string;
  reason: string;
}

export interface GeminiEditResponse {
  code: string;
  summary: string;
  suggestedName?: string;
  suggestedModId?: string;
  format: OutputFormat;
  javaLoader: JavaLoader;
  bedrockType: BedrockPackType;
  requiredMods?: ModRequirement[];
  installNotes?: string[];
}

