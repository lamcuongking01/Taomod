import {useState} from 'react';
import {Download, X} from 'lucide-react';
import JSZip from 'jszip';
import {triggerDownload} from '../lib/modBuilder';

interface GuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function GuideModal({open, onClose}: GuideModalProps) {
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  if (!open) return null;

  const handleDownloadStaticWeb = async () => {
    setDownloading(true);
    setDownloadError(null);
    try {
      const [htmlRes, cssRes, jsRes] = await Promise.all([
        fetch('/web/index.html'),
        fetch('/web/style.css'),
        fetch('/web/script.js'),
      ]);
      if (!htmlRes.ok || !cssRes.ok || !jsRes.ok) {
        throw new Error('fetch failed');
      }
      const [html, css, js] = await Promise.all([
        htmlRes.text(),
        cssRes.text(),
        jsRes.text(),
      ]);
      const zip = new JSZip();
      zip.file('index.html', html);
      zip.file('style.css', css);
      zip.file('script.js', js);
      const blob = await zip.generateAsync({type: 'blob', compression: 'DEFLATE'});
      triggerDownload(blob, 'blockforge-web-files.zip');
    } catch {
      setDownloadError('Không tải được bộ 3 tệp lúc này. Vui lòng thử lại.');
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadSingleFile = async (fileName: 'index.html' | 'style.css' | 'script.js') => {
    setDownloadError(null);
    try {
      const res = await fetch(`/web/${fileName}`);
      if (!res.ok) throw new Error('fetch failed');
      const blob = await res.blob();
      triggerDownload(blob, fileName);
    } catch {
      setDownloadError(`Không tải được tệp ${fileName}. Vui lòng thử lại.`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-[2px]">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-2xl max-h-[85vh] bg-white border border-[#DCE4F0] rounded-xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#DCE4F0] bg-[#F8FAFC]">
          <h2 className="text-[16px] font-semibold text-[#0F172A]">
            Hướng dẫn dán code &amp; cài đặt mod
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hướng dẫn"
            className="p-2 text-[#64748B] hover:text-[#0F172A] rounded-md hover:bg-[#E8EEF7] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6 text-[13.5px] text-[#334155] leading-relaxed">
          <section className="space-y-2">
            <h3 className="text-[14.5px] font-semibold text-[#0F172A]">
              1. Dán nhiều file cùng lúc
            </h3>
            <p className="text-[#475569]">
              Bạn có thể dán code đơn lẻ hoặc gộp nhiều tệp bằng dòng đánh dấu{' '}
              <code className="font-mono text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded text-[12px]">
                // file: đường_dẫn
              </code>{' '}
              ở đầu mỗi đoạn code:
            </p>
            <pre className="p-3.5 bg-[#F4F7FB] border border-[#DCE4F0] rounded-lg font-mono text-[12px] text-[#1E293B] overflow-x-auto">
{`// file: BP/items/kiem_set.json
{ "format_version": "1.21.10", "minecraft:item": { ... } }

// file: BP/scripts/main.js
import { world } from "@minecraft/server";`}
            </pre>
          </section>

          <section className="space-y-2 pt-4 border-t border-[#E2E8F0]">
            <h3 className="text-[14.5px] font-semibold text-[#0F172A]">
              2. Cài file .mcpack và .mcaddon vào Minecraft PE / Bedrock
            </h3>
            <ul className="space-y-1.5 text-[#475569] list-disc pl-5">
              <li>
                <strong className="text-[#0F172A]">Android:</strong> Mở file đã tải bằng trình quản lý tệp (ZArchiver / Files) và chọn mở bằng Minecraft.
              </li>
              <li>
                <strong className="text-[#0F172A]">iOS / iPadOS:</strong> Mở ứng dụng Tệp, chạm vào file <code className="font-mono text-[12px]">.mcpack</code> hoặc <code className="font-mono text-[12px]">.mcaddon</code> để chia sẻ sang Minecraft.
              </li>
              <li>
                <strong className="text-[#0F172A]">Windows 10/11:</strong> Nhấp đúp chuột trực tiếp vào file để Minecraft Bedrock tự nhập.
              </li>
              <li>
                Nếu mod dùng Script API (<code className="font-mono text-[12px]">@minecraft/server</code>), bật mục <strong className="text-[#0F172A]">Beta APIs</strong> trong phần Experiments của thế giới.
              </li>
            </ul>
          </section>

          <section className="space-y-2 pt-4 border-t border-[#E2E8F0]">
            <h3 className="text-[14.5px] font-semibold text-[#0F172A]">
              3. Xuất file .jar cho Minecraft Java Edition
            </h3>
            <p className="text-[#475569]">
              Gói <code className="font-mono text-[12px]">.jar</code> tải trực tiếp chứa đầy đủ{' '}
              <code className="font-mono text-[12px]">META-INF/MANIFEST.MF</code>,{' '}
              <code className="font-mono text-[12px]">fabric.mod.json</code> /{' '}
              <code className="font-mono text-[12px]">mods.toml</code>, icon, tệp ngôn ngữ và mã nguồn Java.
            </p>
            <p className="text-[#475569]">
              Vì trình duyệt không chạy JDK biên dịch bytecode <code className="font-mono text-[12px]">.class</code>, hãy bấm{' '}
              <strong className="text-[#0F172A]">Tải Gradle (.zip)</strong> kèm theo để đẩy lên GitHub Actions hoặc chạy{' '}
              <code className="font-mono text-[12px]">gradle build</code> trên máy tạo ra bản <code className="font-mono text-[12px]">.jar</code> chạy trực tiếp trong game.
            </p>
          </section>

          <section className="space-y-3 pt-4 border-t border-[#E2E8F0]">
            <h3 className="text-[14.5px] font-semibold text-[#0F172A]">
              4. Bộ 3 file Web tĩnh (index.html, style.css, script.js)
            </h3>
            <p className="text-[#475569]">
              Cả 3 file đã có sẵn trong thư mục{' '}
              <code className="font-mono text-[12px] text-[#0F172A] bg-[#F1F5FA] px-1.5 py-0.5 rounded">
                public/web/
              </code>
              : <code className="font-mono text-[12px] text-[#0F172A]">index.html</code>,{' '}
              <code className="font-mono text-[12px] text-[#0F172A]">style.css</code> và{' '}
              <code className="font-mono text-[12px] text-[#0F172A]">script.js</code>.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleDownloadStaticWeb()}
                disabled={downloading}
                className="inline-flex items-center gap-2 px-4 min-h-[38px] text-[12.5px] font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                <Download className="w-3.5 h-3.5" />
                {downloading ? 'Đang nén...' : 'Tải trọn bộ (.zip)'}
              </button>
              {(['index.html', 'style.css', 'script.js'] as const).map((file) => (
                <button
                  key={file}
                  type="button"
                  onClick={() => void handleDownloadSingleFile(file)}
                  className="inline-flex items-center gap-1.5 px-3 min-h-[38px] text-[12px] font-mono font-medium text-[#1E293B] bg-[#F8FAFC] hover:bg-blue-50 hover:text-blue-700 border border-[#CBD5E1] hover:border-blue-300 rounded-lg transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  {file}
                </button>
              ))}
              <a
                href="/web/index.html"
                className="px-2 py-1.5 text-[12.5px] font-medium text-blue-700 hover:underline whitespace-nowrap"
              >
                Mở /web/index.html
              </a>
            </div>
            {downloadError && (
              <p className="text-[12.5px] text-red-600">{downloadError}</p>
            )}
          </section>
        </div>

        <div className="px-5 py-3.5 border-t border-[#DCE4F0] bg-[#F8FAFC] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-[13px] font-medium bg-white hover:bg-blue-50 text-[#0F172A] border border-[#DCE4F0] rounded-lg transition-colors cursor-pointer"
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
}
