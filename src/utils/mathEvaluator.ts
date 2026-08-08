import { create, all } from 'mathjs';
import { FunctionAnalysis, Point2D, CurveSegment } from '../types';

// Create a mathjs instance
const math = create(all, {});

/**
 * Pre-processes user input to handle common math notations used in Vietnamese schools:
 * - Superscripts: x², x³
 * - Square roots: √x, √(x+1)
 * - Implicit multiplication: 2x, 3x^2, x sin(x), 2(x+1)
 * - Absolute value: |x|
 * - Shorthand logs: lg(x), ln(x)
 * - Remove 'y =' or 'f(x) =' prefixes
 */
export function normalizeExpression(input: string): string {
  let expr = input.trim();

  // Strip leading "y =" or "f(x) =" or "y="
  expr = expr.replace(/^(y|f\s*\(\s*x\s*\))\s*=\s*/i, '');

  // Normalize superscripts
  expr = expr
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/⁴/g, '^4')
    .replace(/⁵/g, '^5');

  // Replace square root symbols √
  expr = expr.replace(/√\s*([x0-9a-zA-Z_]+|\([^)]+\))/g, 'sqrt($1)');
  expr = expr.replace(/√/g, 'sqrt');

  // Replace |expr| with abs(expr) if simple
  // e.g. |x| -> abs(x), |x-2| -> abs(x-2)
  expr = expr.replace(/\|([^|]+)\|/g, 'abs($1)');

  // Handle shorthand log notations
  // ln(x) -> log(x) in mathjs
  // lg(x) -> log10(x)
  expr = expr.replace(/\blg\b/g, 'log10');
  expr = expr.replace(/\bln\b/g, 'log');

  // Fix implicit multiplication:
  // e.g., 2x -> 2*x, 3.5x -> 3.5*x
  expr = expr.replace(/(\d+)\s*([a-zA-Z\(])/g, '$1*$2');
  // e.g., x(x+1) -> x*(x+1)
  expr = expr.replace(/([xX])\s*(\()/g, '$1*$2');
  // e.g., (x+1)(x-2) -> (x+1)*(x-2)
  expr = expr.replace(/(\))\s*(\()/g, '$1*$2');
  // e.g., (x+1)x -> (x+1)*x
  expr = expr.replace(/(\))\s*([xX])/g, '$1*$2');
  // e.g., x sin(x) -> x*sin(x), x sqrt(x) -> x*sqrt(x)
  expr = expr.replace(/([xX])\s+([a-zA-Z])/g, '$1*$2');

  return expr;
}

/**
 * Pretty format expression for Vietnamese UI display
 */
export function formatExpressionForDisplay(rawInput: string): string {
  let display = rawInput.trim();
  display = display.replace(/^(y|f\s*\(\s*x\s*\))\s*=\s*/i, '');
  
  display = display
    .replace(/\^2\b/g, '²')
    .replace(/\^3\b/g, '³')
    .replace(/\*([a-zA-Z\(])/g, '$1')
    .replace(/sqrt\(([^)]+)\)/g, '√($1)')
    .replace(/abs\(([^)]+)\)/g, '|$1|')
    .replace(/log10\(/g, 'log₁₀(')
    .replace(/log\(/g, 'ln(');

  return `y = ${display}`;
}

export interface Evaluator {
  evaluate: (x: number) => number | null;
  rawExpr: string;
  normalizedExpr: string;
}

/**
 * Compiles a raw string expression into a safe evaluator function
 */
export function createEvaluator(rawExpr: string): Evaluator {
  const normalized = normalizeExpression(rawExpr);
  if (!normalized) {
    throw new Error('Biểu thức hàm số trống');
  }

  let compiled: any;
  try {
    compiled = math.compile(normalized);
  } catch (err: any) {
    throw new Error('Biểu thức chưa hợp lệ. Hãy kiểm tra lại cú pháp.');
  }

  const evaluate = (x: number): number | null => {
    try {
      const scope = { x, e: Math.E, pi: Math.PI, PI: Math.PI };
      const res = compiled.evaluate(scope);

      if (res === undefined || res === null) return null;
      if (typeof res === 'number') {
        if (!isFinite(res) || isNaN(res)) return null;
        return res;
      }
      // Handle mathjs BigNumber or Complex
      if (typeof res === 'object') {
        if ('re' in res && 'im' in res) {
          // If imaginary part is non-zero, out of real domain!
          if (Math.abs(res.im) > 1e-9) return null;
          const re = res.re;
          return isFinite(re) && !isNaN(re) ? re : null;
        }
        if (typeof res.toNumber === 'function') {
          const num = res.toNumber();
          return isFinite(num) && !isNaN(num) ? num : null;
        }
      }
      return null;
    } catch {
      return null;
    }
  };

  // Test evaluation at x = 1 to verify it works or handles variable x
  try {
    evaluate(1);
  } catch (err: any) {
    throw new Error('Biểu thức chưa hợp lệ. Hãy chắc chắn sử dụng biến x.');
  }

  return {
    evaluate,
    rawExpr,
    normalizedExpr: normalized,
  };
}

/**
 * Samples the function curve across xmin -> xmax and splits into continuous segments
 * to properly render asymptotes and domain gaps without fake lines crossing canvas.
 */
export function sampleCurveSegments(
  evaluator: Evaluator,
  xmin: number,
  xmax: number,
  numSamples: number = 1000,
  ymaxRange?: number
): CurveSegment[] {
  const segments: CurveSegment[] = [];
  let currentSegment: Point2D[] = [];

  const dx = (xmax - xmin) / numSamples;
  const maxAllowedYGap = ymaxRange ? ymaxRange * 3 : 500;

  let prevY: number | null = null;
  let prevX: number = xmin;

  for (let i = 0; i <= numSamples; i++) {
    const x = xmin + i * dx;
    const y = evaluator.evaluate(x);

    if (y === null) {
      if (currentSegment.length > 0) {
        segments.push({ points: currentSegment });
        currentSegment = [];
      }
      prevY = null;
      prevX = x;
      continue;
    }

    // Detect asymptote jump (e.g. 1/x from -1000 to +1000)
    if (prevY !== null) {
      const dy = Math.abs(y - prevY);
      const signChange = (prevY > 0 && y < 0) || (prevY < 0 && y > 0);
      
      if (dy > maxAllowedYGap || (signChange && Math.abs(prevY) > 20 && Math.abs(y) > 20)) {
        // Discontinuity/Asymptote break!
        if (currentSegment.length > 0) {
          segments.push({ points: currentSegment });
          currentSegment = [];
        }
      }
    }

    currentSegment.push({ x, y });
    prevY = y;
    prevX = x;
  }

  if (currentSegment.length > 0) {
    segments.push({ points: currentSegment });
  }

  return segments;
}

/**
 * Perform mathematical analysis on the function (Domain, Y-intercept, Roots, Extrema)
 */
export function analyzeFunction(
  rawExpr: string,
  evaluator: Evaluator | null,
  xmin: number,
  xmax: number
): FunctionAnalysis {
  if (!evaluator) {
    return {
      isValid: false,
      errorMessage: 'Chưa có hàm số hợp lệ',
      formattedExpr: 'y = f(x)',
      domainText: 'Chưa xác định',
      yIntercept: null,
      rootsInView: [],
      criticalPointsInView: [],
      verticalAsymptotes: [],
    };
  }

  const normalized = evaluator.normalizedExpr.toLowerCase();
  const formattedExpr = formatExpressionForDisplay(rawExpr);

  // 1. Determine Domain text based on mathematical expressions
  let domainText = 'D = ℝ';
  if (normalized.includes('1/') || normalized.includes('/x') || normalized.includes('/(')) {
    if (normalized === '1/x') {
      domainText = 'D = ℝ \\ {0}';
    } else {
      domainText = 'D = ℝ \\ {x | Mẫu số = 0}';
    }
  } else if (normalized.includes('sqrt(')) {
    if (normalized === 'sqrt(x)') {
      domainText = 'D = [0, +∞)';
    } else {
      domainText = 'Các giá trị x làm cho biểu thức trong căn ≥ 0';
    }
  } else if (normalized.includes('log(') || normalized.includes('log10(')) {
    if (normalized === 'log(x)' || normalized === 'log10(x)') {
      domainText = 'D = (0, +∞)';
    } else {
      domainText = 'Các giá trị x làm cho biểu thức trong logarit > 0';
    }
  } else if (normalized.includes('tan(')) {
    domainText = 'D = ℝ \\ {π/2 + kπ, k ∈ ℤ}';
  } else if (normalized.includes('cot(')) {
    domainText = 'D = ℝ \\ {kπ, k ∈ ℤ}';
  }

  // 2. Y-Intercept: f(0)
  const yIntercept = evaluator.evaluate(0);

  // 3. Find Roots (x-intercepts) in current range [xmin, xmax]
  const rootsInView: number[] = [];
  const samples = 400;
  const dx = (xmax - xmin) / samples;
  
  for (let i = 0; i < samples; i++) {
    const x1 = xmin + i * dx;
    const x2 = x1 + dx;
    const y1 = evaluator.evaluate(x1);
    const y2 = evaluator.evaluate(x2);

    if (y1 !== null && Math.abs(y1) < 1e-6) {
      if (!rootsInView.some(r => Math.abs(r - x1) < 1e-2)) {
        rootsInView.push(Number(x1.toFixed(3)));
      }
    } else if (y1 !== null && y2 !== null && y1 * y2 < 0) {
      // Bisection to refine root
      let a = x1;
      let b = x2;
      let root = (a + b) / 2;
      for (let iter = 0; iter < 15; iter++) {
        root = (a + b) / 2;
        const yRoot = evaluator.evaluate(root);
        if (yRoot === null) break;
        if (Math.abs(yRoot) < 1e-7) break;
        const yA = evaluator.evaluate(a);
        if (yA !== null && yA * yRoot < 0) {
          b = root;
        } else {
          a = root;
        }
      }
      if (!rootsInView.some(r => Math.abs(r - root) < 1e-2)) {
        rootsInView.push(Number(root.toFixed(3)));
      }
    }
  }

  // 4. Find Critical Points (Extrema: Min/Max) in current range
  const criticalPointsInView: { x: number; y: number; type: 'min' | 'max' | 'inflection' }[] = [];
  const h = 1e-4;
  for (let i = 1; i < samples - 1; i++) {
    const x = xmin + i * dx;
    const y = evaluator.evaluate(x);
    const yPrev = evaluator.evaluate(x - dx);
    const yNext = evaluator.evaluate(x + dx);

    if (y !== null && yPrev !== null && yNext !== null) {
      // Numerical 1st derivative
      const d1Left = (y - yPrev) / dx;
      const d1Right = (yNext - y) / dx;

      if (d1Left > 0 && d1Right < 0) {
        // Local Maximum
        criticalPointsInView.push({
          x: Number(x.toFixed(3)),
          y: Number(y.toFixed(3)),
          type: 'max',
        });
      } else if (d1Left < 0 && d1Right > 0) {
        // Local Minimum
        criticalPointsInView.push({
          x: Number(x.toFixed(3)),
          y: Number(y.toFixed(3)),
          type: 'min',
        });
      }
    }
  }

  // 5. Detect Vertical Asymptotes (e.g., x = 0 for 1/x)
  const verticalAsymptotes: number[] = [];
  if (normalized.includes('1/x') || normalized.includes('1/ (x')) {
    if (0 >= xmin && 0 <= xmax) {
      verticalAsymptotes.push(0);
    }
  }

  return {
    isValid: true,
    formattedExpr,
    domainText,
    yIntercept: yIntercept !== null ? Number(yIntercept.toFixed(3)) : null,
    rootsInView,
    criticalPointsInView,
    verticalAsymptotes,
  };
}
