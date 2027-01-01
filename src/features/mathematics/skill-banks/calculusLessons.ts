import type { CalculusTrack } from '../../calculus/calculusContent';
import { family as pair, item, type ModuleSkillBank } from './types';

function lesson(
  track: CalculusTrack, lessonId: string, name: string, ...families: ModuleSkillBank['families']
): ModuleSkillBank {
  return { track, lessonId, unit: lessonId.slice(0, 4).toUpperCase(), name, families };
}

const dc = 'differential-calculus';
const ic = 'integral-calculus';

export const calculusLessonSkillBanks = [
  lesson(dc, 'dc01-01', 'Function domains',
    pair('radical-domain', a => item(
      `What is the real domain of √(x − ${a})?`, `[${a}, ∞)`, [`(${a}, ∞)`, `(−∞, ${a}]`, 'All real numbers'],
      `The radicand must be nonnegative: x − ${a} ≥ 0. The endpoint is included.`), [5], [8]),
    pair('denominator-domain', a => item(
      `Which real inputs are excluded from 1/(x² − ${a*a})?`, `−${a} and ${a}`, [`Only ${a}`, `Only −${a}`, 'Only 0'],
      `The denominator is zero at both roots of x² = ${a*a}.`), [4], [7]),
    pair('logarithm-domain', a => item(
      `What is the real domain of ln(${a} − x)?`, `(−∞, ${a})`, [`(−∞, ${a}]`, `(${a}, ∞)`, 'All real numbers'],
      `The logarithm requires a strictly positive argument, so ${a} − x > 0.`), [6], [11]),
  ),
  lesson(dc, 'dc02-02', 'Product, quotient and chain rules',
    pair('product-at-point', (a, b) => item(
      `For y = (x + ${a})x², evaluate y′ at x = ${b}.`, 3*b*b + 2*a*b, [b*b, 2*b*(b+a), 3*b*b],
      `The product rule gives x² + 2x(x + ${a}). Substitute x = ${b}.`), [4, 2], [5, 3]),
    pair('quotient-at-point', (a, b) => item(
      `For y = x/(x + ${a}), evaluate y′ at x = ${b}.`, `${a}/${(a+b)**2}`,
      [`1/${a+b}`, `${(a+b)**2}/${a}`, `${b}/${(a+b)**2}`],
      `The quotient-rule numerator is (x + ${a}) − x = ${a}. Divide by (x + ${a})² and evaluate.`), [3, 2], [4, 3]),
    pair('composite-power', (a, b) => item(
      `For y = (${a}x + ${b})⁴, evaluate y′ at x = 1.`, 4*a*(a+b)**3,
      [4*(a+b)**3, a*(a+b)**3, 4*a*(a+b)**2],
      `Differentiate the fourth power and multiply by the inner derivative ${a}. At x = 1 the base is ${a+b}.`), [2, 4], [3, 5]),
  ),
  lesson(dc, 'dc03-02', 'Concavity and inflection',
    {
      id: 'concavity-sign',
      variants: [
        item('Given f″(x) = 6x − 4, what is the concavity near x = 2?', 'Concave up', ['Concave down', 'Locally linear', 'Undetermined'],
          'f″(2) = 8, and the second derivative is positive on a neighborhood of 2.'),
        item('Given f″(x) = 3 − 5x, what is the concavity near x = 1?', 'Concave down', ['Concave up', 'Locally linear', 'Undetermined'],
          'f″(1) = −2, and the second derivative is negative on a neighborhood of 1.'),
      ],
    },
    pair('inflection-location', (a, b) => item(
      `Given f″(x) = ${a}x − ${b}, at what x-coordinate is the inflection point?`, `${b}/${a}`, [`−${b}/${a}`, `${a}/${b}`, '0'],
      `Solve f″(x) = 0. The linear second derivative changes sign at x = ${b}/${a}.`), [3, 8], [5, 12]),
    {
      id: 'zero-without-sign-change',
      variants: [
        item('If f″(x) = (x − 2)², is x = 2 an inflection point?', 'No. The graph is concave up on both sides.',
          ['Yes. A zero second derivative guarantees an inflection.', 'Yes. Concavity changes from down to up.', 'No. The graph is concave down on both sides.'],
          'The square is positive on both sides of 2. Concavity does not change.'),
        item('If f″(x) = −(x + 1)⁴, is x = −1 an inflection point?', 'No. The graph is concave down on both sides.',
          ['Yes. A zero second derivative guarantees an inflection.', 'Yes. Concavity changes from up to down.', 'No. The graph is concave up on both sides.'],
          'The negative fourth power is negative on both sides of −1. Concavity does not change.'),
      ],
    },
  ),
  lesson(dc, 'dc04-01', 'First parametric derivative',
    pair('parametric-slope-at-t', (a, b) => item(
      `For x = t² + 1 and y = ${a}t − 2, find dy/dx at t = ${b}.`, `${a}/${2*b}`,
      [`${2*b}/${a}`, `1/${2*b}`, a],
      `Divide dy/dt = ${a} by dx/dt = 2t, then substitute t = ${b}.`), [3, 2], [5, 3]),
    pair('horizontal-tangent', a => item(
      `For x = t + 1 and y = t² − ${a}t, when is the tangent horizontal?`, a/2, [a, -a/2, 0],
      `The denominator dx/dt equals 1. Set dy/dt = 2t − ${a} equal to zero.`), [8], [14]),
    pair('exponential-parameter', a => item(
      `For x = e^t and y = e^(${a}t), find dy/dx at t = 0.`, a, [`1/${a}`, a*a, 1],
      `At t = 0 the x derivative is 1 and the y derivative is ${a}. Their ratio is ${a}.`), [4], [7]),
  ),
  lesson(dc, 'dc05-01', 'First partial derivatives',
    pair('hold-y-fixed', (a, b) => item(
      `Evaluate ∂(x³y²)/∂x at (${a}, ${b}).`, 3*a*a*b*b, [2*a**3*b, 3*a*a*b, a**3*b*b],
      `Hold y fixed to obtain 3x²y². Substitute x = ${a} and y = ${b}.`), [2, 3], [4, 3]),
    pair('reciprocal-partial', (a, b) => item(
      `For f(x, y) = (x + ${a})/(y + ${b}), find fᵧ at (1, 0).`, `−${a+1}/${b*b}`,
      [`${a+1}/${b*b}`, `1/${b}`, `−${a+1}/${b}`],
      `Hold x fixed. The derivative in y is −(x + ${a})/(y + ${b})², so insert x = 1 and y = 0.`), [4, 3], [6, 5]),
    pair('exponential-partial', (a, b) => item(
      `For f(x, y) = e^(${a}x + ${b}y), find fᵧ at the origin.`, b, [a, a+b, 1],
      `The chain-rule factor for y is ${b}, and the exponential equals 1 at the origin.`), [2, 5], [4, 7]),
  ),
  lesson(ic, 'ic01-01', 'Antiderivatives and constants',
    pair('power-antiderivative', n => item(
      `Find the general antiderivative of ${n}x^${n-1}.`, `x^${n} + C`,
      [`${n}x^${n} + C`, `x^${n-1} + C`, `x^${n+1} + C`],
      `Raise the exponent to ${n} and divide the coefficient by ${n}. Include an arbitrary integration constant.`), [5], [8]),
    pair('initial-value-constant', (a, b) => item(
      `Suppose y′(x) = ${a}x and y(0) = ${b}. What is y(2)?`, 2*a+b, [2*a, a+b, 4*a+b],
      `Integrate to get y = (${a}/2)x² + C. The initial value sets C = ${b}. Evaluate at x = 2.`), [6, 5], [8, 7]),
    pair('antiderivative-linearity', (a, b) => item(
      `Find the general antiderivative of ${a} + ${b}x.`, `${a}x + ${b/2}x² + C`,
      [`${a} + ${b}x² + C`, `${a}x + ${b}x² + C`, `${a}x² + ${b}x + C`],
      `Integrate each term separately: the constant gives ${a}x and the linear term gives ${b/2}x².`), [3, 8], [5, 12]),
  ),
  lesson(ic, 'ic02-01', 'Substitution method',
    pair('substitution-changed-bounds', a => item(
      `Evaluate ∫₀¹ 2x/(${a} + x²) dx.`, `ln(${a+1}/${a})`,
      [`ln(${a+1})`, `1/${a+1}`, `ln(${a}/${a+1})`],
      `With u = ${a} + x², du = 2x dx. The new limits are ${a} and ${a+1}, so integrate 1/u between them.`), [2], [4]),
    pair('trigonometric-composite', (a, n) => item(
      `Find ∫ ${a} cos(${a}x) sin^${n}(${a}x) dx.`, `sin^${n+1}(${a}x)/${n+1} + C`,
      [`sin^${n}(${a}x)/${n} + C`, `sin^${n+1}(${a}x) + C`, `−sin^${n+1}(${a}x)/${n+1} + C`],
      `Let u = sin(${a}x). The remaining factor ${a}cos(${a}x) dx is du, leaving the power integral of u^${n}.`), [2, 3], [4, 5]),
    pair('exponential-composite', b => item(
      `Find ∫ 2x e^(x² + ${b}) dx.`, `e^(x² + ${b}) + C`,
      [`2x e^(x² + ${b}) + C`, `x² e^${b} + C`, `−e^(x² + ${b}) + C`],
      `Let u = x² + ${b}, so du = 2x dx. Integrate e^u and substitute back.`), [2], [4]),
  ),
  lesson(ic, 'ic03-02', 'p-test at infinity',
    pair('threshold-for-integer-exponent', a => item(
      `What is the smallest integer n for which ∫₁^∞ 1/x^(n − ${a}) dx converges?`, a+2, [a+1, a, a+3],
      `The effective exponent n − ${a} must exceed 1. The first allowed integer is ${a+2}.`), [3], [6]),
    {
      id: 'evaluate-convergent-tail',
      variants: [
        item('Evaluate the integral of 1/x² from x = 4 to infinity.', '1/4', ['1/16', '−1/4', 'Diverges'],
          'The primitive −1/x tends to 0; subtract its value of −1/4 at the lower endpoint.'),
        item('Evaluate the integral of 2/x³ from x = 3 to infinity.', '1/9', ['2/9', '−1/9', 'Diverges'],
          'The primitive −1/x² tends to 0; subtract its value of −1/9 at the lower endpoint.'),
      ],
    },
    {
      id: 'compare-leading-powers',
      variants: [
        item('Use limit comparison to classify ∫₁^∞ x²/(1 + x⁴) dx.', 'Converges by comparison with 1/x²',
          ['Diverges by comparison with 1/x²', 'Diverges by comparison with 1/x', 'Converges by comparison with x²'],
          'The ratio to 1/x² is x⁴/(1 + x⁴), with limit 1. The p-integral with p = 2 converges.'),
        item('Use limit comparison to classify ∫₁^∞ x³/(1 + x⁴) dx.', 'Diverges by comparison with 1/x',
          ['Converges by comparison with 1/x', 'Converges by comparison with 1/x²', 'Diverges by comparison with 1/x³'],
          'The ratio to 1/x is x⁴/(1 + x⁴), with limit 1. The p-integral with p = 1 diverges.'),
      ],
    },
  ),
  lesson(ic, 'ic04-01', 'Area between curves',
    pair('linear-gap', (a, b) => item(
      `Find the area between y = ${a}x and y = 0 on [0, ${b}].`, a*b*b/2, [a*b, a*b*b, b*b/2],
      `The line is above the axis on this interval. Integrate the height ${a}x from 0 to ${b}.`), [4, 3], [6, 4]),
    pair('quadratic-gap', a => item(
      `Find the area between y = ${a*a} and y = x² on [0, ${a}].`, 2*a**3/3, [a**3, a**3/3, 4*a**3/3],
      `The upper curve is y = ${a*a}. Integrate ${a*a} − x² to get ${a*a}x − x³/3 and evaluate the endpoints.`), [3], [6]),
    pair('split-at-intersection', a => item(
      `Find the total geometric area between y = x − ${a} and the x-axis on [0, ${2*a}].`, a*a, [0, 2*a*a, a*a/2],
      `Split at x = ${a}. On each side there is a triangle with base and height ${a}. Add their unsigned areas.`), [4], [7]),
  ),
  lesson(ic, 'ic05-01', 'Rectangular double integrals',
    pair('separable-product', (a, b) => item(
      `Evaluate ∫₀^${a} ∫₀^${b} xy dy dx.`, a*a*b*b/4, [a*b, a*a*b*b/2, a*a*b*b],
      `Integrate y to get ${b*b/2}x. Integrating x over [0, ${a}] contributes the factor ${a*a/2}.`), [4, 6], [6, 8]),
    pair('constant-over-shifted-rectangle', (k, a, b) => item(
      `Integrate the constant ${k} over the rectangle 1 ≤ x ≤ ${a+1}, 2 ≤ y ≤ ${b+2}.`, k*a*b,
      [a*b, k*(a+b), k*(a+1)*(b+2)],
      `The side lengths are ${a} and ${b}. Multiply their product by the constant integrand ${k}.`), [3, 4, 7], [4, 5, 8]),
    pair('sum-over-rectangle', (a, b, c) => {
      const xTerm = b*a*a/2;
      const yTerm = a*c*b*b/2;
      return item(`Evaluate ∫₀^${a} ∫₀^${b} (x + ${c}y) dy dx.`, xTerm+yTerm, [xTerm, yTerm, a*b*(a+c*b)],
        `Integrate the x contribution over the rectangle to get ${xTerm}; the ${c}y contribution gives ${yTerm}.`);
    }, [2, 4, 3], [4, 6, 2]),
  ),
];
