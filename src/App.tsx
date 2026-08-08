import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ViewRange, HoverPoint, SampleFunction } from './types';
import {
  createEvaluator,
  analyzeFunction,
  Evaluator,
} from './utils/mathEvaluator';
import { Header } from './components/Header';
import { FunctionInput } from './components/FunctionInput';
import { SampleFunctions } from './components/SampleFunctions';
import { GraphCanvas } from './components/GraphCanvas';
import { RangeControls } from './components/RangeControls';
import { FunctionInfo } from './components/FunctionInfo';
import { ValueTable } from './components/ValueTable';
import { SyntaxHelpModal } from './components/SyntaxHelpModal';

export default function App() {
  const [rawInput, setRawInput] = useState<string>('x^2');
  const [evaluator, setEvaluator] = useState<Evaluator | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);

  const [range, setRange] = useState<ViewRange>({
    xmin: -10,
    xmax: 10,
    ymin: -10,
    ymax: 10,
  });

  const [hoverPoint, setHoverPoint] = useState<HoverPoint | null>(null);

  // Initial plot on mount
  useEffect(() => {
    try {
      const ev = createEvaluator('x^2');
      setEvaluator(ev);
      setErrorMessage(null);
    } catch (err: any) {
      setErrorMessage(err.message || 'Lỗi khởi tạo hàm số');
    }
  }, []);

  const handlePlot = useCallback(
    (expr: string) => {
      if (!expr.trim()) {
        setErrorMessage('Vui lòng nhập hàm số');
        return;
      }
      try {
        const ev = createEvaluator(expr);
        setEvaluator(ev);
        setRawInput(expr);
        setErrorMessage(null);
      } catch (err: any) {
        setErrorMessage(err.message || 'Biểu thức chưa hợp lệ. Hãy kiểm tra lại hàm số.');
      }
    },
    []
  );

  const handleClear = useCallback(() => {
    setRawInput('');
    setEvaluator(null);
    setErrorMessage(null);
  }, []);

  const handleSelectPreset = useCallback(
    (preset: SampleFunction) => {
      setRawInput(preset.expr);
      handlePlot(preset.expr);
    },
    [handlePlot]
  );

  const handleApplyRange = useCallback((newRange: ViewRange) => {
    setRange(newRange);
  }, []);

  const handleResetView = useCallback(() => {
    setRange({
      xmin: -10,
      xmax: 10,
      ymin: -10,
      ymax: 10,
    });
  }, []);

  // Analyze function whenever evaluator or view range changes
  const analysis = useMemo(() => {
    return analyzeFunction(rawInput, evaluator, range.xmin, range.xmax);
  }, [rawInput, evaluator, range.xmin, range.xmax]);

  return (
    <div
      className={`min-h-screen transition-colors duration-200 font-sans ${
        isDarkMode
          ? 'bg-slate-950 text-slate-100'
          : 'bg-slate-100 text-slate-900'
      }`}
    >
      {/* App Header */}
      <Header
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        onOpenHelp={() => setIsHelpOpen(true)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
        {/* Top Control Bar: Function Input & Preset Buttons */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7">
            <FunctionInput
              currentInput={rawInput}
              onPlot={handlePlot}
              onClear={handleClear}
              errorMessage={errorMessage}
              isDarkMode={isDarkMode}
            />
          </div>

          <div className="lg:col-span-5">
            <SampleFunctions
              onSelectPreset={handleSelectPreset}
              activeExpr={rawInput}
              isDarkMode={isDarkMode}
            />
          </div>
        </div>

        {/* Main Graph Area & Range Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Main Graph Canvas (Section 5, 6) */}
          <div className="lg:col-span-8 xl:col-span-9">
            <GraphCanvas
              evaluator={evaluator}
              range={range}
              onRangeChange={setRange}
              onHoverPointChange={setHoverPoint}
              isDarkMode={isDarkMode}
            />
          </div>

          {/* Range Controls & Settings Sidebar (Section 10) */}
          <div className="lg:col-span-4 xl:col-span-3 space-y-4">
            <RangeControls
              range={range}
              onApplyRange={handleApplyRange}
              onResetView={handleResetView}
              isDarkMode={isDarkMode}
            />
          </div>
        </div>

        {/* Function Mathematical Analysis Info Card (Section 7) */}
        <FunctionInfo
          analysis={analysis}
          hoverPoint={hoverPoint}
          isDarkMode={isDarkMode}
        />

        {/* Interactive Point Table (Section 11, 12) */}
        <ValueTable
          evaluator={evaluator}
          range={range}
          isDarkMode={isDarkMode}
        />
      </main>

      {/* Syntax Help Modal */}
      <SyntaxHelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}
