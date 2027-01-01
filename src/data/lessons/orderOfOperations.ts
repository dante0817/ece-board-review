import type { LessonSection, OperationOrderExampleName } from '../../domain/learn/lessonTypes';

function section(
  example: OperationOrderExampleName, title: string, objectives: number[], rule: string,
  worked: { title: string; problem: string; steps: string[]; check: string },
  prompt: string, answer: string,
): LessonSection {
  const id = 'operation-order-' + example;
  return {
    id, title, objectiveIds: objectives.map(objective => 'order-obj-' + objective),
    blocks: [
      { id: id + '-rule', type: 'definition', text: rule },
      { id: id + '-demo', type: 'operation-order-example', example },
      { id: id + '-worked', type: 'worked-example', ...worked },
      { id: id + '-check', type: 'checkpoint', prompt, answer },
    ],
  };
}

export const orderOfOperationsChapters: Record<string, LessonSection[]> = {
  'top-order-operations': [
    section('precedence', "Choose the next operation", [1, 2],
      "After grouping, evaluate powers, then multiplication and division, then addition and subtraction. This order tells you which parts of an expression form units. Work on one valid operation at a time and carry the other terms forward.",
      {
        title: "Use powers and multiplication before adding",
        problem: "Evaluate 3 + 2² × 5.",
        steps: ["Evaluate 2² to get 3 + 4 × 5.",
          "Multiply 4 × 5 to get 3 + 20.",
          "Add to obtain 23."],
        check: "Writing 3 + [(2²) × 5] makes the same order explicit.",
      },
      "What is the first operation in 5 + 4 × 3?", "Multiply 4 × 3. Then add 5 for a result of 17."),
    section('grouping', "Read nested groups, fraction bars, and absolute value", [1, 2],
      "Resolve the innermost grouping before the operation that uses that group. A fraction bar groups the entire numerator and denominator. Absolute value bars enclose an expression whose magnitude is taken after its internal operations are evaluated.",
      {
        title: "Work from the innermost group outward",
        problem: "Evaluate 32 ÷ [2 × (3 + 1)].",
        steps: ["Inside the inner parentheses, add 3 + 1 = 4.",
          "Inside the brackets, multiply 2 × 4 = 8.",
          "Divide 32 by 8 to get 4."],
        check: "The bracketed group is one divisor. Writing the fraction 32/[2(3+1)] yields the same result.",
      },
      "What is the result of 18/(2 + 4)?", "The denominator is 6, so the quotient is 3."),
    section('powers', "Distinguish a leading minus from a negative base", [1, 2],
      "An exponent applies to its base. In −a² the base is a and the leading minus is applied after the power. In (−a)² the minus sign is inside the parentheses and is part of the base.",
      {
        title: "Compare two forms that differ only in grouping",
        problem: "Evaluate −5² + (−5)².",
        steps: ["Read the first term as −(5²) = −25.",
          "Read the second term as (−5)(−5) = 25.",
          "The sum is −25 + 25 = 0."],
        check: "The expressions have the same magnitude for this exponent and opposite signs.",
      },
      "Why do −2³ and (−2)³ give the same value?", "Both equal −8 for this odd exponent. A negative factor multiplied three times gives a negative result."),
    section('equal-priority', "Work left to right at equal priority", [1],
      "Multiplication and division share one priority level. Addition and subtraction share a lower level. When operations at the same level are in the same group, process them from left to right. When juxtaposition beside division leaves the grouping unclear, use explicit parentheses or a fraction bar.",
      {
        title: "Resolve two ties in one expression",
        problem: "Evaluate 42 ÷ 7 × 2 + 9 − 3.",
        steps: ["Divide 42 by 7 first, then multiply the quotient 6 by 2.",
          "The expression is now 12 + 9 − 3.",
          "Add 12 + 9 first, then subtract 3 to get 18."],
        check: "The fully grouped form is (((42 ÷ 7) × 2) + 9) − 3.",
      },
      "What does 20 − 4 + 1 equal without parentheses?", "First subtract 4, then add 1. The result is 17."),
    section('swap-group', "Distinguish swapping from regrouping", [3, 6],
      "Commutativity swaps the operands. Associativity changes parentheses while keeping the operand order. Both properties apply to addition and multiplication of real numbers. Subtraction and division do not generally allow these rewrites.",
      {
        title: "Compare two groupings of a quotient",
        problem: "Compare (12 ÷ 3) ÷ 2 and 12 ÷ (3 ÷ 2).",
        steps: ["The first grouping gives 4 ÷ 2 = 2.",
          "The second grouping gives 12 ÷ (3/2) = 8.",
          "The unequal results show that division is not associative."],
        check: "Even though the three numbers appear in the same order, their grouping changes which divisor is used.",
      },
      "Which property rewrites (2 + 5) + 8 as 2 + (5 + 8)?", "The associative property of addition. The order 2, 5, 8 stays the same."),
    section('distribute', "Distribute to every term and factor in reverse", [4, 6],
      "Distribute the outside factor to every term inside the group. Carry the signs with their terms. Factoring reverses distribution by writing a sum as a common factor times a group.",
      {
        title: "Handle a negative outside factor",
        problem: "Expand −3(2x − 5), then check at x=1.",
        steps: ["Multiply −3 by 2x to get −6x.",
          "Multiply −3 by −5 to get +15. The result is −6x + 15.",
          "At x=1, the original is −3(−3)=9 and the rewrite is −6+15=9."],
        check: "Expanding −3[2x + (−5)] gives the two terms with their correct signs.",
      },
      "Factor out 4 in 8x + 12.", "Write 8x + 12 as 4(2x + 3). Distributing 4 recovers the original terms."),
    section('identity-inverse', "Use identities and inverses with their conditions", [5],
      "An identity leaves a number unchanged. Adding 0 and multiplying by 1 are the two identities here. An additive inverse gives 0 when added to the number. A multiplicative inverse gives 1 when multiplied by the number, and requires a nonzero number.",
      {
        title: "Find both inverses of −5",
        problem: "What are the additive and multiplicative inverses of −5?",
        steps: ["Its additive inverse is 5 because −5 + 5 = 0.",
          "Its multiplicative inverse is −1/5 because (−5)(−1/5) = 1."],
        check: "Check which identity each operation returns. Addition returns 0 and multiplication returns 1.",
      },
      "Which inverse does 0 have?", "Its additive inverse is 0. It has no multiplicative inverse because 0 times any real number is 0."),
    section('check-rewrite', "Use counterexamples to check proposed rewrites", [4, 6],
      "A valid rewrite preserves value at every input in its stated domain. A single counterexample disproves a proposed rewrite. One matching input can check arithmetic but cannot prove equivalence.",
      {
        title: "Find a counterexample to a false rewrite",
        problem: "Is (x + 6)/3 equal to x + 2 for all real x?",
        steps: ["At x=0 both forms give 2, so that one input does not settle the question.",
          "At x=3 the left side gives 3 and the right side gives 5.",
          "This counterexample disproves the proposed rewrite. The correct split is x/3 + 2."],
        check: "The denominator divides both x and 6.",
      },
      "Does (x + 2)² = x² + 4 hold for all x?", "No. At x=1 the left side is 9 and the right side is 5. The correct expansion includes 4x."),
  ],
};

