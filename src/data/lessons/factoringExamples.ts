import { divisorText, polynomialText, type Polynomial } from './polynomialExamples';

export function integerGcd(a: number, b: number): number {
  return b ? integerGcd(b, a % b) : Math.abs(a);
}

export function multiplyPolynomials(left: Polynomial, right: Polynomial) {
  const result = new Array<number>(left.length + right.length - 1).fill(0);
  left.forEach((a, i) => right.forEach((b, j) => { result[i + j] += a * b; }));
  return result.map(value => {
    const integer = Math.round(value);
    return Math.abs(value - integer) < 1e-10 ? integer : value;
  });
}

export function expandFactors(factors: readonly Polynomial[]) {
  return factors.reduce<Polynomial>(multiplyPolynomials, [1]);
}

export function productLabel(factors: readonly Polynomial[], variable = 'x') {
  return factors.length ? factors.map(factor => '(' + polynomialText(factor, variable) + ')').join('') : '1';
}

export function extractMonomial(coefficients: Polynomial, scale: number, power: number) {
  // Integer coefficient factoring requires every remaining coefficient to be an integer.
  if (coefficients.slice(coefficients.length - power).some(Boolean)) return null;
  const quotient = coefficients.slice(0, coefficients.length - power).map(value => value / scale);
  return quotient.every(Number.isInteger) ? quotient : null;
}

type ProductChoice = { factors: Polynomial[]; note?: string; label?: string };
interface ProductCase {
  label: string;
  coefficients: Polynomial;
  steps: string[];
  options: ProductChoice[];
}

export const gcfCases = [
  { label: '18x³ − 24x²', coefficients: [18, -24, 0, 0], choices: [[6, 2], [3, 1], [12, 2]] },
  { label: '15x⁴ + 25x²', coefficients: [15, 0, 25, 0, 0], choices: [[5, 2], [5, 1], [10, 2]] },
];

export const splitCases = {
  monic: [
    { label: 'x² + 3x − 18', coefficients: [1, 3, -18], pairs: [[6, -3], [-6, 3], [9, -2]] },
    { label: 'x² − 8x + 16', coefficients: [1, -8, 16], pairs: [[-4, -4], [4, 4], [-2, -8]] },
  ],
  split: [
    { label: '6x² + 11x + 3', coefficients: [6, 11, 3], pairs: [[9, 2], [6, 3], [9, -2]] },
    { label: '6x² − 7x − 3', coefficients: [6, -7, -3], pairs: [[-9, 2], [9, -2], [-6, 3]] },
  ],
};

export const productCases: Record<'squares' | 'cubes' | 'grouping' | 'complete', ProductCase[]> = {
  squares: [
    {
      label: 'Difference of squares', coefficients: [9, 0, -16],
      steps: ['Read the expression as (3x)² − 4².', 'Use one plus and one minus so the cross products cancel.'],
      options: [
        { factors: [[3, -4], [3, 4]], note: 'The two cross terms cancel. The constant product is −16.' },
        { factors: [[3, -4], [3, -4]] },
        { factors: [[9, -16], [1, 1]] },
      ],
    },
    {
      label: 'Sum of squares', coefficients: [1, 0, 9],
      steps: ['The constant is positive and the variable term is a square.', 'Solving x² = −9 gives no real x, so the quadratic has no real linear factors.'],
      options: [
        { factors: [[1, -3], [1, 3]] },
        { factors: [[1, 0, 9]], label: 'Keep x² + 9', note: 'This quadratic remains intact over the reals.' },
        { factors: [[1, 3], [1, 3]] },
      ],
    },
  ],
  cubes: [
    {
      label: 'Sum of cubes', coefficients: [8, 0, 0, 27],
      steps: ['Identify (2x)³ + 3³.', 'Keep the plus sign in the linear factor. The cofactor’s middle term is −(2x)(3).'],
      options: [
        { factors: [[2, 3], [4, -6, 9]], note: 'The intermediate terms cancel exactly.' },
        { factors: [[2, 3], [4, 6, 9]] },
        { factors: [[2, -3], [4, 6, 9]] },
      ],
    },
    {
      label: 'Difference of cubes', coefficients: [1, 0, 0, -64],
      steps: ['Identify x³ − 4³.', 'The factor x − 4 pairs with a cofactor whose middle term is +4x and whose constant is +16.'],
      options: [
        { factors: [[1, -4], [1, -4, 16]] },
        { factors: [[1, -4], [1, 4, 16]], note: 'The cofactor has a positive middle term and no real linear factors.' },
        { factors: [[1, 4], [1, -4, 16]] },
      ],
    },
  ],
  grouping: [
    {
      label: 'Extract a negative', coefficients: [1, 3, -4, -12],
      steps: ['Group x³ + 3x² and −4x − 12.', 'Factor each group: x²(x + 3) − 4(x + 3).', 'Extract x + 3 and split the remaining difference of squares.'],
      options: [
        { factors: [[1, 3], [1, -2], [1, 2]], note: 'Every factor is now linear.' },
        { factors: [[1, 3], [1, 0, -4]], note: 'The product matches, but x² − 4 can still be factored.' },
        { factors: [[1, -3], [1, -2], [1, 2]] },
      ],
    },
    {
      label: 'Match two binomials', coefficients: [3, -6, 2, -4],
      steps: ['Group 3x³ − 6x² and 2x − 4.', 'The groups give 3x²(x − 2) + 2(x − 2).', 'Pull out x − 2. The remaining quadratic 3x² + 2 has no real zeros.'],
      options: [
        { factors: [[1, -2], [3, 0, 2]], note: 'The shared binomial is x − 2.' },
        { factors: [[1, 2], [3, 0, 2]] },
        { factors: [[1, -2], [3, 0, -2]] },
      ],
    },
  ],
  complete: [
    {
      label: 'Quartic in x²', coefficients: [1, 0, -13, 0, 36],
      steps: ['Let u = x² and factor u² − 13u + 36.', 'After substituting back, inspect both factors x² − 4 and x² − 9.', 'Split both differences of squares into linear factors.'],
      options: [
        { factors: [[1, 0, -4], [1, 0, -9]], note: 'The product matches, but both quadratics can still be split.' },
        { factors: [[1, -2], [1, 2], [1, -3], [1, 3]], note: 'The factorization is complete over the reals.' },
        { factors: [[1, 0, 4], [1, 0, 9]] },
      ],
    },
    {
      label: 'x² − 2 over rationals', coefficients: [1, 0, -2],
      steps: ['Any linear factor over the rationals would give a rational root.', 'The two roots are ±√2, and neither is rational.'],
      options: [
        { factors: [[1, 0, -2]], label: 'Keep x² − 2', note: 'The quadratic is irreducible over the rationals.' },
        { factors: [[1, -Math.sqrt(2)], [1, Math.sqrt(2)]], label: '(x − √2)(x + √2)', note: 'The product matches, but the factors have irrational coefficients.' },
      ],
    },
    {
      label: 'x² − 2 over reals', coefficients: [1, 0, -2],
      steps: ['Real coefficients include √2 and −√2.', 'Apply the difference-of-squares identity with b = √2.'],
      options: [
        { factors: [[1, 0, -2]], label: 'Keep x² − 2', note: 'The product matches, but it can still split over the reals.' },
        { factors: [[1, -Math.sqrt(2)], [1, Math.sqrt(2)]], label: '(x − √2)(x + √2)', note: 'The two real linear factors complete the factorization.' },
      ],
    },
  ],
};

export const ratioCases = [
  { label: 'Cancel s − 2', top: [-2, 2], bottom: [-1, 2], inputs: [-2, -1, 0, 2] },
  { label: 'Cancel s + 3', top: [-3, 3], bottom: [-3, 1], inputs: [-3, 0, 1, 3] },
];

export function rootsToFactors(roots: number[]) {
  return roots.map(root => [1, -root]);
}

export function factorByRoots(roots: number[]) {
  return roots.length ? roots.map(root => '(' + divisorText(root, 's') + ')').join('') : '1';
}
