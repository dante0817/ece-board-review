type Steps = [domain: string, transform: string, solve: string, check: string];

interface GuidedCase {
  equation: string;
  steps: Steps;
}

export const guidedCases = {
  lcd: [
    { equation: '3/x − 2/(x + 2) = 1', steps: [
      'The denominators exclude x = 0 and x = −2.',
      'Multiply every term by x(x + 2). This gives 3(x + 2) − 2x = x(x + 2).',
      'Rearrange to x² + x − 6 = (x + 3)(x − 2) = 0. The candidates are −3 and 2.',
      'Both candidates are allowed. At −3 the left side is −1 + 2 = 1. At 2 it is 3/2 − 1/2 = 1. Both are solutions.',
    ] },
    { equation: '1/(x − 1) + 1/(x + 1) = 3/(x − 1)', steps: [
      'The denominators exclude x = 1 and x = −1.',
      'Multiply by (x − 1)(x + 1). This gives (x + 1) + (x − 1) = 3(x + 1).',
      'Solve 2x = 3x + 3 to get x = −3.',
      'At x = −3 the original left side is −1/4 − 1/2 = −3/4, equal to the original right side.',
    ] },
    { equation: '4/(x − 2) = 2/(x + 1)', steps: [
      'The denominators exclude x = 2 and x = −1.',
      'Multiply by (x − 2)(x + 1) to get 4(x + 1) = 2(x − 2).',
      'Solve 4x + 4 = 2x − 4 to get x = −4.',
      'At x = −4 the original sides are 4/(−6) and 2/(−3). Both equal −2/3.',
    ] },
  ],
  isolate: [
    { equation: '2√(x − 1) + 3 = 9', steps: [
      'The radicand x − 1 must be nonnegative, so x ≥ 1.',
      'Subtract 3 from both sides and divide by 2. The isolated equation is √(x − 1) = 3.',
      'Square both sides to get x − 1 = 9, so x = 10.',
      'At x = 10 the original left side is 2√9 + 3 = 9. This matches the right side.',
    ] },
    { equation: '√(x + 2) − 1 = 1', steps: [
      'The radicand x + 2 must be nonnegative, so x ≥ −2.',
      'Add 1 to both sides to isolate √(x + 2) = 2.',
      'Square both sides to get x + 2 = 4, so x = 2.',
      'At x = 2 the original left side is √4 − 1 = 1. This matches the right side.',
    ] },
    { equation: '3√(x + 4) + 1 = −5', steps: [
      'The radicand x + 4 must be nonnegative, so x ≥ −4.',
      'Subtract 1 and divide by 3 to get √(x + 4) = −2.',
      'A principal square root is nonnegative, so there is no solution. Squaring anyway would produce x = 0.',
      'At x = 0 the original left side is 3√4 + 1 = 7. The right side is −5, so the candidate fails.',
    ] },
  ],
  multiple: [
    { equation: '√(x + 5) + √x = 5', steps: [
      'Both radicands must be nonnegative. Together they require x ≥ 0.',
      'Write √(x + 5) = 5 − √x. Square and keep the middle term: x + 5 = 25 − 10√x + x.',
      'Simplify to √x = 2, then square to get x = 4.',
      'At x = 4 the original left side is √9 + √4 = 5. This matches the right side.',
    ] },
    { equation: '√(x + 9) − √x = 1', steps: [
      'Both radicands must be nonnegative. Together they require x ≥ 0.',
      'Write √(x + 9) = 1 + √x. Square to get x + 9 = 1 + 2√x + x.',
      'Simplify to √x = 4, then square to get x = 16.',
      'At x = 16 the original left side is √25 − √16 = 1. This matches the right side.',
    ] },
    { equation: '√(x + 9) + √x = 2', steps: [
      'Both radicands must be nonnegative. Together they require x ≥ 0.',
      'Write √(x + 9) = 2 − √x. Square to get x + 9 = 4 − 4√x + x.',
      'This requires √x = −5/4, so there is no solution. Squaring again would produce x = 25/16.',
      'At x = 25/16 the original left side is 13/4 + 5/4 = 9/2. The right side is 2, so the candidate fails.',
    ] },
  ],
  odd: [
    { equation: '∛(x + 4) = −2', steps: [
      'A real cube root accepts any real radicand and can return a negative value.',
      'Cube both sides to get x + 4 = (−2)³ = −8. Cubing is one-to-one over the reals.',
      'Subtract 4 from both sides to get x = −12.',
      'At x = −12, ∛(−12 + 4) = ∛(−8) = −2. The negative value is a valid output.',
    ] },
    { equation: '√(x + 4) = −2', steps: [
      'A real square root requires x ≥ −4 and its principal value is nonnegative.',
      'The right side is negative, so the original equation is impossible.',
      'Squaring anyway gives x + 4 = 4, which produces the candidate x = 0.',
      'At x = 0 the original left side is √4 = 2. The right side is −2, so the candidate fails.',
    ] },
    { equation: '√(x + 4) = 0', steps: [
      'The radicand must satisfy x + 4 ≥ 0. The square root can equal zero at the boundary.',
      'Square both sides to get x + 4 = 0.',
      'Subtract 4 from both sides to get x = −4.',
      'At x = −4 the original left side is √0 = 0. The boundary point is a solution.',
    ] },
  ],
  application: [
    { equation: 'Target: 3 Ω', steps: [
      'With R₁ = 6 Ω, require R₂ > 0. For finite positive R₂ the total is strictly less than 6 Ω.',
      'Set 6R₂/(6 + R₂) = 3. Multiply by the nonzero denominator to get 6R₂ = 3(6 + R₂).',
      'Solve 3R₂ = 18 to get R₂ = 6 Ω.',
      'The value is positive and substitution gives 6 × 6/(6 + 6) = 3 Ω.',
    ] },
    { equation: 'Target: 6 Ω', steps: [
      'With R₁ = 6 Ω, require R₂ > 0. For finite positive R₂ the total is strictly less than 6 Ω.',
      'Set 6R₂/(6 + R₂) = 6. Multiply by the nonzero denominator to get 6R₂ = 6(6 + R₂).',
      'Subtract 6R₂ from both sides to get 0 = 36, so no finite value solves the equation.',
      'The total approaches 6 Ω as R₂ grows. Every finite positive R₂ gives a total below 6 Ω.',
    ] },
    { equation: 'Target: 8 Ω', steps: [
      'With R₁ = 6 Ω, require R₂ > 0. For finite positive R₂ the total is strictly less than 6 Ω.',
      'Set 6R₂/(6 + R₂) = 8. Multiply by the nonzero denominator to get 6R₂ = 8(6 + R₂).',
      'The algebra gives −2R₂ = 48, so R₂ = −24 Ω.',
      'The candidate fails the requirement R₂ > 0. There is no positive resistance that gives 8 Ω.',
    ] },
  ],
} satisfies Record<string, GuidedCase[]>;

