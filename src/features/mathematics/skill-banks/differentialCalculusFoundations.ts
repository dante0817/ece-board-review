import { check, exercise as q } from './calculusCoverage';

export const differentialCalculusFoundations = [
  check('dc01-02',
    q('factor-a-difference-of-cubes', n => [
      'Evaluate the limit of (x³ − ' + n**3 + ')/(x − ' + n + ') as x approaches ' + n + '.', 3*n*n,
      [n*n, 2*n*n, n**3+1], `Since ${n**3} = ${n}³, factor out x − ${n}. The remaining x² + ${n}x + ${n*n} tends to ${3*n*n}.`]),
    q('clear-complex-fraction', n => [
      'Find the limit of (1/x − 1/' + n + ')/(x − ' + n + ') as x approaches ' + n + '.', '−1/' + n*n,
      ['1/' + n*n, '−1/' + n, 0], `Combine the reciprocals and cancel x − ${n} for nearby x. The quotient becomes −1/(${n}x), which tends to −1/${n*n}.`]),
    q('direct-substitution', n => [
      'Find lim as x → ' + n + ' of (x² + 3)/(x + 1).', (n*n+3) + '/' + (n+1),
      [n+1, n*n+3, (n*n+3) + '/' + (n+2)], 'The denominator stays nonzero at the limit point, so evaluate numerator and denominator there.']),
  ),
  check('dc01-03',
    q('left-sign-at-jump', n => [
      'Find the left-hand limit at x = ' + n + ' of |x − ' + n + '|/(x − ' + n + ').', -1,
      [1, 0, 'Does not exist'], `For x < ${n}, the absolute value turns x − ${n} into its negative. Dividing by x − ${n} gives −1.`],
      ['Find the right-hand limit at x = 5 of |−2(x − 5)|/(x − 5).', 2, [-2, 0, 'Does not exist'], 'To the right of 5, the numerator is 2(x − 5). Cancelling gives 2.']),
    q('one-sided-vertical-asymptote', n => [
      'What does 4/(x − ' + n + ') approach as x tends to ' + n + ' from the right?', '+∞',
      ['−∞', 0, 4], 'The numerator is positive and the denominator approaches zero through positive values.'],
      ['What does −6/(x − 5) approach as x tends to 5 from the right?', '−∞', ['+∞', 0, -6], 'The numerator is negative and the denominator tends to zero through positive values.']),
    q('mismatch-prevents-two-sided-limit', () =>
      ["At a point the left limit of g is 2 and the right limit is 5. What is the two-sided limit?", "Does not exist", ["2", "5", "3.5"], "A two-sided limit requires equal left and right limits."],
      ["At x=1 the left and right limits of g are both 6, but g(1)=−2. What is the two-sided limit?", "6", ["−2", "4", "Does not exist"], "The matching one-sided limits give 6. The isolated function value does not change that limit."]),
  ),
  check('dc01-04',
    q('linear-to-constant-join', n => [
      'At x = ' + n + ', a function changes from 4x − 3 on the left to a constant c on and to the right of the join. Find c for continuity.',
      4*n-3, [4*n, n-3, 4*n+3], `The left limit is 4·${n} − 3 = ${4*n-3}. Match the value c to that limit.`]),
    q('repair-a-hole', n => [
      'For x ≠ ' + n + ', f(x) = (x² − ' + n*n + ')/(x − ' + n + '). Which f(' + n + ') fills the hole?',
      2*n, [n, 0, 3*n], `For x ≠ ${n}, cancel x − ${n}, leaving x + ${n}. Its limit ${2*n} fills the hole.`], undefined, [4, 9]),
    q('classify-missing-value', n => [
      'A function is undefined at x = ' + n + ', but both one-sided limits equal ' + (n+4) + '. How can it be made continuous there?',
      'Define the value to be ' + (n+4), ['Define the value to be ' + n, 'Define the value to be 0', 'No single value can repair it'],
      'The missing value is removable because the two sides approach the same finite number.']),
  ),
  check('dc01-05',
    q('one-radical-conjugate', n => {
      const root = n + 4;
      return [
        `Evaluate the limit of (√(x + ${root*root-1}) − ${root})/(x − 1) as x → 1.`, `1/${2*root}`,
        [`1/${root}`, `1/${root*root}`, 0],
        `Multiplying by the conjugate cancels x − 1, giving 1/(√(x + ${root*root-1}) + ${root}). At x = 1 the denominator tends to ${2*root}.`,
      ];
    }),
    q('reciprocal-root-difference', n => [
      'What is the limit of (1/√x − 1/' + n + ')/(x − ' + n*n + ') as x approaches ' + n*n + '?', '−1/' + (2*n**3),
      ['1/' + (2*n**3), '−1/' + (2*n), '−1/' + n**3], `Combining the reciprocals and multiplying by the conjugate leaves −1/[${n}√x(√x + ${n})] after cancellation. Its limit is −1/${2*n**3}.`]),
    q('two-radicals-at-zero', n => [
      'Find lim as x → 0 of (√(' + n + ' + x) − √(' + n + ' − x))/x.', '1/√' + n,
      ['1/(2√' + n + ')', '√' + n, 0], `Multiplying by the conjugate gives 2/[√(${n} + x) + √(${n} − x)]. Letting x approach zero gives 1/√${n}.`]),
  ),
  check('dc01-06',
    q('scaled-sine-limit', n => [
      'Evaluate lim as x → 0 of sin(' + (n+4) + 'x)/(2x), with radian inputs.', (n+4) + '/2',
      ['2/' + (n+4), 1, n+4], `Factor out ${n+4}/2 and apply sin u/u → 1 with u = ${n+4}x.`]),
    q('scaled-cosine-defect', n => [
      'Evaluate lim as x → 0 of [1 − cos(' + (n+3) + 'x)]/x².', (n+3)**2 + '/2',
      [(n+3) + '/2', (n+3)**2, 1], 'Use the cosine-defect limit 1/2 and the squared scaling factor.']),
    q('ratio-of-two-small-angle-functions', n => [
      'Evaluate lim as x → 0 of tan(' + n + 'x)/sin(9x).', n + '/9',
      ['9/' + n, 1, 0], `Write the ratio as (${n}/9) · [tan(${n}x)/(${n}x)] · [9x/sin(9x)]. Both bracketed factors tend to 1, so the limit is ${n}/9.`]),
  ),
  check('dc01-07',
    q('bound-a-power-times-oscillation', () =>
      ['Find the limit as x approaches 2 of (x² − 4)cos(1/(x − 2)).', 0, [1, 4, 'Does not exist'], 'The magnitude is at most |x² − 4|, which tends to zero.'],
      ['Does sin(4/x) have a limit as x approaches 0?', 'No. It continues to attain both −1 and 1 arbitrarily near 0.', ['Yes. Its limit is 0.', 'Yes. Its limit is 1.', 'No. Its magnitude grows without bound.'], 'As x tends to zero through positive values, 4/x passes infinitely many maxima and minima of sine. Boundedness alone gives no limit.']),
    q('limit-after-an-offset', n => [
      'Find the limit of ' + n + ' + x² sin(1/x²) as x approaches 0.', n,
      [0, n+1, n-1], 'The oscillating correction has absolute value at most x².'], undefined, [7, 12]),
    q('choose-a-valid-error-bound', n => [
      'Which is a valid magnitude bound for ' + n + 'x sin(1/x) for all nonzero real x?', n + '|x|',
      [n + 'x', '−' + n + '|x|', '0'], 'Use |sin u| ≤ 1 and take the absolute value of the prefactor.']),
  ),
  check('dc01-08',
    q('leading-coefficient-ratio', n => [
      'Find lim as x → ∞ of (' + n + 'x⁴ − 2)/(5x⁴ + 7x).', n + '/5',
      ['5/' + n, 0, n], 'Divide through by x⁴. Only the two leading coefficients survive.']),
    q('higher-degree-denominator', () =>
      ["Find the horizontal asymptote of y = (2x² + 4)/(x³ + 1).", "y = 0", ["y = 2", "y = 4", "There is no horizontal asymptote"], "The denominator degree is larger, making the ratio tend to zero at both ends."],
      ["Find the horizontal asymptote of y=(3x³+4)/(2x³+1).", "y = 3/2", ["y = 0", "y = 2/3", "x = 3/2"], "Divide both parts by x³. The lower powers vanish at infinity and the ratio tends to 3/2."]),
    q('improper-rational-slant', n => [
      'Find the slant asymptote of y = (x² + ' + n + 'x + 1)/x.', 'y = x + ' + n,
      ['y = ' + n, 'y = x', 'y = ' + n + 'x + 1'], 'Divide by x. The remainder 1/x tends to zero.']),
  ),
  check('dc01-09',
    q('zero-over-zero-exponential', n => [
      `Use L’Hôpital’s rule to evaluate the limit of (e^(${n+3}x) − 1)/(4x) as x → 0.`, `${n+3}/4`,
      [n+3, `4/${n+3}`, 0],
      `The form is 0/0. The derivative ratio is ${n+3}e^(${n+3}x)/4, which tends to ${n+3}/4.`]),
    q('infinity-over-infinity', () =>
      ["Use L’Hôpital’s rule to find lim as x → ∞ of ln x/x^2.", "0", ["1", "2", "∞"], "Differentiating numerator and denominator gives (1/x)/(2x^1) = 1/(2x^2), which tends to zero."],
      ["Use L’Hôpital’s rule to find lim as x → ∞ of ln(x²)/ln x.", "2", ["0", "1", "+∞"], "Both logarithms tend to infinity. The ratio of derivatives is (2/x)/(1/x)=2."]),
    q('nonindeterminate-form', n => [
      'For x → 0⁺, decide whether to apply L’Hôpital directly to (' + n + ' + sin x)/x.',
      'No. It is a nonzero constant over 0⁺.', ['Yes. It has form 0/0.', 'Yes. It has form ∞/∞.', 'Yes. Any quotient with denominator 0 qualifies.'],
      'The numerator tends to a positive constant. The quotient tends to +∞ without producing an indeterminate form.'],
      ['May L’Hôpital’s rule be applied directly to (cos x − 1)/x as x approaches 0?', 'Yes. The form is 0/0 and the derivative ratio has a limit.', ['No. The numerator tends to a nonzero constant.', 'Yes. The form is ∞/∞.', 'No. The derivative of the denominator is zero.'], 'Both terms tend to zero and the denominator derivative is 1. The derivative ratio −sin x tends to zero.']),
  ),
  check('dc02-01',
    q('differentiate-a-monomial', n => [
      'Differentiate ' + (n+1) + 'x⁴ with respect to x.', 4*(n+1) + 'x³',
      [(n+1) + 'x³', 4*(n+1) + 'x⁴', (n+1) + 'x⁵'], 'Multiply the coefficient by 4 and decrease the exponent to 3.']),
    q('negative-power-at-point', n => [
      'Find the derivative of x^(' + (-n) + ') at x = 1.', -n,
      [n, 1, -(n+1)], `The power rule gives −${n}x^(${-n-1}), whose value at x = 1 is −${n}.`], undefined, [5, 8]),
    q('difference-quotient-at-a-point', n => [
      'For f(x)=x², evaluate the limit of [f(' + n + ' + h) − f(' + n + ')]/h as h → 0.',
      2*n, [n, n*n+1, 0], `Expand (${n} + h)² and subtract ${n*n}. Dividing by h leaves ${2*n} + h, which tends to ${2*n}.`], undefined, [6, 10]),
  ),
  check('dc02-03',
    q('ellipse-branch-slope', n => [
      'Find y′ at (1,1) on ' + n + 'x² + 5y² = ' + (n+5) + '.', '−' + n + '/5',
      [n + '/5', '−5/' + n, 0], `Implicit differentiation gives ${2*n}x + 10y·y′ = 0. Substituting (1, 1) gives y′ = −${n}/5.`]),
    q('implicit-product', n => [
      'On xy + y² = ' + (3*n+n*n) + ', find y′ at (3,' + n + ').', '−' + n + '/' + (3+2*n),
      [n + '/' + (3+2*n), '−' + n + '/3', '−' + n + '/' + (3+n)], `Implicit differentiation gives y + (x + 2y)y′ = 0, so y′ = −y/(x + 2y). At (3, ${n}), this is −${n}/(3 + 2 × ${n}) = −${n}/${3+2*n}.`]),
    q('implicit-exponential-chain', n => [
      'For e^y + ' + n + 'x = 1, find dy/dx at (0,0).', -n,
      [n, 0, -1], `Differentiate to get e^y y′ + ${n} = 0. At (0, 0), e^y = 1 and y′ = −${n}.`], undefined, [9, 4]),
  ),
  check('dc02-04',
    q('related-area-rate', n => [
      'A circle has radius ' + n + ' cm increasing at 5 cm/s. What is dA/dt in cm²/s?', 10*n + 'π',
      [5*n + 'π', 10*n*n + 'π', 5 + 'π'], 'Differentiate A = πr² with respect to time to obtain 2πr·dr/dt.']),
    q('fixed-ladder-rate', n => [
      'A fixed-length ladder has horizontal foot distance ' + (3*n) + ' m and top height ' + (4*n) + ' m. The foot moves outward at 2 m/s. Find the signed height rate.',
      '−3/2 m/s', ['3/2 m/s', '−8/3 m/s', '−2 m/s'], 'The constant length gives x·dx/dt + y·dy/dt = 0. Substitute x/y = 3/4.'],
      ['A fixed-length ladder leans against a vertical wall. Its foot is 8 m from the wall, and its top is 15 m high. The foot moves toward the wall at 3 m/s. Find the signed height rate.', '8/5 m/s', ['−8/5 m/s', '45/8 m/s', '3 m/s'], 'Write x for the foot distance and y for the height. Differentiating x²+y² = constant gives dy/dt = −(8/15)(−3) = 8/5 m/s.']),
    q('optimize-quadratic-revenue', n => [
      'For x ≥ 0, what input maximizes R(x) = ' + (8*n) + 'x − 4x²?', n,
      [2*n, 4*n, 0], `The derivative ${8*n} − 8x is zero at x = ${n}. Since the quadratic is concave down, this feasible stationary point is its maximum.`], undefined, [8, 12]),
  ),
  check('dc02-05',
    q('exponential-inner-derivative', n => [
      'Find the slope at x = 0 of y = e^(' + n + 'x + x²).', n,
      [0, 1, n+2], `The exponential is 1 at zero and the derivative of its exponent is ${n} + 2x, which equals ${n} there.`], undefined, [6, 5]),
    q('logarithmic-composite', n => [
      'Find the derivative of ln(' + n + ' + x²) at x = 2.', '4/' + (n+4),
      ['2/' + (n+4), '1/' + (n+4), '4/' + n], 'For a positive inner function, divide its derivative 2x by its value.']),
    q('logarithmic-differentiation-ratio', n => [
      'For x > 0, find y′/y if y = x^' + n + ' e^(−4x).', n + '/x − 4',
      [n + '/x + 4', '−4', n + 'x − 4'], `Since x > 0, ln y = ${n} ln x − 4x. Differentiate to obtain y′/y = ${n}/x − 4.`]),
  ),
  check('dc02-06',
    q('inverse-tangent-at-origin', n => [
      'Find the derivative at x = 0 of arctan(' + (n+4) + 'x).', n+4,
      [0, 1, '1/' + (n+4)], `The chain factor is ${n+4}. At zero, the denominator 1 + (${n+4}x)² equals 1.`]),
    q('inverse-sine-chain', n => {
      const scale = n + 3;
      return [
        `Differentiate arcsin((x − 1)/${scale}) on |x − 1| < ${scale}.`, `1/√(${scale*scale} − (x − 1)²)`,
        [`1/√(${scale*scale} + (x − 1)²)`, `−1/√(${scale*scale} − (x − 1)²)`, `${scale}/√(${scale*scale} − (x − 1)²)`],
        `Use u′/√(1 − u²) with u = (x − 1)/${scale} and u′ = 1/${scale}. Simplifying gives 1/√(${scale*scale} − (x − 1)²).`,
      ];
    }),
    q('inverse-cosine-sign', n => [
      'Evaluate the derivative of arccos(x/' + n + ') at x = 0.', '−1/' + n,
      ['1/' + n, -n, 0], `The derivative of arccos u at u = 0 is −1. Multiply it by the inner derivative 1/${n}.`]),
  ),
  check('dc02-07',
    q('point-slope-from-function', n => [
      'At x = 0, what is the tangent line to y = x² + ' + n + 'x + 5?', 'y = ' + n + 'x + 5',
      ['y = ' + n + 'x', 'y = 5x + ' + n, 'y = 5'], `At x = 0, the value is 5 and the slope is ${n}, so y = ${n}x + 5.`]),
    q('line-value-near-base', n => [
      'A tangent line has slope ' + n + ' at (4,7). What does it predict at x = 4.5?', 7+n/2,
      [7, 7+n, 7-n/2], 'Multiply the slope by the change 0.5 and add the base height.']),
    q('recover-base-slope', n => [
      'A tangent model at a = 1 is L(x) = 8 − ' + n + '(x − 1). What is f′(1)?', -n,
      [n, 8, 0], 'The coefficient of x − a is the derivative at the base point.'], undefined, [7, 4]),
  ),
  check('dc02-08',
    q('first-derivative-sign-change', n => [
      'The function f is continuous at x = ' + n + '. Its derivative is positive just to the left and negative just to the right. Classify that point.',
      'Local maximum', ['Local minimum', 'Neither', 'A discontinuity'], 'The function increases into the point and decreases after it.'],
      ['Suppose f is continuous at x = −4. Its derivative is negative just to the left and positive just to the right. Classify the point.', 'Local minimum', ['Local maximum', 'Neither', 'A jump discontinuity'], 'The function decreases into the point and increases after it. Continuity connects the two sides at the minimum.']),
    q('second-derivative-minimum', n => [
      'Given f′(4) = 0 and f″(4) = ' + n + ', what does the second-derivative test show?',
      'Local minimum', ['Local maximum', 'Inconclusive', 'Vertical tangent'], 'Positive second derivative at a stationary point gives a strict local minimum when this test applies.'],
      ['Given f′(−2) = 0 and f″(−2) = −4, what does the second-derivative test establish?', 'Local maximum', ['Local minimum', 'Inconclusive', 'Vertical tangent'], 'The stationary point has negative second derivative, so it is a strict local maximum.']),
    q('second-test-inconclusive-example', n => [
      'If f(x) = (x − ' + n + ')⁴, what happens at x = ' + n + '?',
      'Local minimum even though the second-derivative test is inconclusive',
      ['Local maximum', 'Neither extremum', 'The second-derivative test proves a maximum'],
      `The function is nonnegative and vanishes only at x = ${n}, so it has a local minimum there. Its second derivative is zero at that point.`],
      ['At x = −6, f(x) = (x + 6)³ has f′ = f″ = 0. What happens there?', 'Neither a maximum nor a minimum', ['Strict local minimum', 'Strict local maximum', 'The function is discontinuous'], 'The cubic is negative just to the left and positive just to the right of its zero. The flat tangent does not give an extremum.']),
  ),
  check('dc02-09',
    q('signed-output-error', n => [
      'If f′(a) = ' + n + ' and Δx = −0.05, estimate Δy.', -n/20,
      [n/20, -n, 0.05], 'The first-order signed change is the product of the slope and the signed input change.']),
    q('relative-error-of-a-power', n => [
      'If y = x^' + n + ' and the relative input error is 1%, estimate the relative output error.', n + '%',
      ['1%', (n*n) + '%', (n+1) + '%'], `For y = x^${n}, Δy/y ≈ ${n}·Δx/x. An input error of 1% gives an estimated output error of ${n}%.`]),
    q('absolute-error-from-differential', n => [
      'At a point where f′ = −' + (n+4) + ', the input error has magnitude at most 0.01. Estimate the maximum output error magnitude.',
      (n+4)/100, [-(n+4)/100, (n+4)/10, 0.01], 'Take the magnitude of the local slope and multiply by the input error bound.']),
  ),
];
