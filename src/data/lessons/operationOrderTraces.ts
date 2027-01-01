interface EvaluationStep {
  expression: string;
  choices: [string, string];
  correctIndex: number;
  reason: string;
}

// These are authored walkthroughs of explicitly grouped examples.
function step(expression: string, correct: string, alternative: string, reason: string, correctIndex: 0 | 1): EvaluationStep {
  const choices: [string, string] = correctIndex === 0 ? [correct, alternative] : [alternative, correct];
  return { expression, choices, correctIndex, reason };
}

interface EvaluationTrace {
  original: string;
  result: string;
  steps: EvaluationStep[];
}

export const operationTraces = {
  'precedence': [
    { original: "8 + 3 × 2", result: "14", steps: [
      step("8 + 3 × 2", "3 × 2", "8 + 3", "Multiplication takes priority over addition.", 1),
      step("8 + 6", "8 + 6", "Finish without adding", "Only the addition remains.", 0),
    ] },
    { original: "2 + 3² × 4", result: "38", steps: [
      step("2 + 3² × 4", "3²", "3 × 4", "Evaluate the power before multiplying.", 0),
      step("2 + 9 × 4", "9 × 4", "2 + 9", "Multiplication takes priority over addition.", 1),
      step("2 + 36", "2 + 36", "Finish without adding", "The sum is the last operation.", 0),
    ] },
    { original: "18 − 2 × 5 + 1", result: "9", steps: [
      step("18 − 2 × 5 + 1", "2 × 5", "18 − 2", "Complete the multiplication before the sum and difference.", 1),
      step("18 − 10 + 1", "18 − 10", "10 + 1", "Addition and subtraction have equal priority, so start from the left.", 0),
      step("8 + 1", "8 + 1", "Finish without adding", "Add the final term.", 1),
    ] },
  ],
  'grouping': [
    { original: "18 ÷ [7 − (3 + 1)]", result: "6", steps: [
      step("18 ÷ [7 − (3 + 1)]", "3 + 1", "7 − 3", "Simplify the innermost parentheses first.", 0),
      step("18 ÷ [7 − 4]", "7 − 4", "18 ÷ 7", "Finish the bracketed divisor before dividing.", 1),
      step("18 ÷ 3", "18 ÷ 3", "Finish without dividing", "The entire bracket is now one number, so divide.", 0),
    ] },
    { original: "12/(2 + 4)", result: "2", steps: [
      step("12/(2 + 4)", "2 + 4", "12 ÷ 2", "The fraction bar groups the full denominator.", 1),
      step("12 ÷ 6", "12 ÷ 6", "Finish without dividing", "Divide by the group result 6.", 0),
    ] },
    { original: "|3 − 9| + 2", result: "8", steps: [
      step("|3 − 9| + 2", "3 − 9", "9 + 2", "Evaluate inside the absolute value bars first.", 1),
      step("|−6| + 2", "|−6|", "−6 + 2", "Take the absolute value before adding the outside term.", 0),
      step("6 + 2", "6 + 2", "Finish without adding", "Add the two remaining terms.", 1),
    ] },
  ],
  'powers': [
    { original: "−3² + 5", result: "−4", steps: [
      step("−3² + 5", "Square 3, then negate", "Square −3", "The exponent applies to 3. The leading minus stays outside the power.", 1),
      step("−9 + 5", "−9 + 5", "9 + 5", "Keep the leading minus after evaluating the power.", 0),
    ] },
    { original: "(−3)² + 5", result: "14", steps: [
      step("(−3)² + 5", "Square −3", "Square 3, then negate", "The parentheses make −3 the whole base.", 0),
      step("9 + 5", "9 + 5", "−9 + 5", "The square of the negative base is positive.", 1),
    ] },
    { original: "−2³ + 6", result: "−2", steps: [
      step("−2³ + 6", "Cube 2, then negate", "Add 2 and 6", "Evaluate the power in its term before adding 6.", 1),
      step("−8 + 6", "−8 + 6", "8 + 6", "Add the signed result −8 to 6.", 0),
    ] },
  ],
  'equal-priority': [
    { original: "36 ÷ 6 × 2", result: "12", steps: [
      step("36 ÷ 6 × 2", "36 ÷ 6", "6 × 2", "Division and multiplication share one priority level. The division is on the left.", 1),
      step("6 × 2", "6 × 2", "Finish without multiplying", "Multiply the remaining factors.", 0),
    ] },
    { original: "14 − 8 + 3", result: "9", steps: [
      step("14 − 8 + 3", "14 − 8", "8 + 3", "Addition and subtraction share one priority level. The subtraction is on the left.", 0),
      step("6 + 3", "6 + 3", "6 − 3", "The remaining sign is addition.", 1),
    ] },
    { original: "24 ÷ 4 ÷ 2", result: "3", steps: [
      step("24 ÷ 4 ÷ 2", "24 ÷ 4", "4 ÷ 2", "The two divisions are evaluated from left to right.", 1),
      step("6 ÷ 2", "6 ÷ 2", "Finish without dividing", "Divide the left-hand quotient by 2.", 0),
    ] },
  ],
} satisfies Record<string, EvaluationTrace[]>;

