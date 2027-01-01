import type { LessonSection, SignedNumberExampleName } from '../../domain/learn/lessonTypes';

function section(
  example: SignedNumberExampleName, title: string, objectives: number[], rule: string,
  worked: { title: string; problem: string; steps: string[]; check: string },
  prompt: string, answer: string,
): LessonSection {
  const id = 'signed-numbers-' + example;
  return {
    id, title, objectiveIds: objectives.map(objective => 'signed-obj-' + objective),
    blocks: [
      { id: id + '-rule', type: 'definition', text: rule },
      { id: id + '-demo', type: 'signed-number-example', example },
      { id: id + '-worked', type: 'worked-example', ...worked },
      { id: id + '-check', type: 'checkpoint', prompt, answer },
    ],
  };
}

export const signedNumberChapters: Record<string, LessonSection[]> = {
  'top-signed-numbers': [
    section('sign-add', "Add signed values and subtract opposites", [1],
      "Adding a positive number moves right on the number line. Adding a negative number moves left. Rewrite subtraction as addition of the opposite, then follow the direction of that signed change.",
      {
        title: "Subtract a negative on the number line",
        problem: "Evaluate −6 − (−4).",
        steps: ["Rewrite −6 − (−4) as −6 + 4.",
          "Start at −6 and move 4 units to the right.",
          "The result is −2."],
        check: "Adding back the subtracted value gives −2 + (−4) = −6.",
      },
      "What direction do you move for 2 − 5?", "Move 5 units left from 2. The result is −3."),
    section('sign-product', "Find the sign of products and quotients", [2],
      "For nonzero numbers, matching signs give a positive product or quotient, and opposite signs give a negative one. Multiply or divide the magnitudes. A zero dividend gives zero with a nonzero divisor. Division by zero is undefined.",
      {
        title: "Separate the sign from the magnitude",
        problem: "Evaluate (−3)(−5) and (−18) ÷ 3.",
        steps: ["The first expression has matching signs, so it is positive. Compute 3 × 5 = 15.",
          "The quotient has opposite signs, so it is negative. Compute 18 ÷ 3 = 6 in magnitude.",
          "The results are 15 and −6."],
        check: "Multiplying −6 by 3 returns the dividend −18.",
      },
      "How do 0 ÷ (−3) and (−3) ÷ 0 differ?", "The first quotient is zero because −3 is nonzero. The second quotient is undefined because its divisor is zero."),
    section('reduce', "Reduce fractions and keep their signs", [3, 6],
      "A fraction keeps its value when the numerator and denominator are multiplied or divided by the same nonzero number. In lowest terms the numerator and denominator share no factor greater than 1. Write a negative fraction with one minus sign and a positive denominator.",
      {
        title: "Normalize the sign and cancel a common factor",
        problem: "Simplify 18/(−24).",
        steps: ["Move the minus sign to the numerator to write −18/24.",
          "The greatest common factor of 18 and 24 is 6.",
          "Divide both parts by 6 to get −3/4."],
        check: "Cross products agree: 18 × 4 = (−24) × (−3) = 72.",
      },
      "How can 0/15 be written in lowest terms?", "Write 0/1, which equals 0. The denominator must remain nonzero."),
    section('fraction-sum', "Add and subtract with a common denominator", [1, 3, 4],
      "Use the least common denominator to rewrite fractions as the same-sized pieces. Add or subtract their numerators and keep the common denominator. When subtracting a negative fraction, add its positive opposite.",
      {
        title: "Subtract a negative fraction",
        problem: "Evaluate −3/4 − (−1/6).",
        steps: ["Rewrite the difference as −3/4 + 1/6. The LCD is 12.",
          "Rewrite the fractions as −9/12 and 2/12.",
          "Combine the numerators to get −7/12."],
        check: "Adding the subtracted fraction back gives −7/12 + (−1/6) = −9/12 = −3/4.",
      },
      "Why can you not add the denominators when finding 1/2 + 1/3?", "The pieces need the same size. After rewriting both as sixths, add 3/6 + 2/6 = 5/6."),
    section('fraction-product', "Multiply fractions and divide by reciprocals", [2, 3, 4],
      "For multiplication, multiply the numerators and denominators and reduce the result. To divide, multiply by the reciprocal of the nonzero divisor. Keep the first fraction in its original role and apply the sign rules.",
      {
        title: "Use the reciprocal of the divisor",
        problem: "Evaluate (−3/10) ÷ (9/20).",
        steps: ["Keep −3/10 and invert 9/20 to 20/9.",
          "Multiply to get −60/90.",
          "Reduce both parts by 30 to get −2/3."],
        check: "Multiplying the quotient −2/3 by the divisor 9/20 gives the dividend −3/10.",
      },
      "What happens if the divisor is 0/5?", "The divisor equals zero, which has no reciprocal. The quotient is undefined."),
    section('decimal-sum', "Align place values before adding or subtracting", [1, 5],
      "Line up decimal points so every digit is combined with the same place value. Adding trailing zeros changes only the written precision. For subtraction, first add the opposite of the subtracted value.",
      {
        title: "Combine signed decimals in hundredths",
        problem: "Evaluate −4.8 + 2.35.",
        steps: ["Write −4.8 as −4.80 so both values are expressed in hundredths.",
          "Subtract the magnitudes: 4.80 − 2.35 = 2.45.",
          "The greater magnitude came from the negative operand, so the sum is −2.45."],
        check: "Adding 4.80 to the result gives the other operand 2.35.",
      },
      "Why is 0.9 + 0.07 equal to 0.97?", "Write 0.9 as 0.90. Add 90 hundredths and 7 hundredths to get 97 hundredths."),
    section('decimal-product', "Scale decimal products and quotients", [2, 5],
      "For multiplication, multiply the digits as integers and use the combined number of decimal places. For division by a nonzero decimal, scale both operands by the same power of ten until the divisor is an integer.",
      {
        title: "Scale both operands in decimal division",
        problem: "Evaluate −1.26 ÷ 0.3.",
        steps: ["Multiply both operands by 10 to get −12.6 ÷ 3.",
          "Compute 12.6 ÷ 3 = 4.2 in magnitude.",
          "The signs are opposite, so the quotient is −4.2."],
        check: "Multiplying −4.2 by the original divisor 0.3 gives −1.26.",
      },
      "How many decimal places are used before trimming zeros in 0.24 × 0.5?", "Three places. The product of 24 and 5 is 120, giving 0.120 = 0.12."),
    section('convert', "Convert exact forms and check the result", [3, 6],
      "Write a terminating decimal over the power of ten indicated by its place value, then reduce. To convert a fraction, divide its numerator by its nonzero denominator. Keep the exact form during arithmetic and round at the end when requested.",
      {
        title: "Convert a signed decimal to an exact fraction",
        problem: "Write −2.375 as a fraction in lowest terms.",
        steps: ["The decimal has three places, so write −2375/1000.",
          "Divide both parts by their greatest common factor, 125.",
          "The exact fraction is −19/8."],
        check: "Dividing −19 by 8 returns −2.375.",
      },
      "How does −0.746 round to the nearest hundredth?", "It rounds to −0.75. The thousandths digit is 6, so the magnitude rounds to 0.75 and the sign stays negative."),
  ],
};

