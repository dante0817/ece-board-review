interface GuidedCase {
  expression: string;
  steps: [restrictions: string, rewrite: string, result: string, check: string];
}

export const rationalExpressionCases = {
  sign: [
    { expression: "(x² − 25)/(5 − x)", steps: [
      "The original denominator excludes x = 5.",
      "Write 5 − x = −(x − 5) and factor x² − 25 = (x − 5)(x + 5).",
      "Cancel x − 5 to get −(x + 5) with x ≠ 5.",
      "At x = 0 both forms give −5.",
    ] },
    { expression: "(x − 4)/(4 − x)", steps: [
      "The original denominator excludes x = 4.",
      "Write 4 − x = −(x − 4). The denominator contains a factor of −1.",
      "Cancel x − 4 to get −1 with x ≠ 4.",
      "At x = 0 the original is −4/4 = −1. At x = 4 the original is undefined.",
    ] },
    { expression: "1/(2 − x) + 3/(x − 2)", steps: [
      "Both original denominators exclude x = 2.",
      "Rewrite 1/(2 − x) as −1/(x − 2) to get matching denominators.",
      "Add −1 + 3 to get 2/(x − 2), with x ≠ 2.",
      "At x = 0 the original is 1/2 − 3/2 = −1. The new expression gives 2/(−2) = −1.",
    ] },
  ],
  multiply: [
    { expression: "[(x² − 4)/(x + 5)] · [(x + 5)/(x − 2)]", steps: [
      "The original denominators exclude x = −5 and x = 2.",
      "Factor x² − 4 as (x − 2)(x + 2). Write all numerator and denominator factors as a single product.",
      "Cancel x − 2 and x + 5 to get x + 2 with both exclusions.",
      "At x = 0, (−4/5) · (−5/2) = 2, which matches x + 2.",
    ] },
    { expression: "[3x/(x − 1)] · [(x − 1)²/(6x²)]", steps: [
      "The original denominators exclude x = 1 and x = 0.",
      "The common factors include 3, one x, and one x − 1.",
      "The remaining expression is (x − 1)/(2x), with x ≠ 0 and x ≠ 1.",
      "At x = 2 the original product is 6 · (1/24) = 1/4. The simplified form gives 1/4.",
    ] },
    { expression: "[(x + 2)/(x − 3)] · [(x − 4)/(x + 1)]", steps: [
      "The original denominators exclude x = 3 and x = −1.",
      "All four binomial factors are distinct.",
      "Multiply the fractions to get [(x + 2)(x − 4)]/[(x − 3)(x + 1)]. No common factor cancels.",
      "At x = 0 both forms give 8/3.",
    ] },
  ],
  divide: [
    { expression: "(x + 1)/(x − 2) ÷ (x² − 1)/(x + 4)", steps: [
      "Exclude x = 2 and x = −4 from the denominators. Exclude x = 1 and x = −1 because the divisor is zero there.",
      "Multiply by (x + 4)/[(x − 1)(x + 1)], the reciprocal of the divisor.",
      "Cancel x + 1 to get (x + 4)/[(x − 2)(x − 1)]. Keep all four exclusions.",
      "At x = 0 the quotient is (−1/2) ÷ (−1/4) = 2. The simplified result gives 2.",
    ] },
    { expression: "2x/(x + 3) ÷ 4x²/(x − 1)", steps: [
      "Exclude x = −3 and x = 1 from the denominators. Exclude x = 0 because the divisor is zero there.",
      "Multiply 2x/(x + 3) by (x − 1)/(4x²).",
      "Cancel one factor of 2x to get (x − 1)/[2x(x + 3)]. Keep all three exclusions.",
      "At x = 2 the original is (4/5) ÷ 16 = 1/20. The simplified result is 1/20.",
    ] },
    { expression: "(x² − 9)/(x − 3) ÷ (x + 3)/(x − 5)", steps: [
      "Exclude x = 3 and x = 5 from the denominators. Exclude x = −3 because the divisor is zero there.",
      "Factor x² − 9 as (x − 3)(x + 3), then multiply by (x − 5)/(x + 3).",
      "Cancel the factors x − 3 and x + 3 to get x − 5, with x ≠ −3, 3, 5.",
      "At x = 0 the original is 3 ÷ (−3/5) = −5. The simplified form gives −5.",
    ] },
  ],
  complex: [
    { expression: "(1/x + 1/2)/(1/x − 1/2)", steps: [
      "The inner fractions exclude x = 0. At x = 2 the complete lower expression is zero, so exclude 2.",
      "The inner LCD is 2x. Multiply the complete top and bottom by 2x.",
      "This gives (2 + x)/(2 − x), with x ≠ 0 and x ≠ 2.",
      "At x = 1 the original is (3/2)/(1/2) = 3. The simplified result is 3.",
    ] },
    { expression: "[1/(x − 1)]/[2/(x + 1)]", steps: [
      "Exclude x = 1 and x = −1. The complete lower expression has a nonzero constant numerator.",
      "Multiply the complete top and bottom by (x − 1)(x + 1).",
      "The numerator becomes x + 1 and the denominator becomes 2(x − 1). Keep both exclusions.",
      "At x = 0 the original is −1/2 and the simplified result is 1/[2(−1)] = −1/2.",
    ] },
    { expression: "[1/x − 1/(x + 1)]/[1/x + 1/(x + 1)]", steps: [
      "Exclude x = 0 and x = −1. The lower expression also vanishes at x = −1/2.",
      "Multiply the complete top and bottom by the inner LCD x(x + 1).",
      "This gives [(x + 1) − x]/[(x + 1) + x] = 1/(2x + 1) with all three exclusions.",
      "At x = 1 the original is (1/2)/(3/2) = 1/3. The simplified result is 1/3.",
    ] },
  ],
  application: [
    { expression: "Parallel resistance", steps: [
      "Let R₁ > 0 and R₂ > 0. The reciprocal sum is also positive.",
      "Combine 1/R₁ + 1/R₂ over R₁R₂ to get (R₁ + R₂)/(R₁R₂).",
      "The equivalent resistance is the reciprocal R₁R₂/(R₁ + R₂).",
      "At R₁ = 4 Ω and R₂ = 12 Ω, both forms give 3 Ω.",
    ] },
    { expression: "Total conductance", steps: [
      "For parallel resistances R and 12 Ω, use R > 0. Conductance is the sum of their reciprocals.",
      "The LCD of 1/R and 1/12 is 12R.",
      "The sum is (R + 12)/(12R) siemens when R is measured in ohms.",
      "At R = 4 Ω, the sum is 1/4 + 1/12 = 1/3 siemens. The simplified form gives 16/48.",
    ] },
    { expression: "Combined work time", steps: [
      "Let a and b be positive times for two workers to finish one job individually at constant rates.",
      "Their combined rate is 1/a + 1/b = (a + b)/(ab) jobs per unit time.",
      "The time for one job is the reciprocal ab/(a + b).",
      "At a = 4 h and b = 6 h, both forms give 12/5 h.",
    ] },
  ],
} satisfies Record<string, GuidedCase[]>;

