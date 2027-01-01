import type { LessonSection, SequenceExampleName } from '../../domain/learn/lessonTypes';

function section(
  example: SequenceExampleName, title: string, objectiveIds: string[], rule: string,
  worked: { title: string; problem: string; steps: string[]; check: string },
  prompt: string, answer: string,
): LessonSection {
  return {
    id: example, title, objectiveIds,
    blocks: [
      { id: example + '-rule', type: 'definition', text: rule },
      { id: example + '-demo', type: 'sequence-example', example },
      { id: example + '-worked', type: 'worked-example', ...worked },
      { id: example + '-check', type: 'checkpoint', prompt, answer },
    ],
  };
}

export const sequenceChapters: Record<string, LessonSection[]> = {
  'top-arithmetic-seq': [
    section('arithmetic-terms', 'Arithmetic patterns and nth terms', ['ap-obj-1', 'ap-obj-2'],
      'Adjacent terms of an arithmetic sequence differ by the same amount d. There are n − 1 steps from the first term to the nth term, so aₙ = a₁ + (n − 1)d.',
      {
        title: 'Count intervals between terms', problem: 'Find a₆ for the sequence 4, 7, 10, …',
        steps: ['The difference is d = 7 − 4 = 3.', 'Index 6 is five steps after index 1.', 'a₆ = 4 + 5(3) = 19.'],
        check: 'The terms are 4, 7, 10, 13, 16, 19.',
      },
      'If a₂ = 8 and a₆ = 0, what is d?', 'There are four intervals, so d = (0 − 8)/4 = −2.'),
    section('arithmetic-means', 'Arithmetic means and equal gaps', ['ap-obj-3'],
      'An arithmetic mean is an additive midpoint. Inserting k means between endpoints creates k + 1 equal intervals. Divide the endpoint difference by the interval count.',
      {
        title: 'Insert two arithmetic means', problem: 'Insert two arithmetic means between 4 and 16.',
        steps: ['The two inserted means create three intervals.', 'Find d = (16 − 4)/3 = 4.', 'Add 4 twice to get 8 and 12.'],
        check: 'The sequence 4, 8, 12, 16 has a constant gap of 4.',
      },
      'What are the two means between 20 and 8 in descending order?', 'The gap is (8 − 20)/3 = −4. The inserted terms are 16 and 12.'),
    section('arithmetic-sums', 'Finite arithmetic sums', ['ap-obj-4'],
      'A partial sum Sₙ adds the first n terms. Pair the list with its reverse. The two copies make n pairs of size a₁ + aₙ, so Sₙ = n(a₁ + aₙ)/2.',
      {
        title: 'Use first and last terms', problem: 'Sum the first six terms of 4, 7, 10, …',
        steps: ['The last term is 4 + 5(3) = 19.', 'The average of the first and last terms is (4 + 19)/2 = 11.5.',
          'Multiply the average by the term count. S₆ = 6(11.5) = 69.'],
        check: 'The outside pairs 4 + 19, 7 + 16, and 10 + 13 each total 23.',
      },
      'If a₁ = 10 and a₅ = −2, what is S₅?', 'Use the endpoint average of 4. The sum is 5(4) = 20.'),
    section('arithmetic-model', 'Model equal changes in measurements', ['ap-obj-5'],
      'Use an arithmetic model when the same amount is added per step. Decide whether the starting reading is labeled step 0 or term 1 before counting changes.',
      {
        title: 'Separate step numbers from term numbers', problem: 'A test voltage starts at 2 V and rises 1.5 V per step. Find the reading after four steps.',
        steps: ['The initial reading is step 0, or term 1.', 'Four increments make 4(1.5) = 6 V.',
          'The final reading is 2 + 6 = 8 V, term 5.'],
        check: 'The readings from step 0 to step 4 are 2, 3.5, 5, 6.5, and 8 V.',
      },
      'What is the fourth recorded reading if the initial reading is included?', 'There are three changes, so the reading is 2 + 3(1.5) = 6.5 V.'),
  ],
  'top-geometric-seq': [
    section('geometric-terms', 'Geometric patterns and nth terms', ['gp-obj-1', 'gp-obj-2'],
      'In a geometric sequence, each term is the previous term times a fixed ratio r. With a nonzero predecessor, divide the next term by it to find r. For n ≥ 2, the nth term is aₙ = a₁rⁿ⁻¹. The first term is a₁, including when the recurrence has r = 0.',
      {
        title: 'Follow a negative ratio', problem: 'Find a₅ for 3, −6, 12, …',
        steps: ['The common ratio is −6/3 = −2.', 'Index 5 requires four multiplications.',
          'a₅ = 3(−2)⁴ = 48.'],
        check: 'The signs alternate. The fourth term is −24 and the fifth is 48.',
      },
      'If a₁ is positive and r is negative, which indices have positive terms?', 'Odd indices, because their exponent n − 1 is even.'),
    section('geometric-means', 'Geometric means and equal ratios', ['gp-obj-3'],
      'Between two positive endpoints, equal multiplicative steps use a positive common ratio. One inserted mean is √(ab), because the point divides the change into two equal ratios.',
      {
        title: 'Insert two geometric means', problem: 'Insert two positive geometric means between 2 and 54.',
        steps: ['There are three multiplicative intervals.', 'Use 2r³ = 54 to get r = ∛27 = 3.',
          'The inserted terms are 2(3) = 6 and 6(3) = 18.'],
        check: 'The successive ratios in 2, 6, 18, 54 are all 3.',
      },
      'What is the single positive geometric mean between 9 and 25?', 'It is √(9 × 25) = 15. Both successive ratios are 5/3.'),
    section('geometric-sums', 'Finite geometric sums', ['gp-obj-4'],
      'For r ≠ 1, subtract rSₙ from Sₙ to cancel the interior terms. This gives (1 − r)Sₙ = a₁(1 − rⁿ). For r = 1, add n identical terms to obtain Sₙ = na₁.',
      {
        title: 'Sum a doubling sequence', problem: 'Find the sum of the first four terms of 3, 6, 12, …',
        steps: ['Here a₁ = 3, r = 2, and n = 4.', 'Compute S₄ = 3(1 − 2⁴)/(1 − 2).',
          'This simplifies to 45.'],
        check: 'Direct addition gives 3 + 6 + 12 + 24 = 45.',
      },
      'What is S₄ when a₁ = 3 and r = 1?', 'All four terms are 3, so S₄ = 12.'),
    section('geometric-limit', 'Infinite sums and the convergence boundary', ['gp-obj-5'],
      'For a nonzero initial term, the infinite geometric series converges exactly when |r| < 1. Then rⁿ tends to zero and the sum is a₁/(1 − r). At r = 1 the partial sums grow in magnitude, and at r = −1 they alternate between two values.',
      {
        title: 'Use the limit of the partial sums', problem: 'Find the infinite sum of 6 − 3 + 1.5 − ⋯',
        steps: ['The ratio is −1/2 and its magnitude is 1/2.', 'Use S∞ = 6/[1 − (−1/2)] = 4.',
          'The partial sums 6, 3, 4.5, and 3.75 alternate around 4.'],
        check: 'The distance from the limit halves at each step.',
      },
      'Does 6 − 6 + 6 − 6 + ⋯ converge?', 'No. At r = −1 the partial sums alternate between 6 and 0 and have no single limit.'),
    section('geometric-model', 'Model growth and attenuation', ['gp-obj-6'],
      'A fixed multiplier per stage gives a geometric model. A 50% decrease multiplies the previous value by 0.5. A 100% increase multiplies it by 2.',
      {
        title: 'Track cascaded gain', problem: 'A signal starts at 16 V and passes through three stages of gain 1/2. What is the output?',
        steps: ['Start at 16 V before stage 1.', 'Multiply once per stage, giving 16(1/2)³.',
          'The output is 2 V, the fourth term if the initial reading is included.'],
        check: 'The readings are 16 V, 8 V, 4 V, and 2 V.',
      },
      'A 16 V input passes through four stages, each with gain 1/2. What is the output?', '16(1/2)⁴ = 1 V.'),
  ],
  'top-harmonic-seq': [
    section('harmonic-terms', 'Harmonic sequences and reciprocals', ['hp-obj-1', 'hp-obj-3'],
      'In a harmonic sequence the reciprocals form an arithmetic sequence. Find the reciprocal at index n, then invert it. A reciprocal of zero makes that harmonic term undefined.',
      {
        title: 'Use an arithmetic pattern in the denominators', problem: 'Find the fifth term of 1/2, 1/5, 1/8, …',
        steps: ['The reciprocals 2, 5, 8, … have difference 3.', 'The fifth reciprocal is 2 + 4(3) = 14.',
          'The fifth harmonic term is 1/14.'],
        check: 'The fourth term is 1/11 and its reciprocal is three below 14.',
      },
      'The terms of 1, 1/2, 1/3, … approach zero. Does adding them give a finite sum?',
      'No. Group terms at indices 2 through 3, then 4 through 7, then 8 through 15, and so on. In a group starting at index m, there are m terms, each larger than 1/(2m). Each group adds more than 1/2, so the partial sums grow without bound.'),
    section('harmonic-means', 'Compare arithmetic, geometric, and harmonic means', ['hp-obj-2', 'hp-obj-3', 'hp-obj-4'],
      'For two positive values, average their reciprocals and invert to get H = 2ab/(a + b). The arithmetic and geometric means satisfy AH = G². For unequal positive values H < G < A, and all three agree when the values are equal.',
      {
        title: 'Insert a harmonic middle term', problem: 'Find the harmonic mean between 6 and 18.',
        steps: ['Their reciprocals are 1/6 and 1/18.', 'The arithmetic midpoint of the reciprocals is (1/6 + 1/18)/2 = 1/9.',
          'Invert the midpoint to get H = 9.'],
        check: 'A = 12 and G² = 108. The product AH = 12(9) = 108 checks the result.',
      },
      'What are A, G, and H when both inputs equal 10?', 'All three means equal 10.'),
    section('harmonic-model', 'Average rates over equal distances', ['hp-obj-5'],
      'Average speed is total distance divided by total time. Equal distances at two positive speeds give their harmonic mean. Equal times at two speeds give their arithmetic mean.',
      {
        title: 'Keep the distance weights equal', problem: 'A test cart travels 120 m at 6 m/s and another 120 m at 12 m/s. Find its average speed.',
        steps: ['The two travel times are 120/6 = 20 s and 120/12 = 10 s.',
          'Divide total distance by total time. 240 m / 30 s = 8 m/s.',
          'Check with 2(6)(12)/(6 + 12) = 8 m/s.'],
        check: 'The slower leg takes twice as long. The result is closer to 6 m/s than to 12 m/s.',
      },
      'If each speed is held for 10 seconds instead, what is the average speed?', 'The distances are 60 m and 120 m. Divide 180 m by 20 s to get 9 m/s.'),
  ],
};
