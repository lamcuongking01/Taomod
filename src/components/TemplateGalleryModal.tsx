import {useState} from 'react';
import {X} from 'lucide-react';
import {MOD_TEMPLATES} from '../lib/templates';
import {ModTemplate, OutputFormat} from '../types/mod';

interface TemplateGalleryModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (template: ModTemplate) => void;
}

export function TemplateGalleryModal({open, onClose, onSelect}: TemplateGalleryModalProps) {
  const [filter, setFilter] = useState<'all' | OutputFormat>('all');

  if (!open) return null;

  const filtered =
    filter === 'all' ? MOD_TEMPLATES : MOD_TEMPLATES.filter((t) => t.format === filter);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-[2px]">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-3xl max-h-[85vh] bg-white border border-[#DCE4F0] rounded-xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#DCE4F0] bg-[#F8FAFC]">
          <div>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">Mẫu code mod có sẵn</h2>
            <p className="text-[13px] text-[#526580] mt-0.5">
              Chọn một mẫu để dán nhanh vào trình soạn thảo và tự động đóng gói.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thư viện mẫu"
            className="p-2 text-[#64748B] hover:text-[#0F172A] rounded-md hover:bg-[#E8EEF7] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 px-5 py-3 border-b border-[#DCE4F0] bg-white overflow-x-auto">
          {(
            [
              {id: 'all', label: 'Tất cả'},
              {id: 'mcaddon', label: '.mcaddon (PE)'},
              {id: 'mcpack', label: '.mcpack (PE)'},
              {id: 'jar', label: '.jar (Java)'},
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-[12.5px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5FA]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#F4F7FB]">
          {filtered.map((tpl) => {
            const metaText =
              tpl.format === 'jar'
                ? `Java ${tpl.javaLoader?.toUpperCase()} · ${tpl.mcVersion} · .jar`
                : `Bedrock ${tpl.mcVersion} · .${tpl.format}`;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  onSelect(tpl);
                  onClose();
                }}
                className="text-left p-4 rounded-lg border border-[#DCE4F0] bg-white hover:border-blue-500 hover:shadow-sm transition-all flex flex-col gap-1.5 cursor-pointer"
              >
                <div className="text-[12px] text-blue-600 font-mono tabular-nums font-medium">
                  {metaText}
                </div>
                <div className="text-[14.5px] font-semibold text-[#0F172A]">
                  {tpl.title}
                </div>
                <div className="text-[13px] text-[#475569] leading-relaxed">
                  {tpl.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
