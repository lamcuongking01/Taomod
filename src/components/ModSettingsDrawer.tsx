import {ChangeEvent} from 'react';
import {Upload, X} from 'lucide-react';
import {
  BedrockPackType,
  IconMotif,
  JavaLoader,
  ModConfig,
  OutputFormat,
} from '../types/mod';
import {ICON_COLORS, generatePackIconPng} from '../lib/iconGenerator';

interface ModSettingsDrawerProps {
  open: boolean;
  config: ModConfig;
  onChange: (patch: Partial<ModConfig>) => void;
  onClose: () => void;
}

const MOTIF_OPTIONS: {id: IconMotif; label: string}[] = [
  {id: 'sword', label: 'Kiếm'},
  {id: 'block', label: 'Khối'},
  {id: 'crystal', label: 'Pha lê'},
  {id: 'pickaxe', label: 'Cuốc'},
  {id: 'shield', label: 'Khiên'},
  {id: 'bolt', label: 'Sét'},
];

const JAVA_VERSIONS = ['1.21.4', '1.21.1', '1.20.6', '1.20.4', '1.20.1', '1.19.4'];
const BEDROCK_VERSIONS = ['1.21.50', '1.21.0', '1.20.80', '1.20.60', '1.20.0'];
const SCRIPT_VERSIONS = ['1.15.0', '1.14.0', '1.13.0', '1.11.0', '1.9.0'];

export function ModSettingsDrawer({open, config, onChange, onClose}: ModSettingsDrawerProps) {
  if (!open) return null;

  const previewUrl =
    config.customIconDataUrl ||
    generatePackIconPng(config.iconMotif, config.iconColor, 128).dataUrl;

  const handleUploadIcon = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({customIconDataUrl: reader.result});
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[2px]">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 w-full max-w-md bg-white border-l border-[#DCE4F0] h-full flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#DCE4F0] bg-[#F8FAFC]">
          <h2 className="text-[16px] font-semibold text-[#0F172A]">Cấu hình gói mod</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cấu hình"
            className="p-2 text-[#64748B] hover:text-[#0F172A] rounded-md hover:bg-[#E8EEF7] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* Format override */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[13px] font-semibold text-[#1E293B]">Định dạng xuất</label>
              <label className="flex items-center gap-2 text-[12px] text-[#526580] cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.autoDetect}
                  onChange={(e) => onChange({autoDetect: e.target.checked})}
                  className="accent-blue-600"
                />
                Tự nhận diện từ code
              </label>
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#F1F5FA] border border-[#DCE4F0] rounded-lg">
              {(['mcaddon', 'mcpack', 'jar'] as OutputFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => onChange({format: fmt, autoDetect: false})}
                  className={`py-2 px-2 text-[13px] font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    config.format === fmt
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  .{fmt}
                </button>
              ))}
            </div>
          </section>

          {/* Java loader or Bedrock type */}
          {config.format === 'jar' ? (
            <section className="space-y-3">
              <label className="text-[13px] font-semibold text-[#1E293B] block">Loader Java</label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-[#F1F5FA] border border-[#DCE4F0] rounded-lg">
                {(['fabric', 'forge', 'neoforge'] as JavaLoader[]).map((loader) => (
                  <button
                    key={loader}
                    type="button"
                    onClick={() => onChange({javaLoader: loader, autoDetect: false})}
                    className={`py-2 px-2 text-[13px] font-medium rounded-md transition-colors capitalize whitespace-nowrap cursor-pointer ${
                      config.javaLoader === loader
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {loader === 'neoforge' ? 'NeoForge' : loader}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[12px] text-[#526580] mb-1">Phiên bản Minecraft</label>
                  <select
                    value={config.mcVersionJava}
                    onChange={(e) => onChange({mcVersionJava: e.target.value})}
                    className="w-full px-3 py-2 text-[13px] bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] font-mono focus:outline-none focus:border-blue-600"
                  >
                    {JAVA_VERSIONS.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-[12.5px] text-[#1E293B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.includeGradleExtras}
                      onChange={(e) => onChange({includeGradleExtras: e.target.checked})}
                      className="accent-blue-600"
                    />
                    Tạo kèm bộ Gradle (.zip)
                  </label>
                </div>
              </div>
            </section>
          ) : (
            <section className="space-y-3">
              {config.format === 'mcpack' && (
                <div>
                  <label className="text-[13px] font-semibold text-[#1E293B] block mb-2">
                    Loại gói .mcpack
                  </label>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-[#F1F5FA] border border-[#DCE4F0] rounded-lg">
                    {(
                      [
                        {id: 'behavior', label: 'Behavior Pack'},
                        {id: 'resource', label: 'Resource Pack'},
                      ] as {id: BedrockPackType; label: string}[]
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onChange({bedrockType: t.id, autoDetect: false})}
                        className={`py-2 px-2 text-[13px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          config.bedrockType === t.id
                            ? 'bg-white text-blue-700 shadow-sm'
                            : 'text-[#475569] hover:text-[#0F172A]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[12px] text-[#526580] mb-1">
                    Phiên bản PE / Bedrock
                  </label>
                  <select
                    value={config.mcVersionBedrock}
                    onChange={(e) => onChange({mcVersionBedrock: e.target.value})}
                    className="w-full px-3 py-2 text-[13px] bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] font-mono focus:outline-none focus:border-blue-600"
                  >
                    {BEDROCK_VERSIONS.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] text-[#526580] mb-1">@minecraft/server</label>
                  <select
                    value={config.scriptApiVersion}
                    onChange={(e) => onChange({scriptApiVersion: e.target.value})}
                    className="w-full px-3 py-2 text-[13px] bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] font-mono focus:outline-none focus:border-blue-600"
                  >
                    {SCRIPT_VERSIONS.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 text-[12.5px] text-[#1E293B] pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.enableFunctionTick}
                  onChange={(e) => onChange({enableFunctionTick: e.target.checked})}
                  className="accent-blue-600"
                />
                Tự chạy file .mcfunction mỗi tick (tick.json)
              </label>
            </section>
          )}

          {/* Metadata inputs */}
          <section className="space-y-3 pt-4 border-t border-[#E2E8F0]">
            <div>
              <label className="block text-[12px] text-[#526580] mb-1">Tên mod / addon</label>
              <input
                type="text"
                value={config.name}
                onChange={(e) => onChange({name: e.target.value})}
                placeholder="VD: Kiếm Lửa Addon"
                className="w-full px-3 py-2 text-[13px] bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-blue-600"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] text-[#526580] mb-1">Mod ID</label>
                <input
                  type="text"
                  value={config.modId}
                  onChange={(e) => onChange({modId: e.target.value})}
                  placeholder="my_mod"
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] font-mono focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-[12px] text-[#526580] mb-1">Phiên bản</label>
                <input
                  type="text"
                  value={config.version}
                  onChange={(e) => onChange({version: e.target.value})}
                  placeholder="1.0.0"
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] font-mono focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
            <div>
              <label className="block text-[12px] text-[#526580] mb-1">Tác giả</label>
              <input
                type="text"
                value={config.author}
                onChange={(e) => onChange({author: e.target.value})}
                placeholder="Tên của bạn"
                className="w-full px-3 py-2 text-[13px] bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-[12px] text-[#526580] mb-1">Mô tả ngắn</label>
              <textarea
                rows={2}
                value={config.description}
                onChange={(e) => onChange({description: e.target.value})}
                placeholder="Mô tả hiển thị trong Minecraft..."
                className="w-full px-3 py-2 text-[13px] bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-blue-600 resize-none"
              />
            </div>
          </section>

          {/* Icon builder */}
          <section className="space-y-3 pt-4 border-t border-[#E2E8F0]">
            <label className="text-[13px] font-semibold text-[#1E293B] block">
              Biểu tượng pack_icon.png
            </label>
            <div className="flex items-start gap-4">
              <div className="w-20 h-20 rounded-lg overflow-hidden border border-[#DCE4F0] bg-[#F8FAFC] shrink-0 shadow-sm">
                <img
                  src={previewUrl}
                  alt="Xem trước biểu tượng mod"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover [image-rendering:pixelated]"
                />
              </div>
              <div className="flex-1 space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  {ICON_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      title={c.name}
                      onClick={() => onChange({iconColor: c.hex, customIconDataUrl: null})}
                      className={`w-6 h-6 rounded-md transition-transform cursor-pointer ${
                        !config.customIconDataUrl && config.iconColor === c.hex
                          ? 'ring-2 ring-blue-600 ring-offset-2 ring-offset-white scale-105'
                          : 'opacity-85 hover:opacity-100'
                      }`}
                      style={{backgroundColor: c.hex}}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {MOTIF_OPTIONS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onChange({iconMotif: m.id, customIconDataUrl: null})}
                      className={`px-2.5 py-1 text-[12px] rounded-md border transition-colors cursor-pointer ${
                        !config.customIconDataUrl && config.iconMotif === m.id
                          ? 'border-blue-600 bg-blue-50 text-blue-700 font-medium'
                          : 'border-[#DCE4F0] bg-white text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-0.5">
                  <label className="inline-flex items-center gap-1.5 text-[12px] font-medium text-blue-700 hover:text-blue-800 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Tải ảnh PNG riêng
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleUploadIcon}
                      className="hidden"
                    />
                  </label>
                  {config.customIconDataUrl && (
                    <button
                      type="button"
                      onClick={() => onChange({customIconDataUrl: null})}
                      className="text-[12px] text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                    >
                      Dùng lại mẫu pixel
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="px-5 py-3.5 border-t border-[#DCE4F0] bg-[#F8FAFC] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-[13px] font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            Xong
          </button>
        </div>
      </aside>
    </div>
  );
}
