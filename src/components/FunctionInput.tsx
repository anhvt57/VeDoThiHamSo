import React, { useState, useEffect, useRef } from 'react';
import { Play, Eraser, AlertCircle, Sparkles, Calculator, ChevronDown, ChevronUp } from 'lucide-react';
import { MathKeypad } from './MathKeypad';

interface FunctionInputProps {
  currentInput: string;
  onPlot: (expr: string) => void;
  onClear: () => void;
  errorMessage: string | null;
  isDarkMode: boolean;
}

export const FunctionInput: React.FC<FunctionInputProps> = ({
  currentInput,
  onPlot,
  onClear,
  errorMessage,
  isDarkMode,
}) => {
  const [inputVal, setInputVal] = useState<string>(currentInput);
  const [showKeypad, setShowKeypad] = useState<boolean>(true);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setInputVal(currentInput);
  }, [currentInput]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onPlot(inputVal);
  };

  const handleClear = () => {
    setInputVal('');
    onClear();
    if (inputRef.current) inputRef.current.focus();
  };

  const handleInsertSymbol = (symbol: string) => {
    const input = inputRef.current;
    if (!input) {
      setInputVal((prev) => prev + symbol);
      return;
    }

    const start = input.selectionStart ?? inputVal.length;
    const end = input.selectionEnd ?? inputVal.length;

    const newVal = inputVal.substring(0, start) + symbol + inputVal.substring(end);
    setInputVal(newVal);

    // Set cursor position after inserted symbol
    setTimeout(() => {
      input.focus();
      const newPos = start + symbol.length;
      input.setSelectionRange(newPos, newPos);
    }, 0);
  };

  const handleBackspace = () => {
    const input = inputRef.current;
    if (!input) {
      setInputVal((prev) => prev.slice(0, -1));
      return;
    }

    const start = input.selectionStart ?? inputVal.length;
    const end = input.selectionEnd ?? inputVal.length;

    if (start === end) {
      if (start === 0) return;
      const newVal = inputVal.substring(0, start - 1) + inputVal.substring(start);
      setInputVal(newVal);
      setTimeout(() => {
        input.focus();
        input.setSelectionRange(start - 1, start - 1);
      }, 0);
    } else {
      const newVal = inputVal.substring(0, start) + inputVal.substring(end);
      setInputVal(newVal);
      setTimeout(() => {
        input.focus();
        input.setSelectionRange(start, start);
      }, 0);
    }
  };

  return (
    <div
      className={`p-4 rounded-2xl border shadow-sm transition-colors ${
        isDarkMode
          ? 'bg-slate-900/90 border-slate-800'
          : 'bg-white border-slate-200'
      }`}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span>Nhập hàm số cần mô phỏng</span>
          </label>

          <button
            type="button"
            onClick={() => setShowKeypad(!showKeypad)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition-colors cursor-pointer"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>{showKeypad ? 'Ẩn bàn phím toán' : 'Hiện bàn phím toán'}</span>
            {showKeypad ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
          <div className="relative flex-1 flex items-center">
            <div className="absolute left-3.5 flex items-center pointer-events-none text-indigo-600 dark:text-indigo-400 font-extrabold text-lg select-none">
              y =
            </div>
            <input
              ref={inputRef}
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="x^2 - 4*x + 3 hoặc sin(x)..."
              className={`w-full pl-12 pr-4 py-3 text-base sm:text-lg font-mono rounded-xl border focus:outline-none focus:ring-2 transition-all ${
                errorMessage
                  ? 'border-rose-400 focus:ring-rose-400/30 bg-rose-50/20 dark:bg-rose-950/20'
                  : isDarkMode
                  ? 'bg-slate-800 border-slate-700 text-white focus:ring-indigo-500/50 focus:border-indigo-500'
                  : 'bg-slate-50 border-slate-300 text-slate-900 focus:ring-indigo-500/40 focus:border-indigo-500'
              }`}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Vẽ đồ thị</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                isDarkMode
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
              }`}
              title="Xóa ô nhập"
            >
              <Eraser className="w-4 h-4" />
              <span>Xóa</span>
            </button>
          </div>
        </div>

        {/* Math Symbol Keypad */}
        {showKeypad && (
          <div className="mt-1">
            <MathKeypad
              onInsert={handleInsertSymbol}
              onBackspace={handleBackspace}
              onClear={handleClear}
              onPlot={() => onPlot(inputVal)}
              isDarkMode={isDarkMode}
            />
          </div>
        )}

        {/* Error notification & Syntax Guidance */}
        {errorMessage && (
          <div className="mt-1 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-sm flex flex-col gap-2">
            <div className="flex items-start gap-2.5 font-medium">
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Biểu thức chưa hợp lệ. Hãy kiểm tra lại hàm số.</p>
                <p className="text-xs text-rose-600 dark:text-rose-300 mt-0.5">{errorMessage}</p>
              </div>
            </div>

            <div className="mt-1 pt-2 border-t border-rose-200/60 dark:border-rose-900/60 text-xs text-rose-700 dark:text-rose-300">
              <p className="font-semibold flex items-center gap-1 mb-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Gợi ý cú pháp đúng:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 font-mono text-[11px] mt-1">
                <span className="bg-white/80 dark:bg-rose-900/40 px-2 py-1 rounded border border-rose-200 dark:border-rose-800">
                  2*x + 1 hoặc 2x
                </span>
                <span className="bg-white/80 dark:bg-rose-900/40 px-2 py-1 rounded border border-rose-200 dark:border-rose-800">
                  x^2 - 3*x + 2
                </span>
                <span className="bg-white/80 dark:bg-rose-900/40 px-2 py-1 rounded border border-rose-200 dark:border-rose-800">
                  sqrt(x) hoặc √x
                </span>
                <span className="bg-white/80 dark:bg-rose-900/40 px-2 py-1 rounded border border-rose-200 dark:border-rose-800">
                  sin(x), cos(x), tan(x)
                </span>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
