import type { ExponentRadicalExampleName, LessonSection } from '../../domain/learn/lessonTypes';

function section(
  example: ExponentRadicalExampleName, title: string, objectives: number[], rule: string,
  worked: { title: string; problem: string; steps: string[]; check: string },
  prompt: string, answer: string,
): LessonSection {
  const id = 'exponents-radicals-' + example;
  return {
    id, title, objectiveIds: objectives.map(objective => 'exp-obj-' + objective),
    blocks: [
      { id: id + '-rule', type: 'definition', text: rule },
      { id: id + '-demo', type: 'exponent-radical-example', example },
      { id: id + '-worked', type: 'worked-example', ...worked },
      { id: id + '-check', type: 'checkpoint', prompt, answer },
    ],
  };
}

export const exponentRadicalChapters: Record<string, LessonSection[]> = {
  'top-laws-exponents': [
    section('combine', "Combine powers with the same base", [1],
      "With a common base, add exponents for a product and subtract the denominator exponent for a quotient. Keep the base the same. In a quotient the original denominator must be nonzero.",
      {
        title: "Compare a product and a quotient",
        problem: "Simplify x⁴ · x³ and x⁴/x³ for x ≠ 0.",
        steps: ["A product has four copies of x followed by three more, so x⁴ · x³ = x⁷.",
          "In x⁴/x³, cancel three copies of x from the numerator and denominator to get x."],
        check: "At x = 2 the expressions give 128 and 2 respectively.",
      },
      "Can you add the exponents in 2³ · 3²?", "The bases differ, so the same-base rule does not apply. The product is 8 · 9 = 72."),
    section('power', "Raise a power, product, or quotient", [1],
      "For a power of a power, multiply the exponents. For a power of a product or quotient, apply the outer exponent to each factor. In a quotient the denominator must be nonzero.",
      {
        title: "Distribute an outer exponent",
        problem: "Simplify (2x³/y²)² with y ≠ 0.",
        steps: ["Square the numerical factor 2 to get 4.",
          "Multiply the exponent of x by 2 to get 6, and the denominator exponent of y by 2 to get 4.",
          "The result is 4x⁶/y⁴."],
        check: "At x = 2 and y = 2 the original is (16/4)² = 16. The simplified form also gives 16.",
      },
      "What is the difference between (x³)² and x³ · x²?", "The outer power gives x⁶, while the product gives x⁵."),
    section('zero-negative', "Use zero and negative exponents", [1, 5],
      "A nonzero base to the zero power equals one. A negative exponent takes a reciprocal, so the base must be nonzero. For a fraction of nonzero factors, a negative outer exponent inverts the fraction before taking the corresponding positive power.",
      {
        title: "Write an expression with positive exponents",
        problem: "Simplify a⁰ · b⁻³ for a ≠ 0 and b ≠ 0.",
        steps: ["Replace a⁰ with 1.",
          "Replace b⁻³ with 1/b³. Preserve both original restrictions."],
        check: "At a = 5 and b = 2, both forms give 1/8.",
      },
      "If x⁻²/x⁻² simplifies to 1, can x = 0 be used?", "No. Both original powers contain a reciprocal of x², so the simplification still requires x ≠ 0."),
    section('fractional', "Read a rational exponent as a root and power", [2, 5],
      "Reduce m/n first and use a positive denominator n. The denominator gives the root index and the numerator gives the power. A reduced even denominator requires a nonnegative base. A negative exponent also rules out a zero base.",
      {
        title: "Reduce before choosing a root",
        problem: "Evaluate (−64)^(2/6) over the real numbers.",
        steps: ["Reduce 2/6 to 1/3.",
          "Use the real cube root of −64.",
          "The value is −4."],
        check: "(−4)³ = −64.",
      },
      "How do you evaluate 16^(−3/4)?", "Take the fourth root to get 2, cube to get 8, and take the reciprocal to get 1/8."),
    section('extract', "Extract perfect powers from radicals", [3, 5],
      "Split a numeric radicand into a perfect power matching the root index and a remaining factor. For an even root use nonnegative factors. Pull out the root of the perfect power and continue until no such factor greater than 1 remains in magnitude.",
      {
        title: "Remove a perfect square and a perfect cube",
        problem: "Simplify √245 and ∛(−135).",
        steps: ["Write 245 = 49 · 5, so √245 = 7√5.",
          "Write −135 = (−27) · 5, so ∛(−135) = −3∛5."],
        check: "Squaring 7√5 gives 245. Cubing −3∛5 gives −135.",
      },
      "Is 2√27 a fully simplified square root?", "It simplifies further because 27 includes a factor of 9. The result is 6√3."),
    section('operations', "Combine like radicals after simplifying", [3],
      "Reduce each radical first. Add or subtract coefficients only when the root index and remaining radicand match. For products of real square roots with nonnegative radicands, multiply inside one square root and then simplify.",
      {
        title: "Identify the like terms",
        problem: "Simplify √45 + √20 − √18.",
        steps: ["Extract perfect squares to get 3√5 + 2√5 − 3√2.",
          "Combine the √5 terms to get 5√5 − 3√2."],
        check: "The radical parts √5 and √2 differ, so the final two terms stay separate.",
      },
      "Simplify √6 · √15.", "The product is √90 = √(9 · 10) = 3√10."),
    section('rationalize', "Rationalize radical denominators", [4, 5],
      "A denominator with one square-root factor can be cleared by multiplying both numerator and denominator by that root. For a sum or difference of two terms with a square root, multiply by the conjugate when it is nonzero. Preserve the original fraction’s domain.",
      {
        title: "Use a conjugate to remove a radical",
        problem: "Rationalize 2/(3 + √7).",
        steps: ["Use 3 − √7 as the conjugate and multiply both parts of the fraction by it.",
          "The denominator becomes 9 − 7 = 2.",
          "Cancel the common factor of 2 to get 3 − √7."],
        check: "(3 − √7)(3 + √7) = 2, giving back the original numerator.",
      },
      "Which factor rationalizes 4/√6?", "Multiply by √6/√6. The result is 4√6/6 = 2√6/3."),
    section('domain', "Preserve real-root and denominator restrictions", [2, 5],
      "A real even root needs a nonnegative radicand. Its radicand must be strictly positive when that root is the whole denominator. An odd root accepts negative and zero radicands. The principal square root of u² is |u| for every real u.",
      {
        title: "Track the allowed inputs",
        problem: "Compare √(x − 5), 1/√(x − 5), and √((x − 5)²).",
        steps: ["The first expression needs x ≥ 5.",
          "The reciprocal needs x > 5 because √0 cannot be a denominator.",
          "The last expression equals |x − 5| for every real x."],
        check: "At x = 3 the final expression is √4 = 2, agreeing with |3 − 5|.",
      },
      "Why can x = 5 be used in √(x − 5) but not its reciprocal?", "The square root is zero at x = 5. Zero is a real value and division by zero is undefined."),
    section('scaling', "Use exponent laws in a scaling model", [1, 2, 5],
      "Separate a scaling factor from the original quantity. A squared model multiplies by the square of the factor, an inverse-square model uses its reciprocal square, and a square-root model multiplies by the principal square root of a nonnegative factor.",
      {
        title: "Predict how power changes at fixed resistance",
        problem: "In the illustrative model P = V²/R with fixed R > 0, what happens when V is tripled?",
        steps: ["Replace V by 3V.",
          "Write (3V)²/R = 9V²/R.",
          "The new value is 9 times the original value."],
        check: "With V = 2 and R = 1, the model changes from 4 to 36, which has the predicted factor of 9.",
      },
      "What scale factor on P makes √P double for positive P?", "Multiply P by 4 because √(4P) = 2√P."),
  ],
};

