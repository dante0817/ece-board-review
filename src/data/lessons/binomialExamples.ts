import type { BinomialExampleName } from '../../domain/learn/lessonTypes';

type Monomial = { coefficient: number; x: number; y: number };
interface ExpansionCase {
  label: string;
  n: number;
  a: Monomial;
  b: Monomial;
  initialIndex?: number;
}

const m = (coefficient: number, x = 0, y = 0): Monomial => ({ coefficient, x, y });

export function binomialCoefficient(n: number, index: number): number {
  const count = Math.min(index, n - index);
  let coefficient = 1;
  for (let i = 1; i <= count; i += 1) coefficient = coefficient * (n - i + 1) / i;
  return coefficient;
}

export function monomialTex({ coefficient, x, y }: Monomial): string {
  if (coefficient === 0) return '0';
  const symbol = (variable: string, exponent: number) => exponent === 0 ? '' : exponent === 1 ? variable : variable + '^{' + exponent + '}';
  const variables = symbol('x', x) + symbol('y', y);
  if (!variables || Math.abs(coefficient) !== 1) return String(coefficient) + variables;
  return coefficient < 0 ? '-' + variables : variables;
}

export function expansionTerms({ n, a, b }: ExpansionCase) {
  return Array.from({ length: n + 1 }, (_, r) => ({
    coefficient: binomialCoefficient(n, r) * a.coefficient ** (n - r) * b.coefficient ** r,
    x: (n - r) * a.x + r * b.x,
    y: (n - r) * a.y + r * b.y,
  }));
}

export function expansionTex({ n, a, b }: ExpansionCase): string {
  return '(' + monomialTex(a) + (b.coefficient < 0 ? '' : '+') + monomialTex(b) + ')^{' + n + '}';
}

export function evaluateExpansion({ n, a, b }: ExpansionCase, x: 1 | -1) {
  return (a.coefficient * x ** a.x + b.coefficient * x ** b.x) ** n;
}

type ExpansionExampleName = Exclude<BinomialExampleName, 'pascal' | 'tolerance'>;
export const binomialExamples: Record<ExpansionExampleName, { caption: string; cases: ExpansionCase[] }> = {
  expand: {
    caption: 'Choose a binomial, then select a term number to see its coefficient and powers.',
    cases: [
      { label: '(x + 3)³', n: 3, a: m(1, 1), b: m(3), initialIndex: 1 },
      { label: '(x + 2)⁴', n: 4, a: m(1, 1), b: m(2), initialIndex: 2 },
      { label: '(2x + 1)⁵', n: 5, a: m(2, 1), b: m(1), initialIndex: 3 },
    ],
  },
  signs: {
    caption: 'Change the term number. An odd power of the negative second term makes its coefficient negative.',
    cases: [
      { label: '(x − 2)⁴', n: 4, a: m(1, 1), b: m(-2), initialIndex: 3 },
      { label: '(2x − 1)³', n: 3, a: m(2, 1), b: m(-1), initialIndex: 1 },
      { label: '(x − 3)⁵', n: 5, a: m(1, 1), b: m(-3), initialIndex: 2 },
    ],
  },
  term: {
    caption: 'Move the term number and compare it with the index r. Watch how the powers of each factor change.',
    cases: [
      { label: '(3x − y)⁵', n: 5, a: m(3, 1), b: m(-1, 0, 1), initialIndex: 3 },
      { label: '(2x + 3y)⁴', n: 4, a: m(2, 1), b: m(3, 0, 1), initialIndex: 2 },
      { label: '(x² + 2x)⁴', n: 4, a: m(1, 2), b: m(2, 1), initialIndex: 1 },
    ],
  },
  constant: {
    caption: 'Choose a binomial and compare the net exponent at each term. A constant needs net power zero.',
    cases: [
      { label: '(x² + 1/x)⁶', n: 6, a: m(1, 2), b: m(1, -1), initialIndex: 4 },
      { label: '(x² + 1/x)⁴', n: 4, a: m(1, 2), b: m(1, -1), initialIndex: 2 },
      { label: '(2x − 1/x)⁴', n: 4, a: m(2, 1), b: m(-1, -1), initialIndex: 2 },
    ],
  },
  sum: {
    caption: 'Substitute 1 for the signed coefficient sum or −1 for the even-minus-odd sum.',
    cases: [
      { label: '(2x + 1)⁴', n: 4, a: m(2, 1), b: m(1) },
      { label: '(x − 1)⁵', n: 5, a: m(1, 1), b: m(-1) },
      { label: '(x + 2)³', n: 3, a: m(1, 1), b: m(2) },
    ],
  },
};

