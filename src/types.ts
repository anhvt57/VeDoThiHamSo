export interface ViewRange {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface EvaluatedPoint {
  x: number;
  y: number | null;
  isValid: boolean;
  isDiscontinuity?: boolean;
}

export interface CurveSegment {
  points: Point2D[];
}

export interface FunctionAnalysis {
  isValid: boolean;
  errorMessage?: string;
  formattedExpr: string;
  domainText: string;
  yIntercept: number | null;
  rootsInView: number[];
  criticalPointsInView: { x: number; y: number; type: 'min' | 'max' | 'inflection' }[];
  verticalAsymptotes: number[];
}

export interface SampleFunction {
  id: string;
  label: string;
  expr: string;
  description: string;
  category: 'Đa thức' | 'Căn thức / Phân thức' | 'Lượng giác' | 'Mũ / Logarit' | 'Cơ bản';
}

export type StepSize = 0.1 | 0.2 | 0.5 | 1 | 2 | 5;

export interface HoverPoint {
  x: number;
  y: number;
  canvasX: number;
  canvasY: number;
  isValid: boolean;
}
