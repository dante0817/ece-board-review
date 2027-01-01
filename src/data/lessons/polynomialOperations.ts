import type { LessonSection, PolynomialOperationsExampleName } from '../../domain/learn/lessonTypes';
import { polynomialOperationPracticeGroup } from './polynomialOperationPracticeExamples';

function section(
  example: PolynomialOperationsExampleName, title: string, objectiveIds: string[], rule: string,
  worked: { title: string; problem: string; steps: string[]; check: string },
  prompt: string, answer: string,
): LessonSection {
  const id = 'polynomial-operations-' + example;
  return {
    id, title, objectiveIds,
    blocks: [
      { id: id + '-rule', type: 'definition', text: rule },
      { id: id + '-demo', type: 'polynomial-operations-example', example },
      { id: id + '-worked', type: 'worked-example', ...worked },
      { id: id + '-check', type: 'checkpoint', prompt, answer },
      polynomialOperationPracticeGroup(example),
    ],
  };
}

export const polynomialOperationsChapters: Record<string, LessonSection[]> = {
  'top-polynomial-eq': [
    section('standard', 'Standard form, degree, and evaluation', ['poly-obj-1'],
      'The variable powers in a polynomial are nonnegative integers. Combine like terms and write the remaining terms in descending degree. The first nonzero term gives the degree and leading coefficient. A nonzero constant has degree zero. The zero polynomial has no finite degree under this convention.',
      {
        title: 'Collect terms before classifying',
        problem: 'Write 1 − 3x³ + 2x − x in standard form and evaluate it at x = −2.',
        steps: ['Combine 2x and −x to obtain x.',
          'Write P(x) = −3x³ + x + 1. This is a trinomial of degree 3 with leading coefficient −3.',
          'Substitute the negative input in parentheses. P(−2) = −3(−2)³ − 2 + 1 = 23.'],
        check: 'The constant term is 1, so P(0) = 1. The odd power preserves the negative sign of the input before multiplication by −3.',
      },
      'What is the degree after simplifying 5x⁴ − 5x⁴ + 7x²?', 'The fourth-degree terms cancel. The remaining term is 7x², so the degree is 2.'),
    section('sum', 'Align powers to add and subtract', ['poly-obj-2'],
      'Align coefficients by their powers and use zero for any missing coefficient. In subtraction, negate every term of the second polynomial before adding. If the top-degree coefficients cancel, the degree of the result decreases.',
      {
        title: 'Compare the sum and the difference',
        problem: 'Let A = 3x³ − 2x + 4 and B = −3x³ + 5x² + x − 4. Find A + B and A − B.',
        steps: ['Align the coefficients in degree order from 3 through 0.',
          'Adding gives [0, 5, −1, 0], so A + B = 5x² − x.',
          'Negating B and adding gives [6, −5, −3, 8], so A − B = 6x³ − 5x² − 3x + 8.'],
        check: 'At x = 0 the sum of the constants is 4 + (−4) = 0. Their difference is 4 − (−4) = 8.',
      },
      'If two cubic polynomials have opposite leading coefficients, can their sum still be cubic?', 'No. The cubic terms cancel, so the sum has degree at most two or is the zero polynomial.'),
    section('product', 'Multiply one term at a time', ['poly-obj-3'],
      'Multiply every term of the first polynomial by every term of the second. Multiply each pair of coefficients and add the exponents on like variables. After filling the product grid, collect terms with the same power.',
      {
        title: 'Track both cross products',
        problem: 'Expand (2x − 1)(x + 3).',
        steps: ['The products from 2x are 2x² and 6x.',
          'The products from −1 are −x and −3.',
          'Combine 6x and −x to get 2x² + 5x − 3.'],
        check: 'At x = 1 the original product is 1(4) = 4. The expansion gives 2 + 5 − 3 = 4.',
      },
      'What is (−2x)(3x²)?', 'Multiply −2 by 3 and add the exponents 1 and 2. The result is −6x³.'),
    section('special-products', 'Use squares and conjugate products', ['poly-obj-3'],
      'Squaring a binomial gives a² ± 2ab + b² because both cross products contribute to the middle term. With conjugates (a + b)(a − b), the cross products cancel and the result is a² − b².',
      {
        title: 'Compare a square with a conjugate product',
        problem: 'Expand (2x − 3)² and (2x − 3)(2x + 3).',
        steps: ['In the square, both cross products are −6x. Add them to get −12x, giving 4x² − 12x + 9.',
          'In the conjugate product the cross terms are +6x and −6x. They cancel, leaving 4x² − 9.'],
        check: 'A square of a real binomial is nonnegative for every real input. The conjugate product can be negative, as at x = 0.',
      },
      'What is the coefficient of x in (x + 4)²?', 'It is 8 because the two cross products are both 4x.'),
    section('long-division', 'Divide by linear and quadratic divisors', ['poly-obj-4'],
      'Write the dividend and nonzero divisor in descending powers. Divide their leading terms to get the next quotient term. Multiply the divisor by that term, subtract the whole product, and repeat until the remainder is zero or has lower degree than the divisor.',
      {
        title: 'Stop when the remainder degree is too low',
        problem: 'Divide x⁴ + x³ − x² + 3x + 1 by x² + 1.',
        steps: ['First use quotient term x². Subtract x⁴ + x² to leave x³ − 2x² + 3x + 1.',
          'Next use x. Subtract x³ + x to leave −2x² + 2x + 1.',
          'Use −2 and subtract −2x² − 2 to leave 2x + 3. Its degree 1 is below the divisor degree 2.',
          'The quotient is x² + x − 2 and the remainder is 2x + 3.'],
        check: 'Multiplying (x² + 1)(x² + x − 2) and adding 2x + 3 restores the dividend.',
      },
      'What are the quotient and remainder when 3x + 1 is divided by x² + 1?',
      'The dividend already has lower degree than the divisor. The quotient is zero and the remainder is 3x + 1.'),
    section('shortcut', 'Choose synthetic division and check the remainder', ['poly-obj-4', 'poly-obj-5'],
      'The usual synthetic shortcut applies to a divisor written as x − c. Include zeros for missing coefficients. The last entry is the remainder P(c). If it is zero, x − c is a factor. Standard long division also works for divisors of higher degree.',
      {
        title: 'Check a synthetic result by substitution',
        problem: 'Divide P(x) = x³ − 5x − 4 by x + 1 and decide whether x + 1 is a factor.',
        steps: ['Use c = −1 and the coefficient row [1, 0, −5, −4].',
          'Bring down 1, then multiply and add to get −1, −4, and 0.',
          'The quotient is x² − x − 4, and the zero remainder confirms the factor.'],
        check: 'P(−1) = −1 + 5 − 4 = 0. For x − 2 instead, P(2) = −6, so that divisor is not a factor.',
      },
      'Which division method handles x² + 1 directly in this lesson?', 'Use polynomial long division. The usual one-number synthetic shortcut needs a linear divisor of the form x − c.'),
    section('model', 'Combine and evaluate engineering polynomials', ['poly-obj-6'],
      'In an illustrative calibration model, a correction of the same units may be added to a baseline polynomial. Combine the expressions symbolically, then evaluate the result at the normalized input. Keep the units of the modeled output.',
      {
        title: 'Check a correction by two routes',
        problem: 'For a normalized input u, let the baseline V(u) = 2u² + 3u + 1 and the correction C(u) = −2u² + u − 1, both in volts. Find V + C at u = 2.',
        steps: ['Add matching powers. The quadratic terms and constants cancel.',
          'The corrected model is 4u volts.',
          'At u = 2, the corrected value is 8 V.'],
        check: 'Evaluating separately gives baseline 15 V and correction −7 V. Adding also gives 8 V.',
      },
      'With the same baseline, what corrected value do you get at u = 1 if the correction is −u² − 3u + 2?',
      'The corrected model is u² + 3 volts, so the result at u = 1 is 4 V.'),
  ],
};
