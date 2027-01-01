import type { BinomialExampleName, LessonSection } from '../../domain/learn/lessonTypes';

function section(
  example: BinomialExampleName, title: string, objectiveIds: string[], rule: string,
  worked: { title: string; problem: string; steps: string[]; check: string },
  prompt: string, answer: string,
): LessonSection {
  const id = 'binomial-' + example;
  return {
    id, title, objectiveIds,
    blocks: [
      { id: id + '-rule', type: 'definition', text: rule },
      { id: id + '-demo', type: 'binomial-example', example },
      { id: id + '-worked', type: 'worked-example', ...worked },
      { id: id + '-check', type: 'checkpoint', prompt, answer },
    ],
  };
}

export const binomialChapters: Record<string, LessonSection[]> = {
  'top-binomial-theorem': [
    section('pascal', 'Binomial coefficients and Pascal’s triangle', ['bin-obj-1', 'bin-obj-2'],
      'Number the rows from n = 0. In row n, column r counts from zero and gives C(n, r). Both edges equal 1. An interior value is the sum of its two neighbors in the row above.',
      {
        title: 'Find a coefficient two ways', problem: 'Find C(6, 2) using Pascal’s triangle and the factorial formula.',
        steps: ['The parents in row 5 are C(5, 1) = 5 and C(5, 2) = 10. Their sum is 15.',
          'Using factorials, C(6, 2) = 6!/(2!4!) = 6 × 5/2 = 15.'],
        check: 'C(6, 4) also equals 15 because choosing two items to include is equivalent to choosing four to omit.',
      },
      'Which two entries add to give C(7, 3)?', 'C(6, 2) and C(6, 3). They give 15 + 20 = 35.'),
    section('expand', 'Expand a positive integer power', ['bin-obj-3', 'bin-obj-5'],
      'In (a + b)ⁿ for a nonnegative integer n, choose r copies of b and n − r copies of a. Multiply the product by C(n, r). The expansion has n + 1 terms before like terms are combined.',
      {
        title: 'Multiply the coefficient by the chosen powers', problem: 'Expand (x + 3)³.',
        steps: ['Row 3 supplies 1, 3, 3, 1.',
          'The x powers descend from 3 to 0. Match them with powers of 3 increasing from 0 to 3.',
          'The expansion is x³ + 9x² + 27x + 27.'],
        check: 'At x = 1 the expansion gives 1 + 9 + 27 + 27 = 64, equal to 4³.',
      },
      'What is the expansion of (x + y)⁰ wherever the expression is defined?', 'The standard zeroth-power expansion consists of the single constant term 1.'),
    section('signs', 'Carry the sign inside the second power', ['bin-obj-3', 'bin-obj-5'],
      'Treat (a − b)ⁿ as (a + (−b))ⁿ. The sign factor (−1)ʳ is positive for even r and negative for odd r. Apply the same power to the entire second term, including any scalar.',
      {
        title: 'Alternate signs and square the scale factor', problem: 'Expand (x − 2)⁴.',
        steps: ['Use the row 4 coefficients 1, 4, 6, 4, 1.',
          'Multiply each by the corresponding power of −2: 1, −2, 4, −8, 16.',
          'The expansion is x⁴ − 8x³ + 24x² − 32x + 16.'],
        check: 'The last term is positive because (−2)⁴ = 16. Evaluating at x = 2 gives zero.',
      },
      'In descending powers of x, what is the sign of the fourth coefficient in (x − 3)⁵?', 'Its index is r = 3, so the coefficient is negative.'),
    section('term', 'Find a specified term or coefficient', ['bin-obj-4', 'bin-obj-5'],
      'The term at index r is Tᵣ₊₁ = C(n, r)aⁿ⁻ʳbʳ. If you are given a term number k, start with r = k − 1. If you are given a variable power, solve for the index that produces it.',
      {
        title: 'Extract one term directly', problem: 'Find the fourth term of (3x − y)⁵.',
        steps: ['Use r = 3, so n − r = 2.',
          'Multiply C(5, 3)(3x)²(−y)³ = 10(9x²)(−y³).',
          'The fourth term is −90x²y³. Its coefficient is −90.'],
        check: 'The powers of x and y sum to 5. The sign is negative because the second term was chosen three times.',
      },
      'Which index r yields x³y² in (x + y)⁵?', 'The second variable has exponent r = 2, so it appears in term 3.'),
    section('constant', 'Find a constant term by matching powers', ['bin-obj-4', 'bin-obj-5'],
      'In a power of a sum of monomials, multiply the powers and add their exponents on the same variable. A constant requires net exponent zero at an integer index r between 0 and n. Reciprocal factors require x ≠ 0.',
      {
        title: 'Balance positive and negative powers', problem: 'Find the constant term of (x² + 1/x)⁶.',
        steps: ['The net x exponent at index r is 2(6 − r) − r = 12 − 3r.',
          'Set it equal to zero to obtain r = 4.',
          'The constant is C(6, 4) = 15.'],
        check: 'At r = 4 the factors supply x⁴ and x⁻⁴. Their product is 1 on the original domain.',
      },
      'Does (x² + 1/x)⁴ contain a constant term?', 'No. Its net exponent is 8 − 3r. Zero would require r = 8/3, which is outside the integer index set.'),
    section('sum', 'Check coefficient sums by substitution', ['bin-obj-6'],
      'Evaluating a polynomial at x = 1 adds all its coefficients. At x = −1 the even-power coefficients keep their signs and the odd-power coefficients reverse signs. Apply the substitution to the original binomial to avoid expanding.',
      {
        title: 'Check an expansion without multiplying it out', problem: 'Find the coefficient sum and alternating sum for (2x + 1)⁴.',
        steps: ['At x = 1, the value is (2 + 1)⁴ = 81.',
          'At x = −1, the value is (−2 + 1)⁴ = 1.'],
        check: 'The expansion is 16x⁴ + 32x³ + 24x² + 8x + 1. The sums are 81 and 16 − 32 + 24 − 8 + 1 = 1.',
      },
      'What is the sum of coefficients of (x − 1)⁷?', 'Set x = 1. The coefficient sum is 0⁷ = 0.'),
    section('tolerance', 'ECE small-change approximations', ['bin-obj-7'],
      'For a positive integer n, the finite expansion of (1 + ε)ⁿ starts with 1 + nε. When |ε| is small, this can estimate the exact value. Check the size of the neglected terms before deciding whether the estimate is accurate enough.',
      {
        title: 'Compare the estimate with an exact change', problem: 'A modeled quantity scales by (1 + ε)³. Compare the first-order estimate and exact factor at ε = 0.02.',
        steps: ['The estimate is 1 + 3(0.02) = 1.06.',
          'The exact factor is 1 + 3ε + 3ε² + ε³ = 1.061208.',
          'The absolute difference is 0.001208.'],
        check: 'The discarded terms add to 3(0.02)² + (0.02)³ = 0.001208.',
      },
      'What first-order factor does the same model give for ε = −0.01?', 'The estimate is 1 + 3(−0.01) = 0.97.'),
  ],
};
