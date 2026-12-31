import {Component, ErrorInfo, ReactNode} from 'react';
import {AlertTriangle, RotateCcw} from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {hasError: false, message: ''};
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Đã xảy ra lỗi không mong muốn khi hiển thị giao diện.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Keep minimal diagnostic log for browser console debugging
    console.error('BlockForge UI error:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetStorage = () => {
    try {
      localStorage.removeItem('blockforge_build_history_v1');
    } catch {
      // ignore storage errors
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F4F7FB] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9]">
          <div className="w-full max-w-md p-6 bg-white dark:bg-[#111A2E] border border-[#DCE4F0] dark:border-[#23314D] rounded-xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/60 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h1 className="text-[16px] font-semibold">Không thể tải giao diện BlockForge</h1>
                <p className="text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
                  Thay vì màn hình trắng, bạn có thể thử tải lại ngay bên dưới.
                </p>
              </div>
            </div>
            <p className="p-3 bg-[#F8FAFC] dark:bg-[#0E1626] border border-[#DCE4F0] dark:border-[#23314D] rounded-lg font-mono text-[12px] text-red-700 dark:text-red-300 break-words">
              {this.state.message}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 min-h-[40px] text-[13px] font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Tải lại trang
              </button>
              <button
                type="button"
                onClick={this.handleResetStorage}
                className="px-4 min-h-[40px] text-[13px] font-medium bg-white dark:bg-[#1A2640] text-[#334155] dark:text-[#E2E8F0] border border-[#CBD5E1] dark:border-[#33476B] rounded-lg hover:bg-blue-50 dark:hover:bg-[#23314D] cursor-pointer"
              >
                Xóa cache &amp; thử lại
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
