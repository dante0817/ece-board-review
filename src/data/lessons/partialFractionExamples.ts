import type { PartialFractionExampleName } from '../../domain/learn/lessonTypes';

// Coefficients start with the constant term.
type Polynomial = readonly number[];
interface Factor {
  polynomial: Polynomial;
  numerators: readonly Polynomial[];
}

interface Scenario {
  label: string;
  variable?: 'x' | 's';
  factors: Factor[];
  quotient?: Polynomial;
  solve: string;
  check?: string;
}

const linear = (constant: number, values: number[], leading = 1): Factor => ({
  polynomial: [constant, leading],
  numerators: values.map(value => [value]),
});
const quadratic = (constant: number, numerators: Polynomial[]): Factor => ({
  polynomial: [constant, 0, 1],
  numerators,
});

export const partialFractionExamples: Record<PartialFractionExampleName, Scenario[]> = {
  division: [
    { label: 'Equal degrees', factors: [linear(-1, [2]), linear(2, [-1])], quotient: [1],
      solve: 'The division gives quotient 1. For the remainder identity, substitute x = 1 to get A = 2 and x = −2 to get B = −1.' },
    { label: 'Linear quotient', factors: [linear(-2, [3])], quotient: [2, 1],
      solve: 'Divide to get x + 2 and remainder 3. The cleared identity for the proper part is 3 = A.' },
  ],
  distinct: [
    { label: '(x − 3)(x + 1)', factors: [linear(-3, [2]), linear(1, [-1])],
      solve: 'At x = 3, 8 = 4A. At x = −1, 4 = −4B.' },
    { label: '(2x + 1)(x − 1)', factors: [linear(1, [3], 2), linear(-1, [2])],
      solve: 'At x = −1/2, −9/2 = (−3/2)A. At x = 1, 6 = 3B.' },
  ],
  repeated: [
    { label: '(x − 1)²', factors: [linear(-1, [2, 3])],
      solve: 'At x = 1, B = 3. The coefficient of x gives A = 2.' },
    { label: '(x + 2)³', factors: [linear(2, [1, -2, 4])],
      solve: 'At x = −2, C = 4. Match x² to get A = 1 and match x to get 4A + B = 2.' },
  ],
  quadratic: [
    { label: 'x(x² + 4)', factors: [linear(0, [1]), quadratic(4, [[2, -1]])],
      solve: 'The constant gives 4A = 4. The other coefficients give A + B = 0 and C = 2.' },
    { label: '(x² + 1)²', factors: [quadratic(1, [[1, 1], [-2, 2]])],
      solve: 'Match cubic and quadratic coefficients to get A = B = 1. Then A + C = 3 and B + D = −1.' },
  ],
  mixed: [
    { label: '(x − 1)²(x² + 1)', factors: [linear(-1, [1, 2]), quadratic(1, [[3, -1]])],
      solve: 'At x = 1, B = 2. Match the cubic term to get C = −A. The quadratic and constant terms then give A + D = 4 and −A + D = 2.' },
    { label: 'x(x + 1)(x² + 4)', factors: [linear(0, [1]), linear(1, [-1]), quadratic(4, [[1, 1]])],
      solve: 'Set x = 0 and x = −1 to get A = 1 and B = −1. Their combined numerator is x² + 4. The remaining numerator is x(x + 1)², so Cx + D = x + 1.' },
  ],
  verify: [
    { label: 'Canceled factor', factors: [linear(-2, [0]), linear(1, [1])],
      solve: 'At x = 2, A = 0. At x = −1, B = 1.',
      check: 'The zero term can be dropped, but x = 2 remains excluded from the original fraction.' },
    { label: 'Signed coefficients', factors: [linear(-4, [-1]), linear(2, [2])],
      solve: 'At x = 4, −6 = 6A. At x = −2, −12 = −6B.',
      check: 'Keep the negative sign on the first term. The recombined numerator is x − 10.' },
  ],
  laplace: [
    { label: 'Distinct poles', variable: 's', factors: [linear(0, [1]), linear(4, [-1])],
      solve: 'From 4 = A(s + 4) + Bs, use s = 0 and s = −4 to find A = 1 and B = −1.',
      check: 'The time-domain result is 1 − e⁻⁴ᵗ for t ≥ 0.' },
    { label: 'Repeated pole', variable: 's', factors: [linear(3, [2, 3])],
      solve: 'Match the coefficient of s to get A = 2. At s = −3, B = 3.',
      check: 'The time-domain result is 2e⁻³ᵗ + 3te⁻³ᵗ for t ≥ 0.' },
  ],
};

function add(left: Polynomial, right: Polynomial): Polynomial {
  return Array.from({ length: Math.max(left.length, right.length) },
    (_, power) => (left[power] ?? 0) + (right[power] ?? 0));
}

function multiply(left: Polynomial, right: Polynomial): Polynomial {
  const product = new Array<number>(left.length + right.length - 1).fill(0);
  left.forEach((a, i) => right.forEach((b, j) => { product[i + j] += a * b; }));
  return product;
}

function power(polynomial: Polynomial, exponent: number): Polynomial {
  let result: Polynomial = [1];
  for (let k = 0; k < exponent; k += 1) result = multiply(result, polynomial);
  return result;
}

export function polynomialTex(polynomial: Polynomial, variable: string): string {
  const terms = polynomial.map((value, exponent) => {
    if (value === 0) return '';
    const magnitude = !exponent || Math.abs(value) !== 1 ? String(Math.abs(value)) : '';
    const symbol = exponent === 0 ? '' : exponent === 1 ? variable : variable + '^{' + exponent + '}';
    return (value < 0 ? '-' : '+') + magnitude + symbol;
  });
  return terms.reverse().join('').replace(/^\+/, '') || '0';
}

export function describeScenario({ variable = 'x', factors, quotient }: Scenario) {
  const format = (polynomial: Polynomial) => polynomialTex(polynomial, variable);
  const factorTex = (factor: Factor, exponent: number) => {
    if (exponent === 0) return '';
    const raw = format(factor.polynomial);
    const base = raw === variable ? raw : '(' + raw + ')';
    return base + (exponent === 1 ? '' : '^{' + exponent + '}');
  };
  let letter = 0;
  const terms = factors.flatMap((factor, index) => factor.numerators.map((numerator, termIndex) => {
    const exponent = termIndex + 1;
    const coefficients = Array.from({ length: factor.polynomial.length - 1 },
      () => String.fromCharCode(65 + letter++));
    const template = coefficients.map((name, i) => name + (coefficients.length > 1 && i === 0 ? variable : '')).join('+');
    const others = factors.map((item, j) => item.numerators.length - (index === j ? exponent : 0));
    const multiplier = factors.reduce<Polynomial>(
      (product, item, j) => multiply(product, power(item.polynomial, others[j])), [1]);
    return {
      template,
      denominator: factorTex(factor, exponent),
      multiplier: factors.map((item, j) => factorTex(item, others[j])).join(''),
      numerator: format(numerator),
      contribution: multiply(numerator, multiplier),
      assignments: coefficients.map((name, i) => name + '=' + (numerator[coefficients.length - i - 1] ?? 0)),
    };
  }));
  const denominator = factors.reduce<Polynomial>(
    (product, factor) => multiply(product, power(factor.polynomial, factor.numerators.length)), [1]);
  const remainder = terms.reduce<Polynomial>((sum, term) => add(sum, term.contribution), [0]);
  const numerator = quotient ? add(multiply(denominator, quotient), remainder) : remainder;
  const excluded = factors.filter(factor => factor.polynomial.length === 2)
    .map(({ polynomial: [constant, leading] }) => -constant / leading);
  return {
    variable, terms, excluded, original: format(numerator), proper: format(remainder),
    quotient: quotient && format(quotient),
    denominator: factors.map(factor => factorTex(factor, factor.numerators.length)).join(''),
    contributions: terms.map(term => format(term.contribution)),
  };
}
