import React from 'react';
import { SAMPLE_FUNCTIONS } from '../data/sampleFunctions';
import { SampleFunction } from '../types';
import { Bookmark, FunctionSquare } from 'lucide-react';

interface SampleFunctionsProps {
  onSelectPreset: (fn: SampleFunction) => void;
  activeExpr: string;
  isDarkMode: boolean;
}

export const SampleFunctions: React.FC<SampleFunctionsProps> = ({
  onSelectPreset,
  activeExpr,
  isDarkMode,
}) => {
  return (
    <div
      className={`p-4 rounded-2xl border shadow-sm transition-colors ${
        isDarkMode
          ? 'bg-slate-900/90 border-slate-800'
          : 'bg-white border-slate-200'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <FunctionSquare className="w-4 h-4 text-indigo-500" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Hàm số mẫu (Bấm để vẽ ngay)
          </h3>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {SAMPLE_FUNCTIONS.map((preset) => {
          const isActive = activeExpr === preset.expr;
          return (
            <button
              key={preset.id}
              onClick={() => onSelectPreset(preset)}
              title={`${preset.label}: ${preset.description}`}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-mono font-semibold transition-all border cursor-pointer flex items-center gap-1.5 ${
                isActive
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20 scale-102'
                  : isDarkMode
                  ? 'bg-slate-800/80 hover:bg-slate-750 text-indigo-300 border-slate-700 hover:border-indigo-500/50'
                  : 'bg-slate-50 hover:bg-indigo-50 text-indigo-900 border-slate-200 hover:border-indigo-300'
              }`}
            >
              <span>{preset.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
