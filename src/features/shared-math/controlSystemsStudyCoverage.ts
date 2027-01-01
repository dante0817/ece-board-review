import { lessonCoverage } from '../mathematics/skill-banks/lessonCoverage';
import { item } from '../mathematics/skill-banks/types';
import { studyTimedForms } from '../mathematics/studyTimedForms';
import { SHARED_MATH_LESSONS } from './sharedMathContent';

const track = 'control-systems-math';
const poles = 'shared-math-poles-zeros';
const transient = 'shared-math-transient-response';
const blocks = 'shared-math-block-and-signal-flow';
const check = lessonCoverage(track, SHARED_MATH_LESSONS.filter(entry => entry.competency.track === track)
  .map(({ competency, lesson }) => ({ id: lesson.id, moduleId: competency.id, title: lesson.title })));

export const controlSystemsLessonChecks = [
  check(poles,
    { id: 'pole-after-cancellation', variants: [
      item('After simplifying H(s) = (s − 2)/[(s − 2)(s + 3)], what is the remaining input-output pole?',
        '-3', ['2', '3', '-2'],
        'Cancel the common factor s − 2. The reduced denominator s + 3 vanishes at s = −3.'),
      item('Which pole remains in H(s) = (s + 5)/[(s + 5)²(s + 2)] with multiplicity reduced from two to one?',
        '-5', ['-2', '5', '2'],
        'Only one factor s + 5 cancels. The reduced denominator (s + 5)(s + 2) still has a simple root at −5.'),
    ] },
    { id: 'loop-gain-pole-movement', variants: [
      item('The forward transfer is G(s) = 3/(s + 2). Find the closed-loop pole with negative unity feedback.',
        '-5', ['1', '-2', '5'],
        'With negative unity feedback, G/(1 + G) = 3/(s + 2 + 3). The denominator vanishes at s = −5.'),
      item('For negative unity feedback with G(s) = K/(s + 2), what gain K places the closed-loop pole at −7?',
        '5', ['9', '-5', '7'],
        'The denominator of G/(1 + G) is s + 2 + K. Substitution gives −7 + 2 + K = 0, so K = 5.'),
    ] },
    { id: 'imaginary-axis-bibo', variants: [
      item('A causal continuous-time system has H(s) = 1/[(s + 2)(s² + 16)]. Which poles prevent BIBO stability?',
        '±4i only', ['−2 only', '−2 and ±4i', 'None of the poles'],
        'The poles are −2 and ±4i. Only the pair on the imaginary axis fails the requirement that every pole have a strictly negative real part.'),
      item('For real a, a causal continuous-time system has H(s) = 1/[(s + a)² + 25]. Which condition is necessary and sufficient for BIBO stability?',
        'a > 0', ['a ≥ 0', 'a < 0', 'a = 0'],
        'The poles are −a ± 5i. Both must lie strictly left of the imaginary axis, so −a < 0 and a > 0. Equality leaves undamped poles.'),
    ] },
  ),
  check(transient,
    { id: 'initial-deviation', variants: [
      item('A first-order output starts at 3 V and settles to 15 V. Find the signed initial deviation y(0⁺) − y∞.',
        '-12 V', ['12 V', '3 V', '18 V'],
        'Subtract the final level from the initial level to get 3 − 15 = −12 V.'),
      item('The response y(t) = 5 + A e^(−t/4) starts at 14. Find the signed coefficient A.',
        '9', ['-9', '14', '19'],
        'At t = 0 the exponential is 1. Thus 14 = 5 + A, giving A = 9.'),
    ] },
    { id: 'undamped-natural-frequency', variants: [
      item('For a standard second-order system with denominator s² + 4s + 9, find the undamped natural angular frequency.',
        '3 rad/s', ['9 rad/s', '2 rad/s', '√5 rad/s'],
        'Match the constant term to ωₙ² in s² + 2ζωₙs + ωₙ². The positive square root of 9 gives 3 rad/s.'),
      item('A second-order transfer has denominator 2s² + 8s + 50. Find its undamped natural angular frequency.',
        '5 rad/s', ['25 rad/s', '√50 rad/s', '4 rad/s'],
        'Divide by 2 to get s² + 4s + 25. Thus ωₙ² = 25 and ωₙ = 5 rad/s.'),
    ] },
    { id: 'peak-time-from-poles', variants: [
      item('A causal second-order system with unity DC gain, no finite zeros and poles −2 ± 3i starts at rest. When does its unit-step response first peak?',
        'π/3 s', ['2π/3 s', 'π/√13 s', 'π/2 s'],
        'The damped angular frequency is 3 rad/s. The first peak occurs after half a cycle, at π/3 s.'),
      item('A causal system with H(s) = 41/(s² + 8s + 41) starts at rest. When does its unit-step response first peak?',
        'π/5 s', ['2π/5 s', 'π/4 s', 'π/√41 s'],
        'The denominator is (s + 4)² + 25, giving poles −4 ± 5i. The first peak occurs at π divided by the damped frequency, or π/5 s.'),
    ] },
  ),
  check(blocks,
    { id: 'positive-feedback-gain', variants: [
      item('A positive feedback loop has forward gain 2 and feedback gain 1/6. What is y/r?',
        '3', ['3/2', '2', '1/3'],
        'The output satisfies y = 2(r + y/6). Rearranging gives (2/3)y = 2r, so y/r = 3.'),
      item('A loop has e = r + y/10 and y = 2e. Find the closed-loop gain y/r.',
        '5/2', ['5/3', '5/4', '1/5'],
        'Substitution gives y = 2r + y/5. Thus (4/5)y = 2r and y/r = 5/2.'),
    ] },
    { id: 'signed-parallel-plus-series', variants: [
      item('Two parallel branches with gains 3 and 2 receive the same input. Subtract the gain-2 output from the gain-3 output, then apply gain 4. Find the overall gain.',
        '4', ['20', '-4', '1'],
        'The parallel combination gives 3 − 2 = 1. The series block multiplies that by 4, giving 4.'),
      item('Two branches produce 5r and 2r. Their difference 5r − 2r passes through a block of gain K. If the final output is 18r for every input, find K.',
        '6', ['18/7', '3', '-6'],
        'The difference is 3r, so the total gain is 3K. Equating 3K to 18 gives K = 6.'),
    ] },
    { id: 'mason-path-cofactor', variants: [
      item('A graph has exactly two loops. Only L₁ touches forward path P. What is the path cofactor Δₚ in Mason’s formula?',
        '1 − L₂', ['1 − L₁', '1 − L₁ − L₂', '1'],
        'Discard L₁ because it touches P. The determinant of the remaining loop is Δₚ = 1 − L₂.'),
      item('A graph has three loops. Only L₁ touches forward path P. Loops L₂ and L₃ share no nodes with each other. Find the path cofactor Δₚ.',
        '1 − L₂ − L₃ + L₂L₃', ['1 − L₂ − L₃', '1 − L₂ − L₃ − L₂L₃', '1 − L₁'],
        'Remove L₁. Subtract the two remaining loop gains and add their product because they do not touch, giving Δₚ = 1 − L₂ − L₃ + L₂L₃.'),
    ] },
  ),
];

export const CS_TIMED_FORMS = studyTimedForms(track, 'cs', id => id, [
  [
    [poles, 'zero-and-conjugate-poles', 'Transfer-function poles and zeros', 'For H(s) = (s + 8)/(s² + 4s + 20), identify its finite zero and pole pair.', 'Zero −8, poles −2 ± 4i', ['Zero 8, poles −2 ± 4i', 'Zero −2, poles −8 ± 4i', 'Zero −8, poles −4 ± 2i'], 'The numerator zero is −8. The denominator is (s + 2)² + 16, whose roots are −2 ± 4i.'],
    [poles, 'remove-one-pole-in-simplified-transfer', 'Input-output stability', 'For a causal transfer H(s) = (s + 6)/[(s + 6)(s − 2)], what determines its BIBO stability?', 'It is unstable because s = 2 remains a pole', ['It is stable because s = −6 is negative', 'It is stable because one pole cancels', 'It is unstable because s = −6 remains a pole'], 'Cancel s + 6 to get 1/(s − 2). The pole at 2 is in the right half-plane, so the system is BIBO unstable.'],
    [poles, 'dc-zero', 'Transmission zeros', 'A stable causal system has H(s) = 3s/[(s + 2)(s + 7)]. What is its steady output for a constant unit input from rest?', 0, [3, '3/14', 1], 'The finite zero at s = 0 makes the DC gain zero. The stable system therefore has zero steady step output.'],
    [transient, 'fit-first-order-residual-fraction', 'Time constant', 'A first-order output decays exponentially from 18 toward 3. At t = 8 s it equals 8. Find the time constant τ.', '8/ln 3 s', ['8/ln 2 s', '8 ln 3 s', '8/3 s'], 'The remaining deviation fraction is (8 − 3)/(18 − 3) = 1/3. Taking logs of e^(−8/τ) = 1/3 gives τ = 8/ln 3 s.'],
    [transient, 'damped-frequency-denominator', 'Second-order transients', 'A standard underdamped transfer has denominator s² + 10s + 169. Find its damped angular frequency.', '12 rad/s', ['13 rad/s', '5 rad/s', '√159 rad/s'], 'Complete the square to get (s + 5)² + 144, so the imaginary-part magnitude is √144 = 12 rad/s.'],
    [transient, 'overshoot-via-poles', 'Fractional overshoot', 'A causal second-order system with unity DC gain, no finite zeros and poles −4 ± 3i starts at rest. By what fraction of the final value does its first unit-step peak exceed that value?', 'e^(−4π/3)', ['e^(−3π/4)', 'e^(−3π/5)', 'e^(−4π/5)'], 'The first peak occurs at tₚ = π/3 s. The decay rate is 4 per second, so the overshoot fraction is e^(−4tₚ) = e^(−4π/3).'],
    [blocks, 'negative-feedback-dc-gain', 'Negative feedback', 'A forward block has transfer G(s) = 10/(s + 2), and the negative feedback path has gain 0.3. Find the closed-loop DC gain.', 2, [5, 3, 10], 'Negative feedback gives G/(1 + 0.3G) = 10/(s + 5). At s = 0 the gain is 10/5 = 2.'],
    [blocks, 'signed-parallel-subtraction', 'Block diagram reduction', 'Two parallel branches have gains 7 and 2. Their summer subtracts the first output from the second. A gain-3 block follows. Find the total gain.', -15, [15, 27, -5], 'The summer forms (2 − 7) times the input. The overall gain is 3(2 − 7) = −15.'],
    [blocks, 'mason-touching-determinant', 'Mason’s gain formula', 'A signal-flow graph has exactly two loops of gains −1/3 and −1/6. They touch each other at a node. Find the graph determinant Δ.', '3/2', ['14/9', '1/2', '13/9'], 'Subtract the sum of individual loop gains. Since the loops touch, omit their product. Thus Δ = 1 − (−1/3 − 1/6) = 3/2.'],
    [blocks, 'two-path-cofactor-gain', 'Mason’s path cofactors', 'A graph has two forward paths with gains 4 and 6. A single loop of gain −1/2 touches the first path only. Find the overall gain.', '26/3', ['20/3', '22/3', '10'], 'The graph determinant is 3/2. The first path cofactor is 1 and the second is 3/2. The total is (4·1 + 6·3/2)/(3/2) = 26/3.'],
  ],
  [
    [poles, 'feedback-cubic-poles', 'Closed-loop characteristic equations', 'The forward transfer is G(s) = 6/[s(s + 4)(s + 5)] with negative unity feedback. What is its closed-loop characteristic polynomial?', 's³ + 9s² + 20s + 6', ['s³ + 9s² + 20s − 6', 's³ + 9s² + 26s', 's³ + 9s² + 20s'], 'For unity negative feedback the closed-loop denominator is s(s + 4)(s + 5) + 6 = s³ + 9s² + 20s + 6.'],
    [poles, 'inverse-response-zero-location', 'Right-half-plane zeros', 'For H(s) = (a − 2s)/(s² + 8s + 15), which value of a places the finite zero at s = 4?', 8, [-8, 4, 2], 'At s = 4 the denominator is 16 + 32 + 15 = 63. Set the numerator a − 2(4) equal to zero to get a = 8.'],
    [poles, 'repeated-stable-pole', 'BIBO stability', 'A causal transfer is H(s) = 1/(s + 9)². Which statement holds for BIBO stability?', 'Stable because the repeated pole is strictly negative', ['Unstable because the pole is repeated', 'Unstable because all poles must be complex', 'Stable because the transfer has a finite zero'], 'The double pole is at −9. The causal impulse response t e^(−9t) for t ≥ 0 is absolutely integrable, so the system is BIBO stable.'],
    [transient, 'initial-nonzero-first-order', 'First-order response', 'A first-order output decays exponentially from 11 toward 5 and has time constant 4 s. What is y(8 s)?', '5 + 6e⁻²', ['5 − 6e⁻²', '11e⁻²', '5 + 6e⁻⁴'], 'The initial deviation is 11 − 5 = 6. Thus y(8) = 5 + 6e^(−8/4) = 5 + 6e⁻².'],
    [transient, 'monotone-exact-settling-time', 'First-order settling', 'A nonzero first-order deviation decays exponentially with τ = 2 s. How long until its remaining deviation is exactly 5% of its initial deviation?', '2 ln 20 s', ['ln 20 s', '2 ln 5 s', '20 s'], 'The remaining fraction is e^(−t/2) = 0.05 = 1/20. Taking logs gives t = 2 ln 20 s.'],
    [transient, 'read-overdamped-denominator', 'Damping regimes', 'Classify the damping of a standard second-order transfer with denominator s² + 15s + 36.', 'Overdamped', ['Underdamped', 'Critically damped', 'Undamped'], 'Here ωₙ = 6 and 2ζωₙ = 15, so ζ = 15/12 > 1.'],
    [blocks, 'positive-loop-pole', 'Positive feedback', 'The forward transfer G(s) = 4/(s + 3) is in positive unity feedback. What pole appears in the reduced closed-loop transfer?', 's = 1', ['s = −1', 's = −3', 's = −7'], 'Positive feedback gives G/(1 − G) = 4/(s + 3 − 4) = 4/(s − 1). The pole is s = 1.'],
    [blocks, 'algebraic-error-summer', 'Feedback signal equations', 'A diagram has e = r − 0.2y and y = 5e. What is e/r?', '1/2', ['5/2', '1/5', '1'], 'Substitute y = 5e into the error equation to get e = r − e. Thus 2e = r and e/r = 1/2.'],
    [blocks, 'nontouching-pair-determinant', 'Non-touching loops', 'A graph has just two non-touching loops with gains 1/4 and −1/3. Compute Mason’s Δ.', 1, ['13/12', '11/12', '1/12'], 'Compute 1 − (1/4 − 1/3) + (1/4)(−1/3). This gives 1 + 1/12 − 1/12 = 1.'],
    [blocks, 'mason-three-loop-interactions', 'Graph determinant', 'A graph has exactly three loops with gains 1/2, −1/4 and −1/8. The last two are non-touching with each other, and both touch the first. Find Mason’s Δ.', '29/32', ['7/8', '31/32', '33/32'], 'The individual gains sum to 1/8 and the only non-touching pair contributes 1/32. Thus Δ = 1 − 1/8 + 1/32 = 29/32.'],
  ],
]);
