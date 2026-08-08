import React, { useState } from 'react';
import { Evaluator } from '../utils/mathEvaluator';
import { ViewRange, StepSize } from '../types';
import { Table, Eye, EyeOff, Download, Copy, Check } from 'lucide-react';

interface ValueTableProps {
  evaluator: Evaluator | null;
  range: ViewRange;
  isDarkMode: boolean;
}

export const ValueTable: React.FC<ValueTableProps> = ({
  evaluator,
  range,
  isDarkMode,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [step, setStep] = useState<number>(1);
  const [copied, setCopied] = useState<boolean>(false);

  if (!evaluator) return null;

  // Generate table rows from xmin to xmax
  const generateRows = () => {
    const rows: { x: number; y: number | null; isValid: boolean }[] = [];
    const min = Math.ceil(range.xmin);
    const max = Math.floor(range.xmax);
    const stepVal = step > 0 ? step : 1;

    // Safety limit to avoid freeze on extremely tiny steps
    const maxCount = 500;
    let count = 0;

    for (let x = range.xmin; x <= range.xmax + 1e-7; x += stepVal) {
      if (count++ > maxCount) break;
      const cleanX = Number(x.toFixed(4));
      const y = evaluator.evaluate(cleanX);
      const isValid = y !== null;
      rows.push({
        x: cleanX,
        y: isValid ? Number(y.toFixed(4)) : null,
        isValid,
      });
    }

    return rows;
  };

  const rows = generateRows();

  const handleCopyCSV = () => {
    const header = 'x,f(x)\n';
    const csvContent = rows
      .map((r) => `${r.x},${r.isValid ? r.y : 'Không xác định'}`)
      .join('\n');
    navigator.clipboard.writeText(header + csvContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`rounded-2xl border shadow-sm transition-colors ${
        isDarkMode
          ? 'bg-slate-900/90 border-slate-800 text-slate-200'
          : 'bg-white border-slate-200 text-slate-800'
      }`}
    >
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Table className="w-4 h-4 text-indigo-500" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Bảng giá trị điểm (x | f(x))
          </h3>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            isOpen
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
              : isDarkMode
              ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
          }`}
        >
          {isOpen ? (
            <>
              <EyeOff className="w-3.5 h-3.5" />
              <span>Ẩn bảng giá trị</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5" />
              <span>Hiện bảng giá trị</span>
            </>
          )}
        </button>
      </div>

      {isOpen && (
        <div className="p-4 pt-0 border-t border-slate-200 dark:border-slate-800">
          {/* Step Size Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 my-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Bước x (Δx):
              </span>
              <div className="flex items-center gap-1">
                {[0.1, 0.5, 1, 2, 5].map((s) => (
                  <button
                    key={s}
                    onClick={() => setStep(s)}
                    className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg border transition-all ${
                      step === s
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : isDarkMode
                        ? 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-600'
                        : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleCopyCSV}
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg border transition-all ${
                copied
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : isDarkMode
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Đã chép bảng</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Sao chép CSV</span>
                </>
              )}
            </button>
          </div>

          {/* Table view */}
          <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 shadow-inner">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800 text-xs font-mono font-bold text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-2.5 px-4">x</th>
                  <th className="py-2.5 px-4">f(x)</th>
                  <th className="py-2.5 px-4 text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-mono">
                {rows.map((r, idx) => (
                  <tr
                    key={idx}
                    className={`transition-colors ${
                      isDarkMode
                        ? 'hover:bg-slate-800/60'
                        : 'hover:bg-indigo-50/50'
                    }`}
                  >
                    <td className="py-2 px-4 font-bold text-indigo-600 dark:text-indigo-400">
                      {r.x}
                    </td>
                    <td className="py-2 px-4 font-bold">
                      {r.isValid ? (
                        <span className="text-slate-900 dark:text-slate-100">
                          {r.y}
                        </span>
                      ) : (
                        <span className="text-rose-500 dark:text-rose-400 italic">
                          Không xác định
                        </span>
                      )}
                    </td>
                    <td className="py-2 px-4 text-right">
                      {r.isValid ? (
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-sans font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                          Hợp lệ
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-sans font-semibold bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300">
                          Ngoài BXĐ
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
