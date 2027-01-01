// Coefficients are in descending degree order, including zeros for missing powers.
export type Polynomial = readonly number[];
export type Rational = readonly [numerator: number, denominator: number];

export function evaluatePolynomial(coefficients: Polynomial, x: number) {
  return coefficients.reduce((value, coefficient) => value * x + coefficient, 0);
}

export function syntheticDivision(coefficients: Polynomial, c: number) {
  const totals = [coefficients[0]];
  const products: number[] = [];
  coefficients.slice(1).forEach((coefficient, index) => {
    const product = totals[index] * c;
    products.push(product);
    totals.push(coefficient + product);
  });
  return { products, totals, quotient: totals.slice(0, -1), remainder: totals[totals.length - 1] };
}

const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const displayNumber = (n: number) => String(n).replace('-', '−');

export function polynomialText(coefficients: Polynomial, variable = 'x'): string {
  return coefficients.flatMap((coefficient, index) => {
    if (!coefficient) return [];
    const degree = coefficients.length - 1 - index;
    const scale = degree && Math.abs(coefficient) === 1 ? '' : String(Math.abs(coefficient));
    const power = degree > 1 ? String(degree).split('').map(digit => superscripts[Number(digit)]).join('') : '';
    return [`${coefficient < 0 ? ' − ' : ' + '}${scale}${degree ? variable : ''}${power}`];
  }).join('').replace(/^ \+ /, '').replace(/^ − /, '−') || '0';
}

export function divisorText(c: number, variable = 'x') {
  return c === 0 ? variable : variable + (c < 0 ? ' + ' : ' − ') + Math.abs(c);
}

function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}

export function reduceRational(numerator: number, denominator: number): Rational {
  const divisor = gcd(Math.abs(numerator), Math.abs(denominator));
  return [Math.sign(denominator) * numerator / divisor, Math.abs(denominator) / divisor];
}

export function rationalText([numerator, denominator]: Rational) {
  return displayNumber(numerator) + (denominator === 1 ? '' : '/' + denominator);
}

function positiveDivisors(n: number) {
  return Array.from({ length: n }, (_, index) => index + 1).filter(divisor => n % divisor === 0);
}

export function rationalCandidates(coefficients: Polynomial): Rational[] {
  const trimmed = [...coefficients];
  while (trimmed.length > 1 && trimmed[trimmed.length - 1] === 0) trimmed.pop();
  const hasZero = trimmed.length < coefficients.length;
  if (trimmed.length === 1) return hasZero ? [[0, 1]] : [];
  const top = positiveDivisors(Math.abs(trimmed[trimmed.length - 1]));
  const bottom = positiveDivisors(Math.abs(trimmed[0]));
  const candidates = new Map<string, Rational>();
  if (hasZero) candidates.set('0/1', [0, 1]);
  for (const numerator of top) {
    for (const denominator of bottom) {
      for (const sign of [-1, 1]) {
        const pair = reduceRational(sign * numerator, denominator);
        candidates.set(pair.join('/'), pair);
      }
    }
  }
  return [...candidates.values()].sort(([a, b], [c, d]) => a / b - c / d);
}

export function evaluateRational(coefficients: Polynomial, [p, q]: Rational): Rational {
  const degree = coefficients.length - 1;
  const scaled = coefficients.reduce((sum, term, index) => sum + term * p ** (degree - index) * q ** index, 0);
  return reduceRational(scaled, q ** degree);
}

export const remainderPolynomial: Polynomial = [1, 0, -4, 3];
export const factorPolynomial: Polynomial = [1, -1, -4, 4];
export const repeatedPolynomial: Polynomial = [1, -3, 0, 4];

export const rationalExamples = [
  { label: 'Nonmonic cubic', coefficients: [2, -1, -2, 1] },
  { label: 'Monic quadratic', coefficients: [1, -2, -3] },
  { label: 'Zero constant', coefficients: [1, -2, -3, 0] },
];

export const characteristicExamples = [
  { label: 'Two negative roots', coefficients: [1, 5, 6], roots: [-3, -2] },
  { label: 'Repeated root', coefficients: [1, 4, 4], roots: [-2, -2] },
  { label: 'Mixed signs', coefficients: [1, 2, -3], roots: [-3, 1] },
];

