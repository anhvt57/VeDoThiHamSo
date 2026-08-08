import React, { useRef, useEffect, useState, useCallback } from 'react';
import { ViewRange, HoverPoint, Point2D } from '../types';
import { Evaluator, sampleCurveSegments } from '../utils/mathEvaluator';
import { ZoomIn, ZoomOut, RotateCcw, Download, Maximize2 } from 'lucide-react';

interface GraphCanvasProps {
  evaluator: Evaluator | null;
  range: ViewRange;
  onRangeChange: (newRange: ViewRange) => void;
  onHoverPointChange: (point: HoverPoint | null) => void;
  isDarkMode: boolean;
}

export const GraphCanvas: React.FC<GraphCanvasProps> = ({
  evaluator,
  range,
  onRangeChange,
  onHoverPointChange,
  isDarkMode,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Pan & Drag state
  const isDragging = useRef<boolean>(false);
  const dragStartPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragStartRange = useRef<ViewRange>(range);

  // Hover state
  const [hoverPoint, setHoverPoint] = useState<HoverPoint | null>(null);

  // Calculate nice tick step for grid labels based on range span
  const calculateTickStep = (span: number): number => {
    const rawStep = span / 10;
    const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const residual = rawStep / magnitude;

    if (residual < 1.5) return magnitude;
    if (residual < 3.5) return 2 * magnitude;
    if (residual < 7.5) return 5 * magnitude;
    return 10 * magnitude;
  };

  // Convert Math World coordinates (x, y) to Canvas Pixel coordinates (px, py)
  const worldToPixel = useCallback(
    (x: number, y: number, width: number, height: number, view: ViewRange) => {
      const px = ((x - view.xmin) / (view.xmax - view.xmin)) * width;
      const py = height - ((y - view.ymin) / (view.ymax - view.ymin)) * height;
      return { px, py };
    },
    []
  );

  // Convert Canvas Pixel coordinates to Math World coordinates
  const pixelToWorld = useCallback(
    (px: number, py: number, width: number, height: number, view: ViewRange) => {
      const x = view.xmin + (px / width) * (view.xmax - view.xmin);
      const y = view.ymin + ((height - py) / height) * (view.ymax - view.ymin);
      return { x, y };
    },
    []
  );

  // Render Canvas
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Colors
    const bg = isDarkMode ? '#0f172a' : '#ffffff';
    const gridMajor = isDarkMode ? '#334155' : '#e2e8f0';
    const gridMinor = isDarkMode ? '#1e293b' : '#f1f5f9';
    const axisColor = isDarkMode ? '#94a3b8' : '#334155';
    const labelColor = isDarkMode ? '#cbd5e1' : '#475569';
    const curveColor = isDarkMode ? '#818cf8' : '#4f46e5';

    // 1. Clear background
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const xSpan = range.xmax - range.xmin;
    const ySpan = range.ymax - range.ymin;

    const xTickStep = calculateTickStep(xSpan);
    const yTickStep = calculateTickStep(ySpan);

    // Origin in pixel space
    const origin = worldToPixel(0, 0, width, height, range);

    // 2. Draw Minor Grid Lines
    ctx.lineWidth = 0.5;
    ctx.strokeStyle = gridMinor;

    const xMinTick = Math.floor(range.xmin / (xTickStep / 2)) * (xTickStep / 2);
    for (let x = xMinTick; x <= range.xmax; x += xTickStep / 2) {
      const { px } = worldToPixel(x, 0, width, height, range);
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();
    }

    const yMinTick = Math.floor(range.ymin / (yTickStep / 2)) * (yTickStep / 2);
    for (let y = yMinTick; y <= range.ymax; y += yTickStep / 2) {
      const { py } = worldToPixel(0, y, width, height, range);
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
      ctx.stroke();
    }

    // 3. Draw Major Grid Lines & Axis Ticks
    ctx.lineWidth = 1;
    ctx.strokeStyle = gridMajor;
    ctx.fillStyle = labelColor;
    ctx.font = '11px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    // X Axis Major Grid & Labels
    const startX = Math.floor(range.xmin / xTickStep) * xTickStep;
    for (let x = startX; x <= range.xmax; x += xTickStep) {
      const { px } = worldToPixel(x, 0, width, height, range);

      ctx.beginPath();
      ctx.strokeStyle = gridMajor;
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();

      // Tick mark on X axis
      if (Math.abs(x) > 1e-8) {
        const py = Math.max(10, Math.min(height - 20, origin.py));
        ctx.beginPath();
        ctx.strokeStyle = axisColor;
        ctx.moveTo(px, py - 4);
        ctx.lineTo(px, py + 4);
        ctx.stroke();

        // Label
        const labelStr = Number(x.toFixed(4)).toString();
        ctx.fillText(labelStr, px, py + 6);
      }
    }

    // Y Axis Major Grid & Labels
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const startY = Math.floor(range.ymin / yTickStep) * yTickStep;
    for (let y = startY; y <= range.ymax; y += yTickStep) {
      const { py } = worldToPixel(0, y, width, height, range);

      ctx.beginPath();
      ctx.strokeStyle = gridMajor;
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
      ctx.stroke();

      // Tick mark on Y axis
      if (Math.abs(y) > 1e-8) {
        const px = Math.max(30, Math.min(width - 10, origin.px));
        ctx.beginPath();
        ctx.strokeStyle = axisColor;
        ctx.moveTo(px - 4, py);
        ctx.lineTo(px + 4, py);
        ctx.stroke();

        // Label
        const labelStr = Number(y.toFixed(4)).toString();
        ctx.fillText(labelStr, px - 7, py);
      }
    }

    // 4. Draw Main Axes Oxy
    ctx.lineWidth = 2;
    ctx.strokeStyle = axisColor;

    // X Axis line
    const yZeroPy = Math.max(0, Math.min(height, origin.py));
    ctx.beginPath();
    ctx.moveTo(0, yZeroPy);
    ctx.lineTo(width, yZeroPy);
    ctx.stroke();

    // Arrowhead on X Axis
    if (origin.py >= 0 && origin.py <= height) {
      ctx.fillStyle = axisColor;
      ctx.beginPath();
      ctx.moveTo(width - 2, yZeroPy);
      ctx.lineTo(width - 10, yZeroPy - 5);
      ctx.lineTo(width - 10, yZeroPy + 5);
      ctx.closePath();
      ctx.fill();

      // "x" label at end of axis
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('x', width - 12, yZeroPy - 12);
    }

    // Y Axis line
    const xZeroPx = Math.max(0, Math.min(width, origin.px));
    ctx.beginPath();
    ctx.moveTo(xZeroPx, 0);
    ctx.lineTo(xZeroPx, height);
    ctx.stroke();

    // Arrowhead on Y Axis
    if (origin.px >= 0 && origin.px <= width) {
      ctx.fillStyle = axisColor;
      ctx.beginPath();
      ctx.moveTo(xZeroPx, 2);
      ctx.lineTo(xZeroPx - 5, 10);
      ctx.lineTo(xZeroPx + 5, 10);
      ctx.closePath();
      ctx.fill();

      // "y" label at top of axis
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('y', xZeroPx + 8, 12);
    }

    // Origin O(0,0) Label
    if (origin.px >= 0 && origin.px <= width && origin.py >= 0 && origin.py <= height) {
      ctx.fillStyle = labelColor;
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('O', origin.px - 6, origin.py + 12);
    }

    // 5. Draw Function Curve
    if (evaluator) {
      const segments = sampleCurveSegments(evaluator, range.xmin, range.xmax, width * 1.5, ySpan);

      ctx.save();
      // Clip to graph canvas area
      ctx.beginPath();
      ctx.rect(0, 0, width, height);
      ctx.clip();

      ctx.lineWidth = 3;
      ctx.strokeStyle = curveColor;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (const segment of segments) {
        if (segment.points.length < 2) continue;

        ctx.beginPath();
        let started = false;

        for (const pt of segment.points) {
          const { px, py } = worldToPixel(pt.x, pt.y, width, height, range);

          // Bound guard against crazy values off-canvas
          if (py < -height * 2 || py > height * 3) {
            started = false;
            continue;
          }

          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
      }

      ctx.restore();
    }

    // 6. Draw Hover Target Point & Projections
    if (hoverPoint && hoverPoint.isValid) {
      const { px, py } = worldToPixel(hoverPoint.x, hoverPoint.y, width, height, range);

      if (px >= 0 && px <= width && py >= 0 && py <= height) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = isDarkMode ? '#38bdf8' : '#0284c7';

        // Projection to X axis
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, origin.py);
        ctx.stroke();

        // Projection to Y axis
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(origin.px, py);
        ctx.stroke();

        ctx.restore();

        // Draw Circle Marker
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, 2 * Math.PI);
        ctx.fillStyle = isDarkMode ? '#38bdf8' : '#0284c7';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        // Draw Floating Tooltip Box
        const tooltipX = px + 12 > width - 120 ? px - 125 : px + 12;
        const tooltipY = py - 35 < 10 ? py + 15 : py - 35;

        ctx.fillStyle = isDarkMode ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.9)';
        ctx.strokeStyle = isDarkMode ? '#334155' : '#cbd5e1';
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.roundRect(tooltipX, tooltipY, 110, 32, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isDarkMode ? '#f8fafc' : '#0f172a';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';

        ctx.fillText(`x = ${hoverPoint.x.toFixed(2)}`, tooltipX + 8, tooltipY + 4);
        ctx.fillText(`y = ${hoverPoint.y.toFixed(2)}`, tooltipX + 8, tooltipY + 17);
      }
    }
  }, [evaluator, range, hoverPoint, isDarkMode, worldToPixel]);

  // Handle ResizeObserver
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          canvas.width = Math.floor(width * window.devicePixelRatio);
          canvas.height = Math.floor(height * window.devicePixelRatio);
          render();
        }
      }
    });

    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, [render]);

  useEffect(() => {
    render();
  }, [render]);

  // Mouse / Touch Drag to Pan
  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    dragStartRange.current = { ...range };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = (e.clientX - rect.left) * window.devicePixelRatio;
    const py = (e.clientY - rect.top) * window.devicePixelRatio;

    if (isDragging.current) {
      const dx = e.clientX - dragStartPos.current.x;
      const dy = e.clientY - dragStartPos.current.y;

      const xSpan = dragStartRange.current.xmax - dragStartRange.current.xmin;
      const ySpan = dragStartRange.current.ymax - dragStartRange.current.ymin;

      const worldDx = (dx / rect.width) * xSpan;
      const worldDy = (dy / rect.height) * ySpan;

      const newRange: ViewRange = {
        xmin: dragStartRange.current.xmin - worldDx,
        xmax: dragStartRange.current.xmax - worldDx,
        ymin: dragStartRange.current.ymin + worldDy,
        ymax: dragStartRange.current.ymax + worldDy,
      };

      onRangeChange(newRange);
      return;
    }

    // Inspect hover point on curve
    if (evaluator) {
      const worldPos = pixelToWorld(px, py, canvas.width, canvas.height, range);
      const evalY = evaluator.evaluate(worldPos.x);

      if (evalY !== null) {
        const hover: HoverPoint = {
          x: worldPos.x,
          y: evalY,
          canvasX: px,
          canvasY: py,
          isValid: true,
        };
        setHoverPoint(hover);
        onHoverPointChange(hover);
      } else {
        setHoverPoint(null);
        onHoverPointChange(null);
      }
    }
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  const handleMouseLeave = () => {
    isDragging.current = false;
    setHoverPoint(null);
    onHoverPointChange(null);
  };

  // Wheel to Zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 0.85 : 1.15;

    const xSpan = (range.xmax - range.xmin) * zoomFactor;
    const ySpan = (range.ymax - range.ymin) * zoomFactor;

    const xCenter = (range.xmin + range.xmax) / 2;
    const yCenter = (range.ymin + range.ymax) / 2;

    const newRange: ViewRange = {
      xmin: xCenter - xSpan / 2,
      xmax: xCenter + xSpan / 2,
      ymin: yCenter - ySpan / 2,
      ymax: yCenter + ySpan / 2,
    };

    onRangeChange(newRange);
  };

  // Zoom In / Zoom Out buttons
  const zoomByFactor = (factor: number) => {
    const xSpan = (range.xmax - range.xmin) * factor;
    const ySpan = (range.ymax - range.ymin) * factor;
    const xCenter = (range.xmin + range.xmax) / 2;
    const yCenter = (range.ymin + range.ymax) / 2;

    onRangeChange({
      xmin: xCenter - xSpan / 2,
      xmax: xCenter + xSpan / 2,
      ymin: yCenter - ySpan / 2,
      ymax: yCenter + ySpan / 2,
    });
  };

  // Download graph as PNG
  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const image = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `graph-lab-oxy.png`;
    link.href = image;
    link.click();
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[450px] sm:h-[550px] lg:h-[600px] rounded-2xl border overflow-hidden shadow-sm transition-colors cursor-grab active:cursor-grabbing select-none ${
        isDarkMode
          ? 'bg-slate-900 border-slate-800'
          : 'bg-white border-slate-200'
      }`}
    >
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onWheel={handleWheel}
        className="w-full h-full block"
      />

      {/* Floating Canvas Controls Overlay */}
      <div className="absolute bottom-4 right-4 flex items-center gap-1.5 p-1.5 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-md">
        <button
          onClick={() => zoomByFactor(0.8)}
          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          title="Phóng to (Zoom in)"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <button
          onClick={() => zoomByFactor(1.25)}
          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          title="Thu nhỏ (Zoom out)"
        >
          <ZoomOut className="w-4 h-4" />
        </button>

        <div className="w-px h-5 bg-slate-200 dark:bg-slate-800 my-auto" />

        <button
          onClick={() =>
            onRangeChange({ xmin: -10, xmax: 10, ymin: -10, ymax: 10 })
          }
          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          title="Khôi phục góc nhìn mặc định (-10, 10)"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          onClick={handleDownload}
          className="p-2 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 transition-colors cursor-pointer"
          title="Tải ảnh đồ thị PNG"
        >
          <Download className="w-4 h-4" />
        </button>
      </div>

      {/* Top Left Watermark Badge */}
      <div className="absolute top-4 left-4 px-3 py-1 rounded-lg bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/60 dark:border-slate-800 text-[11px] font-bold font-mono text-slate-500 dark:text-slate-400 flex items-center gap-2 pointer-events-none">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>Hệ trục Oxy • Lưới chuẩn</span>
      </div>
    </div>
  );
};
