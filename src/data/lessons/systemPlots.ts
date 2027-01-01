import type { LessonBlock } from '../../domain/learn/lessonTypes';

export type SystemPlotName = Extract<LessonBlock, { type: 'system-plot' }>['plot'];
export type Line = [a: number, b: number, c: number]; // ax + by = c
type Point = [number, number];
interface Scenario {
  label: string;
  first: Line | 'parabola';
  second: Line;
  detail?: string;
}

export const systemPlots: Record<SystemPlotName, { caption: string; axes: [string, string]; cases: Scenario[] }> = {
  classification: {
    caption: 'Change the second line. Which equations share every point?',
    axes: ['x', 'y'],
    cases: [
      { label: 'Crossing', first: [-1, 1, 1], second: [1, 1, 3], detail: 'Different slopes give one crossing.' },
      { label: 'Parallel', first: [-1, 1, 1], second: [-1, 1, -2], detail: 'The slopes match but the intercepts differ.' },
      { label: 'Coincident', first: [-1, 1, 1], second: [-2, 2, 2], detail: 'Dividing the second equation by 2 gives the first.' },
    ],
  },
  substitution: {
    caption: 'Change the total in the second equation. Watch both coordinates of the crossing.',
    axes: ['x', 'y'],
    cases: [5, 2, -1].map(total => ({
      label: 'Sum ' + format(total), first: [-2, 1, -1], second: [1, 1, total],
      detail: 'Substitute y = 2x − 1 to get 3x = ' + (total + 1) + '.',
    })),
  },
  elimination: {
    caption: 'Keep the first line and replace the second with a combination of both rows. Watch the common point.',
    axes: ['x', 'y'],
    cases: [
      { label: 'Original', first: [2, 3, 12], second: [3, -2, 5] },
      { label: 'Cancel y', first: [2, 3, 12], second: [13, 0, 39], detail: 'Twice row 1 plus three times row 2 gives x = 3.' },
      { label: 'Cancel x', first: [2, 3, 12], second: [0, 13, 26], detail: 'Three times row 1 minus twice row 2 gives y = 2.' },
    ],
  },
  reduction: {
    caption: 'Change the right side of the third equation before eliminating x. Read the reduced pair in (y, z) order.',
    axes: ['y', 'z'],
    cases: [2, 9].map(total => ({
      label: 'x + 2y − z = ' + total, first: [3, 1, 9], second: [1, -2, total - 6],
    })),
  },
  cramer: {
    caption: 'Change the constant in row 2 and compare the three determinants.',
    axes: ['x', 'y'],
    cases: [1, 8, -6].map(total => ({
      label: '3x − y = ' + format(total), first: [1, 2, 5], second: [3, -1, total],
    })),
  },
  nonlinear: {
    caption: 'Lower the horizontal line through the vertex. Count the distinct real intersections.',
    axes: ['x', 'y'],
    cases: [2, -2, -3].map(height => ({
      label: 'y = ' + format(height), first: 'parabola', second: [0, 1, height],
    })),
  },
  mesh: {
    caption: 'Change the source voltage. Both axes show clockwise mesh currents in amperes.',
    axes: ['I₁', 'I₂'],
    cases: [5, 10, 0].map(volts => ({
      label: volts + ' V', first: [3, -1, volts], second: [-1, 2, 0],
    })),
  },
};

export function format(n: number) {
  return String(n).replace('-', '−');
}

export function equation(line: Scenario['first'], [u, v]: [string, string]) {
  if (line === 'parabola') return 'y = x² − 2';
  const [a, b, c] = line;
  const term = (n: number, variable: string) => (Math.abs(n) === 1 ? '' : Math.abs(n)) + variable;
  const left = a ? (a < 0 ? '−' : '') + term(a, u) : '';
  const sign = a ? (b < 0 ? ' − ' : ' + ') : (b < 0 ? '−' : '');
  return left + (b ? sign + term(b, v) : '') + ' = ' + format(c);
}

export function intersections(plot: SystemPlotName, scenario: Scenario): { points: Point[]; summary: string; detail?: string } {
  const { first, second, detail } = scenario;
  const [d, e, f] = second;
  if (first === 'parabola') {
    // In these examples the second curve is horizontal.
    const root = Math.sqrt(f + 2);
    if (f < -2) return { points: [], summary: 'No real intersections' };
    if (root === 0) return { points: [[0, f]], summary: 'One intersection · (0, −2)' };
    return { points: [[-root, f], [root, f]], summary: `Two intersections · (−${root}, ${f}) and (${root}, ${f})` };
  }
  const [a, b, c] = first;
  const D = a * e - b * d;
  const Dx = c * e - b * f;
  const Dy = a * f - c * d;
  if (!D) return { points: [], summary: Dx || Dy ? 'No solution' : 'Infinitely many solutions', detail };
  const x = Dx / D;
  const y = Dy / D;
  const pair = `(${format(x)}, ${format(y)})`;
  let explanation = detail;
  if (plot === 'cramer') explanation = `D = ${format(D)} · Dₓ = ${format(Dx)} · Dᵧ = ${format(Dy)}`;
  if (plot === 'mesh') explanation = `Shared current I₁ − I₂ = ${x - y} A`;
  if (plot === 'reduction') explanation = `Recover x = 6 − ${x} − ${y} = ${6 - x - y}`;
  const label = plot === 'reduction' ? '(y, z)' : plot === 'mesh' ? '(I₁, I₂) in A' : 'One solution';
  return { points: [[x, y]], summary: label + ' · ' + pair, detail: explanation };
}
