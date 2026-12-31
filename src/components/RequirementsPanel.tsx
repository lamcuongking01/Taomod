import {useState} from 'react';
import {Check, Copy} from 'lucide-react';
import {RequirementsReport, formatRequirementsText} from '../lib/requirementsAnalyzer';
import {RequirementCategory} from '../types/mod';

interface RequirementsPanelProps {
  modName: string;
  report: RequirementsReport;
  hasCode: boolean;
}

const CATEGORY_LABELS: Record<RequirementCategory, string> = {
  loader: 'Mod Loader',
  mod: 'Mod phụ thuộc',
  api: 'API / Module',
  runtime: 'Phiên bản game / Java',
  setting: 'Cài đặt thế giới',
};

export function RequirementsPanel({modName, report, hasCode}: RequirementsPanelProps) {
  const [copied, setCopied] = useState(false);

  if (!hasCode) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-center text-[13px] text-[#64748B] bg-white">
        Dán code hoặc nhờ Gemini tạo mod để xem danh sách mod phụ thuộc và lưu ý cài đặt cần có.
      </div>
    );
  }

  const requiredCount = report.requirements.filter((r) => r.required).length;
  const optionalCount = report.requirements.length - requiredCount;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatRequirementsText(modName, report));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be restricted
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto bg-white">
      <div className="px-5 py-3.5 border-b border-[#DCE4F0] bg-[#F8FAFC] flex items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <div className="text-[13.5px] font-semibold text-[#0F172A] truncate">
            Yêu cầu để mod hoạt động
          </div>
          <div className="text-[12px] text-[#526580] mt-0.5 tabular-nums">
            {requiredCount} bắt buộc
            {optionalCount > 0 ? ` · ${optionalCount} khuyến nghị` : ''}
          </div>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#1E293B] hover:text-blue-700 bg-white hover:bg-blue-50 border border-[#DCE4F0] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              Đã sao chép
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Sao chép lưu ý
            </>
          )}
        </button>
      </div>

      <div className="p-5 space-y-6">
        <section>
          <h3 className="text-[13px] font-semibold text-[#1E293B] mb-2.5">
            Mod và thành phần cần có
          </h3>
          {report.requirements.length === 0 ? (
            <p className="text-[13px] text-[#64748B]">
              Không phát hiện yêu cầu bổ sung nào.
            </p>
          ) : (
            <div className="border border-[#DCE4F0] rounded-lg bg-[#F8FAFC] divide-y divide-[#DCE4F0] overflow-hidden">
              {report.requirements.map((req, idx) => (
                <div key={`${req.name}-${idx}`} className="px-4 py-3 space-y-1 bg-white">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-[#0F172A]">
                      {req.name}
                      {req.version ? (
                        <span className="ml-2 font-mono font-normal text-[12px] text-[#526580] tabular-nums">
                          {req.version}
                        </span>
                      ) : null}
                    </span>
                    <span
                      className={`text-[11.5px] whitespace-nowrap shrink-0 ${
                        req.required ? 'text-blue-600 font-semibold' : 'text-[#64748B]'
                      }`}
                    >
                      {req.required ? 'Bắt buộc' : 'Khuyến nghị'} · {CATEGORY_LABELS[req.category]}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[#475569] leading-relaxed">
                    {req.reason}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {report.installNotes.length > 0 && (
          <section className="space-y-2.5 pt-1">
            <h3 className="text-[13px] font-semibold text-[#1E293B]">
              Lưu ý kích hoạt &amp; cài đặt
            </h3>
            <ul className="space-y-2 text-[13px] text-[#475569] leading-relaxed list-decimal pl-5">
              {report.installNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </section>
        )}

        <p className="text-[12px] text-[#64748B] pt-3 border-t border-[#E2E8F0]">
          Tệp <span className="font-mono text-[#1E293B]">LUU_Y_CAN_CO.txt</span> cũng được tự động đính kèm ngay bên trong gói mod khi tải về.
        </p>
      </div>
    </div>
  );
}
