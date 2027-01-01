import type { LessonSection, RealNumberExampleName } from '../../domain/learn/lessonTypes';

function section(
  example: RealNumberExampleName, title: string, objectives: number[], rule: string,
  worked: { title: string; problem: string; steps: string[]; check: string },
  prompt: string, answer: string,
): LessonSection {
  const id = 'real-numbers-' + example;
  return {
    id, title, objectiveIds: objectives.map(objective => 'real-obj-' + objective),
    blocks: [
      { id: id + '-rule', type: 'definition', text: rule },
      { id: id + '-demo', type: 'real-number-example', example },
      { id: id + '-worked', type: 'worked-example', ...worked },
      { id: id + '-check', type: 'checkpoint', prompt, answer },
    ],
  };
}

export const realNumberChapters: Record<string, LessonSection[]> = {
  'top-real-numbers': [
    section('sets', "Classify values in nested number sets", [1],
      "In this course the natural numbers start at 1. The whole numbers add 0, and the integers add the negative whole-number values. Every integer n is rational because n = n/1. The real numbers consist of the rationals and the irrationals.",
      {
        title: "Classify the value after simplifying",
        problem: "What is the smallest listed set that contains −18/6?",
        steps: ["Reduce −18/6 to −3.",
          "The value is negative and has no fractional part, so it is an integer.",
          "It is also rational and real."],
        check: "Writing −3 as −3/1 confirms that it is rational.",
      },
      "Which is the smallest listed set containing 0 in this course?", "Whole numbers. Zero is also an integer, rational, and real."),
    section('decimals', "Recognize terminating and repeating decimals", [2],
      "Reduce a fraction before judging its decimal expansion. If the denominator has only 2 and 5 as prime factors, the decimal terminates. Any other reduced denominator produces an eventually repeating decimal. Parentheses can show the block of digits that repeats.",
      {
        title: "Reduce first, then classify the decimal",
        problem: "Does 6/15 terminate in base ten?",
        steps: ["Reduce 6/15 to 2/5.",
          "The reduced denominator is 5, so it divides a power of 10.",
          "Write 2/5 as 4/10 = 0.4."],
        check: "Multiplying 0.4 by 15 gives the original numerator 6.",
      },
      "What does 0.1(6) mean, and is it rational?", "It means 0.1666… and is rational. It is the decimal expansion of 1/6."),
    section('irrational', "Distinguish irrational values from radicals that simplify", [1, 2],
      "An irrational number is real and cannot be expressed as a quotient of integers. Its base-ten decimal neither terminates nor eventually repeats. The square root of a positive integer is an integer if the integer is a perfect square and is irrational otherwise.",
      {
        title: "Check the radicand before classifying",
        problem: "Compare √49 and √50.",
        steps: ["Since 7² = 49, √49 = 7, which is natural.",
          "The integer 50 lies between 7² and 8² and is not a perfect square.",
          "Therefore √50 is irrational, even though its value is near 7."],
        check: "Squaring 7 gives 49. The neighboring root √50 is greater than 7.",
      },
      "Is √(9/16) rational?", "Yes. It equals 3/4 because both the numerator and denominator have rational square roots."),
    section('line', "Place exact values on a number line", [3, 6],
      "Values increase from left to right on a horizontal number line. Negative values lie to the left of zero and positive values lie to the right. A decimal estimate can help place a radical while its symbol keeps the exact value.",
      {
        title: "Locate a negative fraction and a positive radical",
        problem: "Place −3/2 and √2 relative to the nearest integers.",
        steps: ["Write −3/2 as −1.5. It lies halfway between −2 and −1.",
          "The positive root √2 lies between 1 and 2 because 1² < 2 < 2².",
          "The estimate 1.414… places √2 just left of 1.5."],
        check: "The two points lie on opposite sides of 0, and −3/2 is farther left.",
      },
      "Between which consecutive integers does −√5 lie?", "Between −3 and −2. Since 2 < √5 < 3, negation reverses the order."),
    section('compare', "Compare fractions, decimals, and radicals", [3, 6],
      "Use equivalent forms or locate the values on a common number line. Values at the same point are equal even if written differently. To compare nonnegative quantities, squaring preserves their order.",
      {
        title: "Compare a radical with a rational benchmark",
        problem: "Which is greater, √2 or 3/2?",
        steps: ["Both values are positive, so compare their squares.",
          "The squares are 2 and 9/4. Because 2 < 9/4, √2 < 3/2."],
        check: "On the number line √2 is near 1.414 and 3/2 is at 1.5.",
      },
      "Which is farther left, −1.25 or −1.2?", "−1.25. Writing −1.2 as −1.20 makes the order clear."),
    section('distance', "Measure absolute value and distance", [4],
      "The opposite of x is −x. The absolute value |x| is the distance from x to zero. The distance between a and b is |a − b| and has the same value in either direction.",
      {
        title: "Measure a distance across zero",
        problem: "Find the distance between −2 and 3.",
        steps: ["Subtract the coordinates: −2 − 3 = −5.",
          "Take the absolute value to get |−5| = 5.",
          "Reversing the subtraction gives |3 − (−2)| = 5."],
        check: "The number-line segment is 2 units left of zero and 3 units right of zero, so its length is 5.",
      },
      "A point is 3 units from −1. Which two coordinates are possible?", "−4 and 2. Move 3 units left or right from −1."),
    section('closure', "Check closure and whether an operation is defined", [5],
      "A set is closed under an operation if the result stays in the set for every admitted input. Check whether the operation is defined first. Closure is disproved by a single example whose result leaves the set.",
      {
        title: "Test division on integers and rationals",
        problem: "Are the integers closed under division by a nonzero integer?",
        steps: ["Use 1 and 2, both integers with a nonzero divisor.",
          "Their quotient 1/2 is rational and is not an integer.",
          "This counterexample shows that the integers are not closed under division."],
        check: "The rationals are closed under division by a nonzero rational because the quotient can still be written as a ratio of integers.",
      },
      "Are the whole numbers closed under subtraction?", "No. For example, 2 − 5 gives −3, which is outside the whole numbers."),
    section('bounds', "Bound a value before rounding it", [3, 6],
      "Use exact comparisons to find an interval containing a value. For a positive square root, compare squares of nonnegative endpoints with the radicand. For its negative opposite, reverse the bounds. Rounding gives an approximation and does not change the exact value.",
      {
        title: "Bracket a negative radical to the hundredths",
        problem: "Find consecutive hundredths that bracket −√3.",
        steps: ["Compute 1.73² = 2.9929 and 1.74² = 3.0276.",
          "Since 2.9929 < 3 < 3.0276, the positive root lies between 1.73 and 1.74.",
          "Reverse the order after negating: −1.74 < −√3 < −1.73."],
        check: "The approximation −1.732… is inside the bracket.",
      },
      "Between which consecutive tenths does √5 lie?", "Between 2.2 and 2.3 because 2.2² = 4.84 and 2.3² = 5.29."),
  ],
};

