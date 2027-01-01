import { multiplyPolynomials } from './factoringExamples';
import type { Polynomial } from './polynomialExamples';

function trimLeadingZeros(coefficients: Polynomial): number[] {
  const first = coefficients.findIndex(value => value !== 0);
  return first === -1 ? [0] : coefficients.slice(first);
}

export function alignCoefficients(coefficients: Polynomial, length: number): number[] {
  return [...Array<number>(length - coefficients.length).fill(0), ...coefficients];
}

export function combinePolynomials(left: Polynomial, right: Polynomial, sign: 1 | -1 = 1): number[] {
  const length = Math.max(left.length, right.length);
  const a = alignCoefficients(left, length);
  const b = alignCoefficients(right, length);
  return trimLeadingZeros(a.map((coefficient, i) => coefficient + sign * b[i]));
}

export function collectTerms(terms: readonly (readonly [coefficient: number, power: number])[]): number[] {
  const degree = Math.max(...terms.map(([, power]) => power));
  const coefficients = Array<number>(degree + 1).fill(0);
  for (const [coefficient, power] of terms) coefficients[degree - power] += coefficient;
  return trimLeadingZeros(coefficients);
}

export function nonzeroTerms(coefficients: Polynomial) {
  return coefficients.map((coefficient, index) => ({
    coefficient,
    power: coefficients.length - index - 1,
  })).filter(term => term.coefficient !== 0);
}

export function termPolynomial(coefficient: number, power: number): Polynomial {
  return [coefficient, ...Array<number>(power).fill(0)];
}

interface DivisionStep {
  current: Polynomial;
  quotientTerm: Polynomial;
  subtract: Polynomial;
  remaining: Polynomial;
}

export function longDivision(dividend: Polynomial, divisor: Polynomial) {
  const normalizedDivisor = trimLeadingZeros(divisor);
  if (normalizedDivisor[0] === 0) throw new Error('Division requires a nonzero divisor.');
  const steps: DivisionStep[] = [];
  let current = trimLeadingZeros(dividend);
  let quotient: Polynomial = [0];
  while (current[0] !== 0 && current.length >= normalizedDivisor.length) {
    const power = current.length - normalizedDivisor.length;
    const quotientTerm = termPolynomial(current[0] / normalizedDivisor[0], power);
    const subtract = multiplyPolynomials(normalizedDivisor, quotientTerm);
    // The leading terms cancel by construction. Drop that entry to avoid carrying a floating-point residue.
    const remaining = trimLeadingZeros(current.slice(1).map((value, index) => value - subtract[index + 1]));
    steps.push({ current, quotientTerm, subtract, remaining });
    quotient = combinePolynomials(quotient, quotientTerm);
    current = remaining;
  }
  return { steps, quotient, remainder: current };
}

export const standardCases: { label: string; terms: [number, number][] }[] = [
  { label: '1 − 3x³ + 2x − x', terms: [[1, 0], [-3, 3], [2, 1], [-1, 1]] },
  { label: '4x − 4x + 5', terms: [[4, 1], [-4, 1], [5, 0]] },
  { label: '2x² − 2x² + 3 − 3', terms: [[2, 2], [-2, 2], [3, 0], [-3, 0]] },
];

export const sumCases = [
  { label: 'Cancel cubic terms', a: [3, 0, -2, 4], b: [-3, 5, 1, -4] },
  { label: 'Unequal degrees', a: [2, 0, 3], b: [1, -2, 5, -1] },
];

export const productCases = [
  { label: 'Two binomials', a: [2, -1], b: [1, 3] },
  { label: 'Monomial × trinomial', a: [-2, 0], b: [3, -1, 4] },
  { label: 'Binomial × polynomial', a: [1, 2], b: [1, 0, -3] },
];

export const specialProductCases = [
  { label: '(x + 4)²', a: [1, 4], b: [1, 4] },
  { label: '(2x − 3)²', a: [2, -3], b: [2, -3] },
  { label: '(2x − 3)(2x + 3)', a: [2, -3], b: [2, 3] },
];

export const divisionCases = [
  { label: 'Missing x² term', dividend: [1, 0, -5, 5], divisor: [1, -2] },
  { label: 'Quadratic divisor', dividend: [1, 1, -1, 3, 1], divisor: [1, 0, 1] },
  { label: 'Nonmonic divisor', dividend: [3, 1, 1], divisor: [2, -2] },
  { label: 'Dividend of lower degree', dividend: [3, 1], divisor: [1, 0, 1] },
];

export const shortcutDividend: Polynomial = [1, 0, -5, -4];
export const shortcutCases = [
  { label: 'x + 1', divisor: [1, 1], c: -1 },
  { label: 'x − 2', divisor: [1, -2], c: 2 },
  { label: 'x² + 1', divisor: [1, 0, 1], c: undefined },
];

export const modelBaseline: Polynomial = [2, 3, 1];
export const modelCorrections = [
  { label: 'Cancel quadratic', coefficients: [-2, 1, -1] },
  { label: 'Cancel linear', coefficients: [-1, -3, 2] },
];

