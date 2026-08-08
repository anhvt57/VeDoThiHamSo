import React from 'react';
import { X, HelpCircle, Check, Sparkles } from 'lucide-react';

interface SyntaxHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
}

export const SyntaxHelpModal: React.FC<SyntaxHelpModalProps> = ({
  isOpen,
  onClose,
  isDarkMode,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div
        className={`w-full max-w-lg rounded-2xl border shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto ${
          isDarkMode
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-4">
          <div className="p-2 rounded-xl bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold">Hướng dẫn cú pháp nhập hàm số</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Quy tắc viết hàm số toán học dành cho học sinh THPT
            </p>
          </div>
        </div>

        <div className="space-y-4 text-xs">
          <div className="p-3 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50">
            <p className="font-bold text-indigo-900 dark:text-indigo-300 mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              Tự động nhận diện cú pháp rút gọn
            </p>
            <p className="text-indigo-700 dark:text-indigo-300">
              Bạn có thể viết <code className="font-mono bg-white dark:bg-slate-800 px-1 py-0.5 rounded border">2x</code> thay cho <code className="font-mono bg-white dark:bg-slate-800 px-1 py-0.5 rounded border">2*x</code>, hoặc <code className="font-mono bg-white dark:bg-slate-800 px-1 py-0.5 rounded border">x²</code> hay <code className="font-mono bg-white dark:bg-slate-800 px-1 py-0.5 rounded border">√x</code>. Hệ thống sẽ tự động phân tích đúng toán học!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono">
            <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
              <span className="font-bold text-indigo-600 dark:text-indigo-400 block font-sans">
                Đa thức & Lũy thừa
              </span>
              <p className="text-slate-600 dark:text-slate-300 mt-1">
                x^2, x^3, 2*x + 1
              </p>
            </div>

            <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
              <span className="font-bold text-indigo-600 dark:text-indigo-400 block font-sans">
                Căn thức & Tuyệt đối
              </span>
              <p className="text-slate-600 dark:text-slate-300 mt-1">
                sqrt(x), √x, abs(x), |x|
              </p>
            </div>

            <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
              <span className="font-bold text-indigo-600 dark:text-indigo-400 block font-sans">
                Lượng giác
              </span>
              <p className="text-slate-600 dark:text-slate-300 mt-1">
                sin(x), cos(x), tan(x)
              </p>
            </div>

            <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
              <span className="font-bold text-indigo-600 dark:text-indigo-400 block font-sans">
                Mũ & Logarit
              </span>
              <p className="text-slate-600 dark:text-slate-300 mt-1">
                exp(x), e^x, log(x), ln(x)
              </p>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors cursor-pointer"
            >
              Đã hiểu, đóng hướng dẫn
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
