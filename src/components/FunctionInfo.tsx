import React from 'react';
import { FunctionAnalysis, HoverPoint } from '../types';
import { Info, CheckCircle2, Crosshair, Sparkles, Navigation } from 'lucide-react';

interface FunctionInfoProps {
  analysis: FunctionAnalysis | null;
  hoverPoint: HoverPoint | null;
  isDarkMode: boolean;
}

export const FunctionInfo: React.FC<FunctionInfoProps> = ({
  analysis,
  hoverPoint,
  isDarkMode,
}) => {
  if (!analysis || !analysis.isValid) {
    return null;
  }

  return (
    <div
      className={`p-4 rounded-2xl border shadow-sm transition-colors ${
        isDarkMode
          ? 'bg-slate-900/90 border-slate-800 text-slate-200'
          : 'bg-white border-slate-200 text-slate-800'
      }`}
    >
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-200 dark:border-slate-800">
        <Info className="w-4 h-4 text-indigo-500" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          Phân tích toán học hàm số
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
        {/* Formatted Function Name */}
        <div className="p-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60">
          <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 block uppercase">
            Hàm số đang vẽ
          </span>
          <span className="text-lg font-bold font-mono text-indigo-900 dark:text-indigo-200 mt-0.5 block">
            {analysis.formattedExpr}
          </span>
        </div>

        {/* Domain of Definition */}
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block uppercase">
            Miền xác định (D)
          </span>
          <span className="text-sm font-semibold font-mono text-slate-900 dark:text-white mt-0.5 block">
            {analysis.domainText}
          </span>
        </div>

        {/* Hover Point Inspection */}
        <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase flex items-center gap-1">
              <Crosshair className="w-3.5 h-3.5" />
              Điểm rê chuột
            </span>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-500">Oxy</span>
          </div>
          {hoverPoint && hoverPoint.isValid ? (
            <div className="flex items-center gap-3 mt-1 font-mono text-xs font-bold text-emerald-900 dark:text-emerald-200">
              <span className="bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded">
                x = {hoverPoint.x.toFixed(2)}
              </span>
              <span className="bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded">
                y = {hoverPoint.y.toFixed(2)}
              </span>
            </div>
          ) : (
            <span className="text-xs text-slate-400 dark:text-slate-500 italic mt-1 block">
              Rê chuột lên đồ thị để xem (x, y)
            </span>
          )}
        </div>

        {/* Key Points (Roots & Y-Intercept) */}
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block uppercase">
            Điểm đặc biệt trong vùng nhìn
          </span>
          <div className="mt-1 text-xs space-y-1">
            <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
              <span>Giao trục Tung (y-intercept):</span>
              <span className="font-mono font-bold">
                {analysis.yIntercept !== null ? `(0, ${analysis.yIntercept})` : 'Không có'}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
              <span>Giao trục Hoành (Nghiệm):</span>
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                {analysis.rootsInView.length > 0
                  ? analysis.rootsInView.map((r) => `x=${r}`).join(', ')
                  : 'Không thấy trong vùng'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
