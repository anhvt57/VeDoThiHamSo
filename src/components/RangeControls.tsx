import React, { useState, useEffect } from 'react';
import { ViewRange } from '../types';
import { RotateCcw, Check, SlidersHorizontal } from 'lucide-react';

interface RangeControlsProps {
  range: ViewRange;
  onApplyRange: (newRange: ViewRange) => void;
  onResetView: () => void;
  isDarkMode: boolean;
}

export const RangeControls: React.FC<RangeControlsProps> = ({
  range,
  onApplyRange,
  onResetView,
  isDarkMode,
}) => {
  const [localRange, setLocalRange] = useState<ViewRange>(range);

  useEffect(() => {
    setLocalRange(range);
  }, [range]);

  const handleChange = (field: keyof ViewRange, value: string) => {
    const val = parseFloat(value);
    setLocalRange((prev) => ({
      ...prev,
      [field]: isNaN(val) ? prev[field] : val,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (localRange.xmin >= localRange.xmax || localRange.ymin >= localRange.ymax) {
      alert('Giá trị min phải nhỏ hơn max!');
      return;
    }
    onApplyRange(localRange);
  };

  return (
    <div
      className={`p-4 rounded-2xl border shadow-sm transition-colors ${
        isDarkMode
          ? 'bg-slate-900/90 border-slate-800 text-slate-200'
          : 'bg-white border-slate-200 text-slate-800'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-indigo-500" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Phạm vi hiển thị (Góc nhìn Oxy)
          </h3>
        </div>

        <button
          type="button"
          onClick={onResetView}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
            isDarkMode
              ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
          }`}
          title="Khôi phục góc nhìn mặc định (-10 đến 10)"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset view</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div>
            <label className="text-[11px] font-mono text-slate-500 dark:text-slate-400 block mb-1">
              xmin
            </label>
            <input
              type="number"
              step="any"
              value={localRange.xmin}
              onChange={(e) => handleChange('xmin', e.target.value)}
              className={`w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border text-center font-bold ${
                isDarkMode
                  ? 'bg-slate-800 border-slate-700 text-white'
                  : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            />
          </div>

          <div>
            <label className="text-[11px] font-mono text-slate-500 dark:text-slate-400 block mb-1">
              xmax
            </label>
            <input
              type="number"
              step="any"
              value={localRange.xmax}
              onChange={(e) => handleChange('xmax', e.target.value)}
              className={`w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border text-center font-bold ${
                isDarkMode
                  ? 'bg-slate-800 border-slate-700 text-white'
                  : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            />
          </div>

          <div>
            <label className="text-[11px] font-mono text-slate-500 dark:text-slate-400 block mb-1">
              ymin
            </label>
            <input
              type="number"
              step="any"
              value={localRange.ymin}
              onChange={(e) => handleChange('ymin', e.target.value)}
              className={`w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border text-center font-bold ${
                isDarkMode
                  ? 'bg-slate-800 border-slate-700 text-white'
                  : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            />
          </div>

          <div>
            <label className="text-[11px] font-mono text-slate-500 dark:text-slate-400 block mb-1">
              ymax
            </label>
            <input
              type="number"
              step="any"
              value={localRange.ymax}
              onChange={(e) => handleChange('ymax', e.target.value)}
              className={`w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border text-center font-bold ${
                isDarkMode
                  ? 'bg-slate-800 border-slate-700 text-white'
                  : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all cursor-pointer shadow-xs"
        >
          <Check className="w-4 h-4" />
          <span>Áp dụng phạm vi</span>
        </button>
      </form>
    </div>
  );
};
