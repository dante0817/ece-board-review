import type { RationalExpressionExampleName, LessonSection, WorkedExampleBlock } from '../../domain/learn/lessonTypes';
import { rationalExpressionPracticeGroup } from './rationalExpressionPracticeExamples';

function section(
  example: RationalExpressionExampleName, title: string, objectives: number[], rule: string,
  worked: Omit<WorkedExampleBlock, 'id' | 'type'>,
  prompt: string, answer: string,
): LessonSection {
  const id = 'rational-expressions-' + example;
  return {
    id, title, objectiveIds: objectives.map(objective => 'rat-obj-' + objective),
    blocks: [
      { id: id + '-rule', type: 'definition', text: rule },
      { id: id + '-demo', type: 'rational-expression-example', example },
      { id: id + '-worked', type: 'worked-example', ...worked },
      { id: id + '-check', type: 'checkpoint', prompt, answer },
      rationalExpressionPracticeGroup(example),
    ],
  };
}

export const rationalExpressionChapters: Record<string, LessonSection[]> = {
  'top-alg-fractions': [
    section('domain', "Find every original denominator restriction", [1],
      "A rational expression is defined at real inputs where its original denominator is nonzero. Factor each denominator completely and collect its zeros before simplifying. A repeated factor contributes its zero once.",
      {
        title: "Exclude zeros of two denominator factors",
        problem: "Find the domain of (x² − 9)/(x² − 2x − 3).",
        steps: ["Factor the denominator as (x − 3)(x + 1).",
          "Its zeros are x = 3 and x = −1. Exclude both values.",
          "Every other real input is allowed. A negative denominator is allowed whenever it is nonzero."],
        check: "At x = 2 the denominator is −3 and the fraction is defined.",
      },
      "Which values are excluded by 1/[x²(x − 5)]?", "Exclude 0 and 5. The repeated factor x² gives one excluded value."),
    section('cancel', "Cancel factors and preserve the domain", [1, 2, 6],
      "Factor the complete numerator and denominator before canceling. A common factor may be canceled only where it is nonzero. Keep all original excluded inputs in the simplified result.",
      {
        title: "Recognize a hole after canceling",
        practiceQuestionId: '202',
        problem: "Simplify (x² − 9)/(x² − 2x − 3).",
        steps: ["Factor the numerator as (x − 3)(x + 3) and the denominator as (x − 3)(x + 1).",
          "Keep the exclusions x ≠ 3 and x ≠ −1.",
          "Cancel x − 3 to get (x + 3)/(x + 1) on the original domain."],
        alternateMethod: {
          title: 'Divide the numerator and denominator by their shared factor',
          steps: ['Both polynomials are zero at 3. Synthetic division by x − 3 gives quotients x + 3 and x + 1, respectively.',
            'Take the ratio of those quotients for x ≠ 3 and x ≠ −1.'],
        },
        check: "At x = 3 the simplified formula gives 3/2, but the original is undefined.",
      },
      "Can x be canceled in (x + 4)/x?", "No. The numerator is a sum and its complete expression has no factor of x."),
    section('sign', "Reverse binomial factors without losing a sign", [2, 6],
      "Reversing the terms of a binomial changes its sign: a − b = −(b − a). Pull out the factor −1 before canceling or rewriting a denominator.",
      {
        title: "Account for the opposite factor",
        problem: "Simplify (x² − 16)/(4 − x).",
        steps: ["Factor the numerator as (x − 4)(x + 4).",
          "Write 4 − x = −(x − 4). The denominator excludes x = 4.",
          "Cancel x − 4 to get −(x + 4) for x ≠ 4."],
        check: "At x = 0 the original value is −16/4 = −4. The simplified value is also −4.",
      },
      "How can 3/(7 − x) be written with denominator x − 7?", "Use −3/(x − 7) and keep x ≠ 7."),
    section('multiply', "Multiply rational expressions by factoring", [1, 2, 3],
      "Record restrictions from both original denominators. Factor the numerators and denominators, then cancel common factors in the product. Multiply the remaining factors and carry the original restrictions forward.",
      {
        title: "Cancel across a product",
        problem: "Simplify [(x² − 4)/(x + 5)] · [(x + 5)/(x − 2)].",
        steps: ["Exclude x = −5 and x = 2.",
          "Factor x² − 4 = (x − 2)(x + 2).",
          "Cancel the common factors x + 5 and x − 2. The product is x + 2 on the original domain."],
        check: "At x = 0 the original product is (−4/5) · (−5/2) = 2, which equals x + 2.",
      },
      "Does canceling across a product make the canceled denominator zeros allowed?", "No. The original product needs both fractions to be defined."),
    section('divide', "Divide by a nonzero rational expression", [1, 3],
      "Check two kinds of restrictions before taking the reciprocal. Every original denominator must be nonzero, and the divisor must be nonzero, so its numerator must also be nonzero. Then multiply by the reciprocal of the divisor.",
      {
        title: "Exclude a zero numerator in the divisor",
        problem: "Simplify (x + 1)/(x − 2) ÷ (x² − 1)/(x + 4).",
        steps: ["The original denominators exclude 2 and −4. The divisor is zero at 1 and −1, so exclude both as well.",
          "Write the quotient as [(x + 1)/(x − 2)] · [(x + 4)/((x − 1)(x + 1))].",
          "Cancel x + 1. The result is (x + 4)/[(x − 2)(x − 1)] with all four exclusions."],
        check: "At x = 0 the original quotient is (−1/2) ÷ (−1/4) = 2, which the simplified expression also gives.",
      },
      "Why exclude −4 when x + 4 moves to the numerator?", "The original divisor is undefined at −4. Taking its reciprocal cannot restore that input."),
    section('lcd', "Add and subtract using the LCD", [1, 4, 6],
      "Choose the least common denominator by taking each factor to its highest required power. Rewrite both fractions with that denominator. For subtraction, distribute the minus sign across the entire second numerator.",
      {
        title: "Keep the second numerator grouped",
        problem: "Simplify 2/(x − 1) − 3/(x + 2).",
        steps: ["Exclude x = 1 and x = −2. The LCD is (x − 1)(x + 2).",
          "Rewrite the numerator as 2(x + 2) − 3(x − 1).",
          "Expand and combine to get 7 − x over (x − 1)(x + 2)."],
        check: "At x = 0 the original is −2 − 3/2 = −7/2. The simplified form gives 7/(−2).",
      },
      "What is the LCD of 1/(x − 4) and 1/(x − 4)²?", "The LCD is (x − 4)², the higher power of the shared factor."),
    section('complex', "Simplify complex rational fractions", [1, 3, 5],
      "For a fraction whose numerator or denominator contains fractions, record the restrictions from the inner denominators and require the entire lower expression to be nonzero. Multiply the top and bottom by the LCD of the inner fractions, then simplify.",
      {
        title: "Clear the inner fractions",
        problem: "Simplify (1/x + 1/2)/(1/x − 1/2).",
        steps: ["The inner fractions require x ≠ 0. The lower expression is zero at x = 2, so exclude 2 as well.",
          "Multiply top and bottom by 2x, which is nonzero on the original domain.",
          "The result is (2 + x)/(2 − x) for x ≠ 0 and x ≠ 2."],
        check: "At x = 1 the original is (3/2)/(1/2) = 3, and the simplified result is 3.",
      },
      "Does the simplified denominator show all original exclusions?", "No. In this example 2 − x shows the exclusion at 2, while the inner fraction 1/x also excludes 0."),
    section('application', "Simplify reciprocal formulas in context", [1, 4, 5],
      "Start with the meaning and allowed values of the variables. When a model uses reciprocals, combine the inner fractions on that domain before taking the outer reciprocal.",
      {
        title: "Find an equivalent expression for parallel resistance",
        problem: "Rewrite Rₜ = 1/(1/R₁ + 1/R₂) for finite positive resistances R₁ and R₂.",
        steps: ["The positive resistances are nonzero, and their reciprocal sum is positive.",
          "Combine the inner fractions as (R₁ + R₂)/(R₁R₂).",
          "Take the reciprocal to obtain R₁R₂/(R₁ + R₂)."],
        check: "With R₁ = 4 Ω and R₂ = 12 Ω, the two forms give 1/(1/4 + 1/12) = 48/16 = 3 Ω.",
      },
      "What happens to the total when both positive resistances are doubled?", "The numerator is multiplied by 4 and the denominator by 2, so the total is doubled."),
    {
      id: 'rational-expression-equations',
      title: 'Solve rational equations on the original domain',
      objectiveIds: ['rat-obj-1', 'rat-obj-4', 'rat-obj-6'],
      blocks: [
        { id: 'rational-equation-domain-rule', type: 'definition',
          text: 'Record the original exclusions, then clear the denominators using their least common denominator. Check any resulting solutions against the original domain. An identity holds for every allowed input.' },
        rationalExpressionPracticeGroup('equations'),
      ],
    },
  ],
};

