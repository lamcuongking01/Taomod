import {useState} from 'react';
import {Check, Copy} from 'lucide-react';
import {VirtualFile} from '../types/mod';
import {formatBytes} from '../lib/modBuilder';

interface CodePreviewProps {
  file: VirtualFile | null;
}

export function CodePreview({file}: CodePreviewProps) {
  const [copied, setCopied] = useState(false);

  if (!file) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-center text-[13px] text-[#64748B] bg-white">
        Chọn một tệp ở cây thư mục để xem nội dung đã được đóng gói.
      </div>
    );
  }

  const handleCopy = async () => {
    if (file.isBinary || typeof file.content !== 'string') return;
    try {
      await navigator.clipboard.writeText(file.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be restricted
    }
  };

  if (file.isBinary && file.dataUrl) {
    const isSmallTexture =
      file.path.includes('textures/items/') || file.path.includes('textures/blocks/');
    return (
      <div className="flex-1 flex flex-col min-h-0 bg-white">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-[#DCE4F0] bg-[#F8FAFC]">
          <span className="font-mono text-[12px] text-[#1E293B] truncate">{file.path}</span>
          <span className="text-[12px] text-[#64748B] font-mono tabular-nums whitespace-nowrap shrink-0">
            PNG · {formatBytes(file.sizeBytes)}
          </span>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 bg-[#F8FAFC]">
          <div className="p-5 bg-white border border-[#DCE4F0] rounded-xl shadow-sm">
            <img
              src={file.dataUrl}
              alt={file.path}
              referrerPolicy="no-referrer"
              className={`${
                isSmallTexture ? 'w-32 h-32' : 'w-44 h-44'
              } object-contain [image-rendering:pixelated]`}
            />
          </div>
          <p className="text-[12.5px] text-[#526580] text-center">
            {isSmallTexture
              ? 'Texture pixel 16×16 tự sinh — sẵn sàng trong Resource Pack.'
              : 'Ảnh đại diện pack_icon.png được nhúng trực tiếp vào mod.'}
          </p>
        </div>
      </div>
    );
  }

  const text = typeof file.content === 'string' ? file.content : '';
  const lines = text.split('\n');

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-white">
      <div className="flex items-center justify-between gap-3 px-4 py-2 border-b border-[#DCE4F0] bg-[#F8FAFC]">
        <span className="font-mono text-[12px] text-[#1E293B] truncate">{file.path}</span>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-[12px] text-[#64748B] font-mono tabular-nums whitespace-nowrap hidden sm:inline">
            {lines.length} dòng · {formatBytes(file.sizeBytes)}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium text-[#1E293B] hover:text-blue-700 bg-white hover:bg-blue-50 border border-[#DCE4F0] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Đã sao chép
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Sao chép
              </>
            )}
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto bg-white font-mono text-[12.5px] leading-6">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx} className="hover:bg-[#F4F7FB]">
                <td className="w-11 select-none text-right pr-3 pl-2 text-[#94A3B8] tabular-nums align-top">
                  {idx + 1}
                </td>
                <td className="pr-4 whitespace-pre text-[#1E293B] align-top">{line || ' '}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
