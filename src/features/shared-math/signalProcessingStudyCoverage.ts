import { lessonCoverage } from '../mathematics/skill-banks/lessonCoverage';
import { item } from '../mathematics/skill-banks/types';
import { studyTimedForms } from '../mathematics/studyTimedForms';
import { SHARED_MATH_LESSONS } from './sharedMathContent';

const track = 'signal-processing-math';
const transform = 'shared-math-z-transforms';
const convolution = 'shared-math-convolution';
const correlation = 'shared-math-correlation';
const check = lessonCoverage(track, SHARED_MATH_LESSONS.filter(entry => entry.competency.track === track)
  .map(({ competency, lesson }) => ({ id: lesson.id, moduleId: competency.id, title: lesson.title })));

export const signalProcessingLessonChecks = [
  check(transform,
    { id: 'advance-factor', variants: [
      item('Given the bilateral Z-transform X(z) of x[n], find the transform of x[n + 3] where both transforms converge.',
        'z³X(z)', ['z⁻³X(z)', 'X(z + 3)', '3X(z)'],
        'Set m = n + 3 in the sum. Then z⁻ⁿ = z³z⁻ᵐ, so the result is z³X(z).'),
      item('If v[n] = 2x[n + 5], how is its bilateral Z-transform V(z) related to X(z) on their common region of convergence?',
        '2z⁵X(z)', ['2z⁻⁵X(z)', 'z⁵X(z)', '2X(z⁵)'],
        'Writing m = n + 5 gives z⁻ⁿ = z⁵z⁻ᵐ. The amplitude doubles every term, giving V(z) = 2z⁵X(z).'),
    ] },
    { id: 'causal-series-sample', variants: [
      item('A causal sequence has X(z) = 3/(1 − 2z⁻¹) for |z| > 2. Find x[2].',
        '12', ['6', '4', '24'],
        'Expand as 3(1 + 2z⁻¹ + 4z⁻² + …). The coefficient of z⁻² is x[2] = 3(4) = 12.'),
      item('For X(z) = 5/(1 + 2z⁻¹) with |z| > 2, find the sample x[3].',
        '-40', ['40', '20', '-8'],
        'The geometric ratio is −2z⁻¹, so x[3] is the coefficient 5(−2)³ = −40.'),
    ] },
    { id: 'two-sided-convergence', variants: [
      item('Let u be the unit step. Find the common region of convergence of the bilateral Z-transforms of (1/3)ⁿu[n] and −3ⁿu[−n−1].',
        '1/3 < |z| < 3', ['|z| > 3', '|z| < 1/3', '1/3 ≤ |z| ≤ 3'],
        'The right-sided series requires |z| > 1/3 and the left-sided series requires |z| < 3. Both converge only for 1/3 < |z| < 3.'),
      item('For x[n] = (−2)ⁿu[n] − 5ⁿu[−n−1], where u is the unit step, which values of |z| give a convergent bilateral Z-transform?',
        '2 < |z| < 5', ['|z| > 5', '|z| < 2', '1/2 < |z| < 5'],
        'The right-sided term requires |z| > |−2| = 2. The left-sided term requires |z| < 5. The intersection is 2 < |z| < 5.'),
    ] },
  ),
  check(convolution,
    { id: 'opposite-shifts-collision', variants: [
      item('If x[n] = δ[n] + 3δ[n−2] and h[n] = 4δ[n] − δ[n−2], find their linear convolution at n = 2.',
        '11', ['13', '12', '-3'],
        'Only the index pairs (0, 2) and (2, 0) contribute. Their products sum to 1(−1) + 3(4) = 11.'),
      item('For x[n] = 2δ[n] − 5δ[n−3] and h[n] = 3δ[n] + 4δ[n−3], find (x ∗ h)[3].',
        '-7', ['23', '-20', '-15'],
        'Exactly one factor in each contributing product is delayed by three samples. The sum is 2(4) + (−5)(3) = −7.'),
    ] },
    { id: 'sum-of-output-samples', variants: [
      item('Two finite sequences have signed sample sums 3 and −4. What is the signed sum of all samples of their linear convolution?',
        '-12', ['12', '-1', '7'],
        'Every pairwise product occurs once in the total, so the sums multiply to give 3(−4) = −12.'),
      item('A finite input has sample sum 5. Its linear convolution with a finite impulse response h has sample sum −20. Find the sum of the taps of h.',
        '-4', ['-100', '4', '-15'],
        'The output sum equals 5 times the tap sum. Dividing −20 by 5 gives −4.'),
    ] },
    { id: 'recover-tap-from-step', variants: [
      item('A causal FIR filter initially at rest has unit-step response y[0] = 2 and y[1] = 5. Find its tap h[1].',
        '3', ['5', '7', '-3'],
        'The step response accumulates the taps, so h[1] = y[1] − y[0] = 5 − 2 = 3.'),
      item('A causal FIR filter initially at rest responds to 2u[n], twice the unit step, with y[1] = 8 and y[2] = 2. What is h[2]?',
        '-3', ['-6', '3', '1'],
        'Each new tap contributes twice its value. Thus h[2] = (y[2] − y[1])/2 = (2 − 8)/2 = −3.'),
    ] },
  ),
  check(correlation,
    { id: 'negative-lag-overlap', variants: [
      item('Real sequences x = [2, 3] and y = [1, 4] start at index 0 and are zero elsewhere. Find rₓᵧ[−1] using rₓᵧ[ℓ] = Σₙ x[n]y[n−ℓ].',
        '8', ['3', '14', '12'],
        'At lag −1 the second factor is y[n+1]. Only n = 0 contributes, giving x[0]y[1] = 2(4) = 8.'),
      item('Real sequences x = [3, −2, 1] and y = [2, 4, 5] start at index 0 and are zero elsewhere. Using rₓᵧ[ℓ] = Σₙ x[n]y[n−ℓ], find rₓᵧ[−1].',
        '2', ['0', '12', '22'],
        'Use y[n+1]. The samples at n = 0 and 1 give 3(4) + (−2)(5) = 2.'),
    ] },
    { id: 'complex-autocorrelation-sign', variants: [
      item('Only x[0] = 2 and x[1] = 3i are nonzero. Find rₓₓ[1] for rₓₓ[ℓ] = Σₙ x[n]x*[n−ℓ].',
        '6i', ['−6i', '13', '0'],
        'Only n = 1 contributes. Conjugating x[0] leaves it unchanged, so the product is (3i)(2) = 6i.'),
      item('Only x[0] = 1 + i and x[1] = 5 are nonzero. Using rₓₓ[ℓ] = Σₙ x[n]x*[n−ℓ], find rₓₓ[1].',
        '5 − 5i', ['5 + 5i', '−5 + 5i', '27'],
        'The sole product is x[1] times the conjugate of x[0]. This gives 5(1 − i) = 5 − 5i.'),
    ] },
    { id: 'autocorrelation-bound', variants: [
      item('A finite-energy sequence has unnormalized rₓₓ[0] = 13. What upper bound does Cauchy–Schwarz give for |rₓₓ[4]|?',
        '13', ['√13', '169', '1'],
        'Shifting preserves the energy 13, so both factors have norm √13. Their norm product bounds the magnitude by √13·√13 = 13.'),
      item('A sequence has norm ‖x‖₂ = 5. What bound does Cauchy–Schwarz give for the magnitude of its unnormalized autocorrelation at lag −3?',
        '25', ['5', '10', '1'],
        'Both x and its shift have norm 5. The magnitude of their inner product is at most 5·5 = 25.'),
    ] },
  ),
];

export const SP_TIMED_FORMS = studyTimedForms(track, 'sp', id => id, [
  [
    [transform, 'left-sided-inverse', 'Inverse Z-transform', 'The bilateral X(z) = 1/(1 − 3z⁻¹) has ROC |z| < 3. Find x[−2].', '-1/9', ['1/9', -9, 0], 'On the interior ROC the sequence is −3ⁿu[−n−1]. At n = −2 its value is −1/9.'],
    [transform, 'first-sample-from-repeated-pole', 'Series inversion', 'For X(z) = 1/(1 − 0.5z⁻¹)², |z| > 0.5, what is x[2]?', 0.75, [0.25, 0.5, 1.5], 'Expanding the squared geometric series gives coefficient (n + 1)(0.5)ⁿ at z⁻ⁿ. At n = 2 this is 3(0.5)² = 0.75.'],
    [transform, 'finite-z-evaluation', 'Finite Z-transforms', 'A sequence is zero except x[−1] = 2, x[0] = −1, and x[2] = 8. Evaluate its bilateral transform at z = 2.', 5, [3, 4, 11], 'The sample at −1 contributes 2z. At z = 2 the sum is 2(2) − 1 + 8/2² = 5.'],
    [convolution, 'short-filter-signed-overlap', 'Linear convolution', 'Sequences x = [1, −3, 2] and h = [2, 5, −1] start at index 0 and are zero elsewhere. Find (x ∗ h)[2].', -12, [12, -15, 3], 'At index 2 the sum is 1(−1) + (−3)(5) + 2(2) = −12.'],
    [convolution, 'sparse-filter-delay-sum', 'Impulse response', 'For a causal LTI filter with h[n] = 2δ[n] − δ[n−4], what output is produced by the input δ[n−2]?', '2δ[n−2] − δ[n−6]', ['2δ[n−2] − δ[n−4]', '2δ[n] − δ[n−6]', 'δ[n−2] − 2δ[n−6]'], 'The input shifts the entire impulse response by two samples. The impulses move from 0 and 4 to 2 and 6, keeping weights 2 and −1.'],
    [convolution, 'closed-form-step-level', 'Step response of a causal filter', 'A stable causal LTI system has impulse response h[n] = (1/4)ⁿu[n]. What value does its unit-step response approach?', '4/3', ['1/4', '3/4', '4'], 'The step response accumulates the impulse response, whose sum is 1/(1 − 1/4) = 4/3.'],
    [correlation, 'positive-lag-multi-overlap', 'Cross-correlation', 'Let x = [4, −1, 3] and y = [2, 5, 1] start at index 0 and are zero elsewhere. With rₓᵧ[ℓ] = Σ x[n]y[n−ℓ], find rₓᵧ[1].', 13, [-19, 8, 9], 'The matching products are x[1]y[0] plus x[2]y[1], giving −2 + 15 = 13.'],
    [correlation, 'conjugate-peak-at-zero', 'Complex cross-correlation', 'The only nonzero samples of x and y are x[0] = 2 + i and y[0] = 1 + 2i. Find rₓᵧ[0] using the conjugate of y.', '4 − 3i', ['4 + 3i', '5i', '2 − 4i'], 'Multiply (2 + i) by the template conjugate (1 − 2i) to obtain 4 − 3i.'],
    [correlation, 'lag-under-x-delay', 'Correlation and alignment', 'Using rₓᵧ[ℓ] = Σ x[n]y*[n−ℓ], an original trace x has a unique peak in |rₓᵧ[ℓ]| at ℓ = −2. If only x is delayed by 5 samples, where is the new peak?', 3, [-7, -3, 7], 'Delaying x by five shifts the whole correlation function five samples to the right. Its peak moves to −2 + 5 = 3.'],
    [correlation, 'energy-by-amplitude-squared', 'Autocorrelation energy', 'Using unnormalized autocorrelation, a sequence has rₓₓ[0] = 10. If v[n] = (2 − i)x[n], find rᵥᵥ[0].', 50, [20, 30, 100], 'The energy scales by |2 − i|² = 5 because the autocorrelation conjugates its second factor. Thus rᵥᵥ[0] = 5(10) = 50.'],
  ],
  [
    [transform, 'stable-two-pole-annulus', 'ROC and stability', 'A rational LTI transfer function has exactly two poles, at z = 0.2 and z = 1.8. Which listed ROC gives a BIBO-stable impulse response?', '0.2 < |z| < 1.8', ['|z| > 1.8', '|z| < 0.2', '|z| = 1'], 'The stable ROC must contain the whole unit circle and cannot contain any pole. Only 0.2 < |z| < 1.8 is a maximal pole-free annulus containing |z| = 1.'],
    [transform, 'geometric-delay-amplitude', 'Transform of a delayed sequence', 'Find the bilateral Z-transform of 7(0.4)^(n−3)u[n−3] for |z| > 0.4.', '7z⁻³/(1 − 0.4z⁻¹)', ['7z³/(1 − 0.4z⁻¹)', '7z⁻³/(1 + 0.4z⁻¹)', '7/(1 − 0.4z⁻³)'], 'The sequence is 7(0.4)ⁿu[n] shifted three samples later, introducing z⁻³.'],
    [transform, 'finite-combination-coefficient', 'Expansion coefficients', 'For a finite sequence with X(z) = (1 + 3z⁻¹)(2 − 4z⁻¹ + z⁻²), read off x[2].', -11, [11, -4, 6], 'The two terms of degree two in z⁻¹ have coefficients 1 and −12, which sum to −11.'],
    [convolution, 'support-offsets', 'Convolution support', 'For finite sequences, y = x ∗ h is a linear convolution. The first and last nonzero indices are −5 and 8 for y and −2 and 4 for h. Find the first and last nonzero indices of x.', '−3 and 4', ['−7 and 12', '−3 and 5', '−9 and 10'], 'Each output endpoint is one product of nonzero endpoint samples, so the endpoint indices add. Subtract those of h to get −5 − (−2) = −3 and 8 − 4 = 4.'],
    [convolution, 'cascade-two-tap-cancellation', 'Cascaded FIR filters', 'Two causal FIR stages have impulse-response samples [1, 4] and [1, −4], each starting at index 0 and zero elsewhere. What is the overall response at indices 0, 1 and 2?', '[1, 0, −16]', ['[1, 8, 16]', '[1, −16, 0]', '[0, 1, −16]'], 'Convolution gives 1(1) = 1, 1(−4) + 4(1) = 0 and 4(−4) = −16.'],
    [convolution, 'moving-average-step-sample', 'FIR step response', 'A causal 5-sample moving average has taps 1/5 at n = 0 through 4. If its input is 3u[n], what is y[2]?', '9/5', ['3/5', '6/5', '12/5'], 'At n = 2, the step has reached three taps, each contributing 3/5, for a total of 9/5.'],
    [convolution, 'identity-and-delay-difference', 'Linear convolution', 'For x[n] = u[n] and h[n] = δ[n] − δ[n−1], which output sequence results?', 'δ[n]', ['u[n]', 'δ[n−1]', '−δ[n]'], 'Subtract the one-sample delayed unit step from the original unit step. They differ only at n = 0.'],
    [correlation, 'reverse-and-conjugate-lag', 'Correlation symmetry', 'With rₓᵧ[ℓ] = Σ x[n]y*[n−ℓ], suppose rᵧₓ[4] = −2 − 6i. If v[n] = ix[n], find rᵥᵧ[−4].', '−6 − 2i', ['6 − 2i', '−6 + 2i', '−2 + 6i'], 'Reversing the lag and conjugating gives rₓᵧ[−4] = −2 + 6i. Scaling the first sequence multiplies this by i, giving i(−2 + 6i) = −6 − 2i.'],
    [correlation, 'inverted-template-match', 'Signed correlation peak', 'Let y = [2, −1, 2] start at index 0 and be zero elsewhere. Let x[n] = −3y[n−7]. What signed value does rₓᵧ[ℓ] = Σ x[n]y[n−ℓ] attain at ℓ = 7?', -27, [27, -9, -3], 'At the true delay, the sum is −3 times the template energy, giving −3(4 + 1 + 4) = −27.'],
    [correlation, 'disjoint-correlation-support', 'Finite correlation support', 'Real sequences x and y are positive on indices 2 through 5 and 0 through 1 respectively, and zero elsewhere. Using rₓᵧ[ℓ] = Σ x[n]y*[n−ℓ], which lag must yield zero?', 0, [1, 2, 5], 'To overlap x, the shifted template occupies [ℓ, ℓ + 1]. At zero lag [0, 1] misses [2, 5]. Each other listed lag gives at least one positive product.'],
  ],
]);
