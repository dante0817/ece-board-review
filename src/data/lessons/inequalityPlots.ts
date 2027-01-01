import type { LessonBlock } from '../../domain/learn/lessonTypes';

export type InequalityPlotName = Extract<LessonBlock, { type: 'inequality-plot' }>['plot'];
interface Comparison {
  rule: string;
  solution: string;
  accepts: (value: number) => boolean;
}
interface Example {
  expression: string;
  evaluate: (x: number) => number | null;
  boundaries: number[];
  comparisons: Comparison[];
  signChart?: boolean;
}

export const inequalityPlots: Record<InequalityPlotName, Example> = {
  linear: {
    expression: '7 − 3x', evaluate: x => 7 - 3*x, boundaries: [2],
    comparisons: [
      { rule: '7 − 3x ≤ 1', solution: '[2, ∞)', accepts: y => y <= 1 },
      { rule: '7 − 3x < 1', solution: '(2, ∞)', accepts: y => y < 1 },
      { rule: '7 − 3x > 1', solution: '(−∞, 2)', accepts: y => y > 1 },
    ],
  },
  compound: {
    expression: '2x + 1', evaluate: x => 2*x + 1, boundaries: [-2, 3],
    comparisons: [
      { rule: '−3 < 2x + 1 ≤ 7', solution: '(−2, 3]', accepts: y => -3 < y && y <= 7 },
      { rule: '−3 ≤ 2x + 1 < 7', solution: '[−2, 3)', accepts: y => -3 <= y && y < 7 },
      { rule: '2x + 1 ≤ −3 or 2x + 1 > 7', solution: '(−∞, −2] ∪ (3, ∞)', accepts: y => y <= -3 || y > 7 },
    ],
  },
  quadratic: {
    expression: '(x + 3)(x − 1)', evaluate: x => (x + 3)*(x - 1), boundaries: [-3, 1], signChart: true,
    comparisons: [
      { rule: '(x + 3)(x − 1) ≥ 0', solution: '(−∞, −3] ∪ [1, ∞)', accepts: y => y >= 0 },
      { rule: '(x + 3)(x − 1) < 0', solution: '(−3, 1)', accepts: y => y < 0 },
      { rule: '(x + 3)(x − 1) ≤ 0', solution: '[−3, 1]', accepts: y => y <= 0 },
    ],
  },
  rational: {
    expression: '(x + 2)/(x − 3)', evaluate: x => x === 3 ? null : (x + 2)/(x - 3), boundaries: [-2, 3], signChart: true,
    comparisons: [
      { rule: '(x + 2)/(x − 3) ≤ 0', solution: '[−2, 3)', accepts: y => y <= 0 },
      { rule: '(x + 2)/(x − 3) < 0', solution: '(−2, 3)', accepts: y => y < 0 },
      { rule: '(x + 2)/(x − 3) ≥ 0', solution: '(−∞, −2] ∪ (3, ∞)', accepts: y => y >= 0 },
    ],
  },
  repeated: {
    expression: '(x + 1)²(x − 2)', evaluate: x => (x + 1)**2 * (x - 2), boundaries: [-1, 2], signChart: true,
    comparisons: [
      { rule: '(x + 1)²(x − 2) ≥ 0', solution: '{−1} ∪ [2, ∞)', accepts: y => y >= 0 },
      { rule: '(x + 1)²(x − 2) > 0', solution: '(2, ∞)', accepts: y => y > 0 },
      { rule: '(x + 1)²(x − 2) < 0', solution: '(−∞, −1) ∪ (−1, 2)', accepts: y => y < 0 },
    ],
  },
  distance: {
    expression: '|x − 1|', evaluate: x => Math.abs(x - 1), boundaries: [-1, 3],
    comparisons: [
      { rule: '|x − 1| ≤ 2', solution: '[−1, 3]', accepts: y => y <= 2 },
      { rule: '|x − 1| > 2', solution: '(−∞, −1) ∪ (3, ∞)', accepts: y => y > 2 },
      { rule: '|x − 1| ≥ 2', solution: '(−∞, −1] ∪ [3, ∞)', accepts: y => y >= 2 },
    ],
  },
  equation: {
    expression: '|2x + 2|', evaluate: x => Math.abs(2*x + 2), boundaries: [-3, 1],
    comparisons: [
      { rule: '|2x + 2| = 4', solution: '{−3, 1}', accepts: y => y === 4 },
      { rule: '|2x + 2| < 4', solution: '(−3, 1)', accepts: y => y < 4 },
      { rule: '|2x + 2| > 4', solution: '(−∞, −3) ∪ (1, ∞)', accepts: y => y > 4 },
    ],
  },
  zero: {
    expression: '|x + 2|', evaluate: x => Math.abs(x + 2), boundaries: [-2],
    comparisons: [
      { rule: '|x + 2| ≤ 0', solution: '{−2}', accepts: y => y <= 0 },
      { rule: '|x + 2| > 0', solution: '(−∞, −2) ∪ (−2, ∞)', accepts: y => y > 0 },
      { rule: '|x + 2| < −1', solution: '∅', accepts: y => y < -1 },
      { rule: '|x + 2| ≥ −1', solution: '(−∞, ∞)', accepts: y => y >= -1 },
    ],
  },
};
