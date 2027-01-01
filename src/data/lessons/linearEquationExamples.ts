interface GuidedCase {
  expression: string;
  steps: [setup: string, rewrite: string, result: string, check: string];
}

export const linearEquationCases = {
  'distribute': [
    { expression: "−2(3x − 4) + 5 = 4 − (x + 1)", steps: [
      "The factor −2 applies to both terms on the left. The minus sign applies to both terms on the right.",
      "−6x + 8 + 5 = 4 − x − 1, so −6x + 13 = 3 − x.",
      "Collect terms to get −5x = −10. Divide to get x = 2.",
      "At x = 2 both original sides equal 1.",
    ] },
    { expression: "3(2x − 1) − 2(x + 4) = x + 4", steps: [
      "Distribute 3 and −2 to their own parentheses.",
      "6x − 3 − 2x − 8 = x + 4, so 4x − 11 = x + 4.",
      "Subtract x and add 11 to get 3x = 15. Thus x = 5.",
      "The original sides give 27 − 18 = 9 and 5 + 4 = 9.",
    ] },
    { expression: "7 − (4x − 1) = 2(x − 2)", steps: [
      "A leading minus sign reverses the signs of both terms in the parentheses.",
      "The expanded equation is 7 − 4x + 1 = 2x − 4, so 8 − 4x = 2x − 4.",
      "Collect terms to get 12 = 6x. Thus x = 2.",
      "The original sides are 7 − (8 − 1) = 0 and 2(2 − 2) = 0.",
    ] },
  ],
  'lcd': [
    { expression: "(x − 2)/4 + (x + 1)/6 = 3", steps: [
      "There are no variable denominators. The LCD is 12.",
      "Multiply every term by 12 to get 3(x − 2) + 2(x + 1) = 36.",
      "Combine to get 5x − 4 = 36, so x = 8.",
      "At x = 8, the original left side gives 6/4 + 9/6 = 3.",
    ] },
    { expression: "(2x − 4)/(x − 2) = x + 1", steps: [
      "Exclude x = 2. On the remaining domain the factor x − 2 is nonzero.",
      "Factor 2x − 4 as 2(x − 2) and cancel to get 2 = x + 1.",
      "The equation gives x = 1, which is allowed.",
      "The original left side is (−2)/(−1) = 2, and the right side is 1 + 1 = 2.",
    ] },
    { expression: "(x − 3)/(x − 3) = x − 2", steps: [
      "Exclude x = 3 before clearing or canceling the denominator.",
      "For x ≠ 3, the ratio on the left is 1, so the equivalent equation on that domain is 1 = x − 2.",
      "The candidate is x = 3. It is outside the original domain, so there is no solution.",
      "At x = 3 the original has 0/0 on the left. The candidate is invalid.",
    ] },
  ],
  'classify': [
    { expression: "3(x − 2) = 3x − 6", steps: [
      "No denominator restricts the domain. Expand the left side.",
      "Both sides equal 3x − 6. Subtract 3x to get −6 = −6.",
      "Identity. Every real x is a solution.",
      "The two original expressions have exactly the same value at every x.",
    ] },
    { expression: "4(x − 2) = 4x − 7", steps: [
      "No denominator restricts the domain. Expand the left side.",
      "The equation becomes 4x − 8 = 4x − 7. Subtract 4x to get −8 = −7.",
      "Contradiction. There is no solution.",
      "The left side is one less than the right side for every x.",
    ] },
    { expression: "2x + 7 = 5x + 1", steps: [
      "The domain is all real x. Start by collecting the x terms.",
      "Subtract 2x and then subtract 1 to get 6 = 3x.",
      "Conditional equation. There is one solution, x = 2.",
      "The original left and right sides both give 11 at x = 2.",
    ] },
    { expression: "(x − 5)/(x − 5) = 1", steps: [
      "Exclude x = 5 before simplifying.",
      "The original fraction equals 1 for every x in its domain.",
      "Identity on the domain. All real x except 5 are solutions.",
      "At x = 5 the fraction is undefined. At every other x, numerator and denominator match and are nonzero.",
    ] },
  ],
  'model': [
    { expression: "Time to a target", steps: [
      "The model is y = 4 + 3t, with t ≥ 0 seconds. The target is y = 19.",
      "Set 4 + 3t = 19. Subtract 4 to get 3t = 15.",
      "Divide by 3 to get t = 5 seconds.",
      "The time is nonnegative and 4 + 3(5) = 19.",
    ] },
    { expression: "Current from an offset model", steps: [
      "An illustrative linear model is V = 2 + 4I, with I ≥ 0 amperes and target V = 14 volts.",
      "Write 14 = 2 + 4I. Subtract 2 to get 12 = 4I.",
      "Divide by 4 to get I = 3 A.",
      "The current is nonnegative and 2 + 4(3) = 14 volts.",
    ] },
    { expression: "Check a count restriction", steps: [
      "The model y = 10 + 2n uses a nonnegative count n. The target is y = 8.",
      "Write 10 + 2n = 8. Subtract 10 to get 2n = −2.",
      "The candidate is n = −1, which fails n ≥ 0. There is no admitted solution.",
      "The smallest possible count is 0 and the model value there is 10, already above the target.",
    ] },
  ],
  'collect-target': [
    { expression: "A = Px + Q(1 − x)", steps: [
      "The target x appears in Px and in Q(1 − x).",
      "Distribute Q and subtract Q to obtain A − Q = Px − Qx.",
      "Factor x and divide by P − Q when P ≠ Q: x = (A − Q)/(P − Q).",
      "If A = 7, P = 10, and Q = 4, then x = 1/2 and the original yields 7.",
    ] },
    { expression: "ax + b = cx + d", steps: [
      "The target x appears on both sides. Collect its coefficients on one side.",
      "Subtract cx and b to obtain (a − c)x = d − b.",
      "When a ≠ c, divide by a − c to get x = (d − b)/(a − c).",
      "With a = 6, b = 2, c = 4, and d = 8, the formula gives x = 3. Both original sides then equal 20.",
    ] },
    { expression: "W = kx + m(x − a)", steps: [
      "The target x appears in kx and inside m(x − a).",
      "Distribute m and add ma to obtain W + ma = kx + mx.",
      "Factor x and divide by k + m when k + m ≠ 0: x = (W + ma)/(k + m).",
      "With k = 2, m = 1, a = 4, and W = 5, the formula gives x = 3. The original gives 6 − 1 = 5.",
    ] },
  ],
  'units': [
    { expression: "V = IR, solve for R", steps: [
      "V is voltage in volts, I is current in amperes, and the calculation assumes I ≠ 0.",
      "Divide both sides by I to get R = V/I.",
      "At V = 15 V and I = 3 A, R = 5 Ω. The units V/A give ohms.",
      "Substitution gives (3 A)(5 Ω) = 15 V.",
    ] },
    { expression: "Q = It, solve for t", steps: [
      "Q is charge in coulombs and I is constant current in amperes, with I ≠ 0.",
      "Divide both sides by I to get t = Q/I.",
      "At Q = 18 C and I = 3 A, t = 6 s. An ampere is a coulomb per second.",
      "Substitution gives (3 C/s)(6 s) = 18 C.",
    ] },
    { expression: "d = d₀ + vt, solve for v", steps: [
      "The distances are in meters and time t is measured in seconds. Assume t ≠ 0.",
      "Subtract d₀ and divide by t: v = (d − d₀)/t.",
      "If d = 23 m, d₀ = 3 m, and t = 4 s, then v = 5 m/s.",
      "Substitution gives 3 m + (5 m/s)(4 s) = 23 m.",
    ] },
  ],
} satisfies Record<string, GuidedCase[]>;

export const rearrangementCases = [
  {
    expression: "V = IR",
    targets: [
      { variable: "I", operation: "Divide both sides by R, assuming R ≠ 0.", result: "I = V/R",
        check: "At V = 12 and R = 4, I = 3, and 3 × 4 gives 12." },
      { variable: "R", operation: "Divide both sides by I, assuming I ≠ 0.", result: "R = V/I",
        check: "At V = 12 and I = 3, R = 4, and 3 × 4 gives 12." },
    ],
  },
  {
    expression: "d = d₀ + vt",
    targets: [
      { variable: "d₀", operation: "Subtract vt from both sides. No division is needed.", result: "d₀ = d − vt",
        check: "At d = 17, v = 3, and t = 4, d₀ = 5. Adding 3 × 4 returns 17." },
      { variable: "v", operation: "Subtract d₀, then divide by t, assuming t ≠ 0.", result: "v = (d − d₀)/t",
        check: "At d = 17, d₀ = 5, and t = 4, v = 3. The original gives 5 + 3 × 4 = 17." },
      { variable: "t", operation: "Subtract d₀, then divide by v, assuming v ≠ 0.", result: "t = (d − d₀)/v",
        check: "At d = 17, d₀ = 5, and v = 3, t = 4. The original gives 5 + 3 × 4 = 17." },
    ],
  },
  {
    expression: "P = 2ℓ + 2w",
    targets: [
      { variable: "ℓ", operation: "Subtract 2w, then divide the entire result by 2.", result: "ℓ = (P − 2w)/2",
        check: "At P = 26 and w = 5, ℓ = 8. The original gives 16 + 10 = 26." },
      { variable: "w", operation: "Subtract 2ℓ, then divide the entire result by 2.", result: "w = (P − 2ℓ)/2",
        check: "At P = 26 and ℓ = 8, w = 5. The original gives 16 + 10 = 26." },
    ],
  },
];

