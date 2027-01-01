interface GuidedCase {
  expression: string;
  steps: [rule: string, result: string, check: string];
}

export const exponentRadicalCases = {
  'power': [
    { expression: "(x³)⁴", steps: [
      "Multiply the inner exponent 3 by the outer exponent 4.",
      "(x³)⁴ = x¹².",
      "At x = 2, 8⁴ = 4096 = 2¹².",
    ] },
    { expression: "(2a²b³)³", steps: [
      "Cube the coefficient and apply the outer exponent to both variable factors.",
      "(2a²b³)³ = 8a⁶b⁹.",
      "At a = 2 and b = 1, the two forms both give 512.",
    ] },
    { expression: "(3u²/v³)²", steps: [
      "With v ≠ 0, square the numerator and denominator, including the coefficient 3.",
      "(3u²/v³)² = 9u⁴/v⁶, with v ≠ 0.",
      "At u = 2 and v = 2, both forms give 9/4.",
    ] },
  ],
  'zero-negative': [
    { expression: "7⁰", steps: [
      "The zero-power rule applies because the base is nonzero.",
      "7⁰ = 1.",
      "7²/7² = 1 and 7^(2 − 2) = 7⁰.",
    ] },
    { expression: "(−3)⁻²", steps: [
      "Take the reciprocal of the square. Keep the negative base inside parentheses.",
      "(−3)⁻² = 1/(−3)² = 1/9.",
      "Multiplying 1/9 by (−3)² gives 1.",
    ] },
    { expression: "0⁻²", steps: [
      "Taking a reciprocal would put zero in the denominator.",
      "0⁻² is undefined.",
      "No number multiplied by 0² could give 1.",
    ] },
  ],
  'fractional': [
    { expression: "81^(3/4)", steps: [
      "The denominator is 4, so take the fourth root. The numerator means cube the result.",
      "81^(3/4) = 3³ = 27.",
      "3⁴ = 81, and cubing 3 gives 27.",
    ] },
    { expression: "(−32)^(2/5)", steps: [
      "The reduced denominator is odd. Take the real fifth root, which gives −2.",
      "(−32)^(2/5) = (−2)² = 4.",
      "(−2)⁵ = −32, and the square of −2 is 4.",
    ] },
    { expression: "16^(−3/4)", steps: [
      "Take the fourth root and cube. The negative exponent then takes a reciprocal.",
      "16^(−3/4) = 1/2³ = 1/8.",
      "The positive power gives 8. The two powers multiply to 1.",
    ] },
    { expression: "(−16)^(3/4)", steps: [
      "The exponent is already reduced and the denominator is even.",
      "(−16)^(3/4) is undefined over the reals.",
      "A fourth power of a real number is nonnegative.",
    ] },
  ],
  'operations': [
    { expression: "2√8 + √18", steps: [
      "Simplify √8 = 2√2 and √18 = 3√2. The radical parts match.",
      "2√8 + √18 = 4√2 + 3√2 = 7√2.",
      "Adding 4 and 3 gives 7 copies of √2.",
    ] },
    { expression: "√48 − √50", steps: [
      "Simplify √48 = 4√3 and √50 = 5√2. The radical parts differ.",
      "√48 − √50 = 4√3 − 5√2.",
      "The two terms have different radicands after extracting every square factor.",
    ] },
    { expression: "√6 · √15", steps: [
      "Both radicands are nonnegative, so multiply under one square root.",
      "√6 · √15 = √90 = 3√10.",
      "Squaring the nonnegative simplified product gives 90.",
    ] },
  ],
  'rationalize': [
    { expression: "7/√14", steps: [
      "Multiply by √14/√14. Its value is 1, since √14 is nonzero.",
      "7/√14 = 7√14/14 = √14/2.",
      "Multiplying √14/2 by the original denominator √14 gives 7.",
    ] },
    { expression: "1/(√7 + 2)", steps: [
      "Multiply both parts of the fraction by the conjugate √7 − 2.",
      "1/(√7 + 2) = (√7 − 2)/3.",
      "The conjugates multiply to 7 − 4 = 3.",
    ] },
    { expression: "3/(2 − √7)", steps: [
      "Multiply both parts by the conjugate 2 + √7. The product in the denominator is 4 − 7 = −3.",
      "3/(2 − √7) = −2 − √7.",
      "Multiplying −2 − √7 by the original denominator 2 − √7 gives 3.",
    ] },
  ],
  'scaling': [
    { expression: "V²/R, triple V", steps: [
      "At fixed positive R, substitute 3V for V and square both factors of the product.",
      "The new power is 9 times the original power.",
      "The scale factor is 3² = 9.",
    ] },
    { expression: "1/d², double d", steps: [
      "For d > 0, substitute 2d for d. The squared distance appears in the denominator.",
      "The new value is 1/4 of the original.",
      "The scale factor is 1/2² = 1/4.",
    ] },
    { expression: "√P, quadruple P", steps: [
      "For P > 0, substitute 4P for P and pull out the square root of 4.",
      "The new value is 2 times the original.",
      "The scale factor is √4 = 2.",
    ] },
  ],
} satisfies Record<string, GuidedCase[]>;

