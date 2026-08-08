import React from 'react';
import { Calculator, Delete, CornerDownLeft } from 'lucide-react';

interface MathKeypadProps {
  onInsert: (symbol: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onPlot: () => void;
  isDarkMode: boolean;
}

export const MathKeypad: React.FC<MathKeypadProps> = ({
  onInsert,
  onBackspace,
  onClear,
  onPlot,
  isDarkMode,
}) => {
  const symbolGroups = [
    {
      title: 'Cơ bản',
      symbols: [
        { label: 'x', value: 'x' },
        { label: '+', value: '+' },
        { label: '−', value: '-' },
        { label: '×', value: '*' },
        { label: '÷', value: '/' },
        { label: '(', value: '(' },
        { label: ')', value: ')' },
      ],
    },
    {
      title: 'Lũy thừa & Căn',
      symbols: [
        { label: 'x²', value: '^2' },
        { label: 'x³', value: '^3' },
        { label: 'xⁿ', value: '^' },
        { label: '√x', value: 'sqrt(' },
        { label: '|x|', value: 'abs(' },
        { label: '1/x', value: '1/' },
      ],
    },
    {
      title: 'Hàm số',
      symbols: [
        { label: 'sin', value: 'sin(' },
        { label: 'cos', value: 'cos(' },
        { label: 'tan', value: 'tan(' },
        { label: 'ln', value: 'log(' },
        { label: 'log₁₀', value: 'log10(' },
        { label: 'eⁿ', value: 'exp(' },
        { label: 'π', value: 'pi' },
        { label: 'e', value: 'e' },
      ],
    },
  ];

  return (
    <div
      className={`p-3.5 rounded-xl border transition-all ${
        isDarkMode
          ? 'bg-slate-900/80 border-slate-800'
          : 'bg-slate-50/90 border-slate-200/80'
      }`}
    >
      <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-slate-200/60 dark:border-slate-800">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          <Calculator className="w-3.5 h-3.5" />
          <span>Bộ gõ ký hiệu toán học</span>
        </div>
        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
          Bấm nút để chèn vào ô nhập
        </span>
      </div>

      <div className="space-y-2">
        {symbolGroups.map((group, gIdx) => (
          <div key={gIdx} className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 w-24 shrink-0 uppercase tracking-tight">
              {group.title}:
            </span>
            <div className="flex flex-wrap items-center gap-1 flex-1">
              {group.symbols.map((sym, sIdx) => (
                <button
                  key={sIdx}
                  type="button"
                  onClick={() => onInsert(sym.value)}
                  className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg border transition-all cursor-pointer hover:scale-105 active:scale-95 ${
                    isDarkMode
                      ? 'bg-slate-800 hover:bg-slate-700 text-indigo-300 border-slate-700 hover:border-indigo-500'
                      : 'bg-white hover:bg-indigo-50 text-indigo-900 border-slate-200 hover:border-indigo-300 shadow-2xs'
                  }`}
                  title={`Chèn ${sym.label}`}
                >
                  {sym.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={onBackspace}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
            isDarkMode
              ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
          }`}
          title="Xóa ký tự vừa nhập"
        >
          <Delete className="w-3.5 h-3.5" />
          <span>Xóa 1 ký tự</span>
        </button>

        <button
          type="button"
          onClick={onClear}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
            isDarkMode
              ? 'bg-slate-800 hover:bg-rose-950/60 text-rose-300 border-slate-700 hover:border-rose-800'
              : 'bg-white hover:bg-rose-50 text-rose-700 border-slate-200 hover:border-rose-200'
          }`}
          title="Xóa toàn bộ ô nhập"
        >
          <span>Xóa hết</span>
        </button>

        <button
          type="button"
          onClick={onPlot}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all cursor-pointer shadow-2xs ml-auto"
        >
          <CornerDownLeft className="w-3.5 h-3.5" />
          <span>Vẽ ngay</span>
        </button>
      </div>
    </div>
  );
};
