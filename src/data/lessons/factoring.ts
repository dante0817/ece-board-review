import type { FactoringExampleName, LessonSection } from '../../domain/learn/lessonTypes';
import { factoringPracticeGroup } from './factoringPracticeExamples';

function section(
  example: FactoringExampleName, title: string, objectiveIds: string[], rule: string,
  worked: { title: string; problem: string; steps: string[]; check: string },
  prompt: string, answer: string,
): LessonSection {
  const id = 'factoring-' + example;
  return {
    id, title, objectiveIds,
    blocks: [
      { id: id + '-rule', type: 'definition', text: rule },
      { id: id + '-demo', type: 'factoring-example', example },
      { id: id + '-worked', type: 'worked-example', ...worked },
      { id: id + '-check', type: 'checkpoint', prompt, answer },
      factoringPracticeGroup(example),
    ],
  };
}

export const factoringChapters: Record<string, LessonSection[]> = {
  'top-factoring': [
    section('gcf', 'Extract the greatest common factor', ['fac-obj-1'],
      'Find the greatest common divisor of the numerical coefficients. For each variable shared by every term, keep its smallest exponent. Divide every term by that monomial and inspect the resulting expression for another factoring pattern.',
      {
        title: 'Remove the largest shared monomial',
        problem: 'Factor 18x³ − 24x² completely.',
        steps: ['The greatest common divisor of 18 and 24 is 6.',
          'The smaller shared power is x², so the GCF is 6x².',
          'Divide each term by 6x² to get 6x²(3x − 4).'],
        check: 'Distributing 6x² recovers 18x³ − 24x². The remaining factor is linear.',
      },
      'Is 3x a common factor of 18x³ − 24x²?', 'Yes. It leaves 6x² − 8x, which still shares a factor of 2x. The GCF is 6x².'),
    section('squares', 'Recognize a difference of squares', ['fac-obj-3', 'fac-obj-5'],
      'The product (a − b)(a + b) equals a² − b² because the middle terms cancel. First remove any common factor. A sum such as x² + 9 has no real roots and stays quadratic over the reals.',
      {
        title: 'Match both squared quantities',
        problem: 'Factor 9x² − 16.',
        steps: ['Write the first term as (3x)² and the second as 4².',
          'Use one factor with a minus sign and the other with a plus sign.',
          'The result is (3x − 4)(3x + 4).'],
        check: 'The cross products −12x and 12x cancel, leaving 9x² − 16.',
      },
      'What does (x − 3)(x + 3) give?', 'It gives x² − 9. Its constant term is (−3)(3) = −9.'),
    section('monic', 'Find a factor pair for a monic trinomial', ['fac-obj-2'],
      'In x² + bx + c, look for two numbers whose sum is b and product is c. They are the constants in the factors (x + m)(x + n). When c is negative, the constants have opposite signs.',
      {
        title: 'Use the sum to choose signs',
        problem: 'Factor x² + 3x − 18.',
        steps: ['The constants must multiply to −18.',
          'The pair 6 and −3 adds to 3, the middle coefficient.',
          'The factors are (x + 6)(x − 3).'],
        check: 'The cross products 6x and −3x add to 3x, and the constant product is −18.',
      },
      'Which pair factors x² − 8x + 16?', 'Both constants are −4. Their sum is −8 and their product is 16, giving (x − 4)².'),
    section('split', 'Split the middle term with the ac method', ['fac-obj-2'],
      'For ax² + bx + c with nonzero a, find integers m and n whose sum is b and product is ac. Replace bx with mx + nx, then group to expose a shared binomial. Check that the two groups produce the same inner factor.',
      {
        title: 'Find the middle split and group',
        problem: 'Factor 6x² + 11x + 3.',
        steps: ['The product ac is 18. The pair 9 and 2 has product 18 and sum 11.',
          'Rewrite as 6x² + 9x + 2x + 3.',
          'Group to get 3x(2x + 3) + (2x + 3), then factor (3x + 1)(2x + 3).'],
        check: 'Multiplying gives 6x² + 9x + 2x + 3. The two cross terms add to 11x.',
      },
      'Does the pair 6 and 3 work for 6x² + 11x + 3?', 'Its product is 18, but its sum is 9. The pair must meet both conditions.'),
    section('cubes', 'Factor sums and differences of cubes', ['fac-obj-3', 'fac-obj-5'],
      'For a³ + b³, use (a + b)(a² − ab + b²). For a³ − b³, use (a − b)(a² + ab + b²). The linear factor keeps the original sign, the middle cofactor term uses the opposite sign, and the final square is added.',
      {
        title: 'Check the three signs by expanding',
        problem: 'Factor 8x³ + 27 over the reals.',
        steps: ['Recognize (2x)³ + 3³.',
          'Use a = 2x and b = 3 to get (2x + 3)(4x² − 6x + 9).',
          'The quadratic has discriminant 36 − 144 = −108, so it has no real linear factors.'],
        check: 'The x² and x terms cancel in the expanded product, leaving 8x³ + 27.',
      },
      'What quadratic cofactor pairs with x − 4 in x³ − 64?', 'Use x² + 4x + 16. The middle sign is positive for the difference of cubes.'),
    section('grouping', 'Find a shared binomial by grouping', ['fac-obj-4', 'fac-obj-5'],
      'Separate four terms into two groups and factor each group. Rearrange terms or extract a negative sign when needed to make the inner binomials agree. Then pull out the shared binomial and check each remaining factor.',
      {
        title: 'Group and finish factoring',
        problem: 'Factor x³ + 3x² − 4x − 12 completely over the reals.',
        steps: ['Group into x²(x + 3) − 4(x + 3).',
          'Pull out the shared binomial to get (x + 3)(x² − 4).',
          'Factor the remaining difference of squares to get (x + 3)(x − 2)(x + 2).'],
        check: 'Multiplying the last two factors restores x² − 4, and distributing x + 3 restores the four original terms.',
      },
      'Why extract −4 from −4x − 12?', 'It leaves x + 3, which matches the factor in the first group.'),
    section('complete', 'Factor completely over the stated number system', ['fac-obj-5'],
      'A correct product can still contain reducible factors. After every step, inspect each factor again. The allowed coefficients matter: x² − 2 is irreducible over the rationals and has two linear factors over the reals.',
      {
        title: 'Substitute for a repeated power and keep going',
        problem: 'Factor x⁴ − 13x² + 36 completely over the reals.',
        steps: ['Set u = x². Factor u² − 13u + 36 into (u − 4)(u − 9).',
          'Substitute back to get (x² − 4)(x² − 9).',
          'Split both differences of squares: (x − 2)(x + 2)(x − 3)(x + 3).'],
        check: 'The two pairs multiply to x² − 4 and x² − 9, whose product is the original quartic. Every resulting factor is linear.',
      },
      'What are the real linear factors of x² − 2?', 'They are x − √2 and x + √2. Over the rationals these coefficients are unavailable.'),
    section('cancellation', 'Factor a ratio and keep its restrictions', ['fac-obj-6'],
      'In a rational expression, exclude all zeros of the original denominator before canceling. A common factor can simplify the formula while leaving an excluded input. To identify a zero of the ratio, the numerator must vanish at an allowed input.',
      {
        title: 'Separate a canceled input from a surviving zero',
        problem: 'Simplify (s² − 4)/(s² − s − 2) and find its real zero.',
        steps: ['Factor the numerator as (s − 2)(s + 2) and the denominator as (s − 2)(s + 1).',
          'Record the original exclusions s = 2 and s = −1.',
          'Cancel s − 2 to get (s + 2)/(s + 1) on the original domain. The surviving zero is s = −2.'],
        check: 'At s = −2, the original denominator is nonzero and the numerator is zero. At s = 2, the original expression is undefined.',
      },
      'Does the simplified formula make the original ratio defined at s = 2?', 'No. The canceled factor came from the original denominator, so that input remains excluded.'),
  ],
};
