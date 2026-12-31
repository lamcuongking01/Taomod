import {Trash2, X} from 'lucide-react';
import {BuildHistoryEntry} from '../types/mod';
import {formatBytes} from '../lib/modBuilder';

interface HistoryPanelProps {
  open: boolean;
  items: BuildHistoryEntry[];
  onClose: () => void;
  onRestore: (entry: BuildHistoryEntry) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

function formatTime(ts: number): string {
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ts));
}

export function HistoryPanel({
  open,
  items,
  onClose,
  onRestore,
  onDelete,
  onClearAll,
}: HistoryPanelProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[2px]">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 w-full max-w-md bg-white border-l border-[#DCE4F0] h-full flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#DCE4F0] bg-[#F8FAFC]">
          <div>
            <h2 className="text-[16px] font-semibold text-[#0F172A]">Lịch sử build</h2>
            <p className="text-[12px] text-[#526580] mt-0.5 tabular-nums">
              {items.length} bản lưu trên trình duyệt
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng lịch sử"
            className="p-2 text-[#64748B] hover:text-[#0F172A] rounded-md hover:bg-[#E8EEF7] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8F0]">
          {items.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-[#64748B]">
              Chưa có bản build nào được lưu. Khi bạn tải xuống mod, bản sao sẽ tự động lưu tại đây.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="px-5 py-3.5 hover:bg-[#F4F7FB] transition-colors flex items-start justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    onRestore(item);
                    onClose();
                  }}
                  className="text-left min-w-0 flex-1 cursor-pointer"
                >
                  <div className="text-[14px] font-semibold text-[#0F172A] truncate">
                    {item.name}
                  </div>
                  <div className="text-[12px] text-[#526580] font-mono tabular-nums mt-0.5 truncate">
                    .{item.format} · {item.fileCount} tệp · {formatBytes(item.totalBytes)} ·{' '}
                    {formatTime(item.savedAt)}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label="Xóa bản lưu"
                  className="p-2 text-[#94A3B8] hover:text-red-600 rounded-md transition-colors shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="px-5 py-3.5 border-t border-[#DCE4F0] bg-[#F8FAFC] flex justify-end">
            <button
              type="button"
              onClick={onClearAll}
              className="text-[12.5px] font-medium text-[#526580] hover:text-red-600 transition-colors cursor-pointer"
            >
              Xóa toàn bộ lịch sử
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
