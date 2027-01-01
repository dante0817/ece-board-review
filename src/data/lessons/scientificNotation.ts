import type { LessonSection, NotationExampleName } from '../../domain/learn/lessonTypes';

function section(
  example: NotationExampleName, title: string, objective: number, rule: string,
  worked: { title: string; problem: string; steps: string[]; check: string },
  prompt: string, answer: string,
): LessonSection {
  const id = `scientific-notation-${example}`;
  return {
    id, title, objectiveIds: [`notation-obj-${objective}`],
    blocks: [
      { id: `${id}-rule`, type: 'definition', text: rule },
      { id: `${id}-demo`, type: 'notation-example', example },
      { id: `${id}-worked`, type: 'worked-example', ...worked },
      { id: `${id}-check`, type: 'checkpoint', prompt, answer },
    ],
  };
}

export const scientificNotationChapters: Record<string, LessonSection[]> = {
  'top-scientific-notation': [
    section('powers', 'Read positive, zero, and negative powers of ten', 1,
      'Multiplying by 10ⁿ moves the decimal point n places to the right when n is positive. A negative exponent means division by the corresponding positive power. The factor 10⁰ is 1. Every power of ten is positive, so the sign of the value comes from its coefficient.',
      {
        title: 'Keep the sign and scale separate', problem: 'Evaluate −4.8 × 10⁻⁴ in decimal form.',
        steps: ['Use 10⁻⁴ = 1/10 000.', 'Divide 4.8 by 10 000 to obtain 0.00048.', 'Keep the negative sign: −0.00048.'],
        check: 'Multiplying −0.00048 by 10 000 returns −4.8.',
      },
      'What is the decimal value of 7 × 10⁻³?', 'Divide 7 by 1000 to get 0.007.'),
    section('scientific', 'Normalize a number in scientific notation', 2,
      'For a nonzero number, write a × 10ⁿ with integer n and 1 ≤ |a| < 10. Moving the coefficient decimal one place left requires increasing the exponent by one to preserve the value. Moving it right requires decreasing the exponent. Write zero as 0, or use 0 × 10⁰ when a display needs both fields.',
      {
        title: 'Normalize a small decimal', problem: 'Write 0.000856 in normalized scientific notation.',
        steps: ['Move the decimal four places right to get 8.56.', 'Compensate by using 10⁻⁴.', 'The result is 8.56 × 10⁻⁴.'],
        check: 'The coefficient lies between 1 and 10, and dividing it by 10 000 restores the original decimal.',
      },
      'Normalize −74.2 × 10⁵.', 'Move the decimal one place left and raise the exponent by one: −7.42 × 10⁶.'),
    section('engineering', 'Choose an engineering exponent that is a multiple of three', 3,
      'Normalized engineering form for a nonzero number uses 1 ≤ |a| < 1000 and an exponent divisible by three. Start with scientific exponent n. Choose the greatest multiple of three at or below n, then shift the coefficient to balance the exponent. For negative n, this often means moving to a more negative exponent.',
      {
        title: 'Choose the lower multiple of three', problem: 'Convert 6.4 × 10⁻⁵ to normalized engineering notation.',
        steps: ['The greatest multiple of three at or below −5 is −6.', 'Lowering the exponent by one requires multiplying the coefficient by 10.', 'Write 64 × 10⁻⁶.'],
        check: 'Both forms equal 0.000064. The engineering exponent is a multiple of three and 64 lies in the required range.',
      },
      'Write 4.8 × 10⁸ in normalized engineering notation.', 'Use exponent 6 and multiply the coefficient by 100: 480 × 10⁶.'),
    section('rounding', 'Renormalize after rounding across a power of ten', 3,
      'Round the coefficient at the requested precision, then check its allowed range again. If the rounded scientific coefficient reaches magnitude 10, divide it by 10 and add one to the exponent. If the engineering coefficient reaches magnitude 1000, divide it by 1000 and add three to the exponent. Keep its sign and use an approximate equality if rounding changed the value.',
      {
        title: 'Carry into the next engineering group', problem: 'Round −999.998 × 10⁻⁶ to two coefficient decimal places in normalized engineering form.',
        steps: ['Round the coefficient to −1000.00.', 'Divide its magnitude by 1000 while keeping the negative sign.', 'Raise the exponent from −6 to −3. The rounded form is −1.00 × 10⁻³.'],
        check: 'The carry preserves the rounded value because −1000.00 × 10⁻⁶ equals −1.00 × 10⁻³.',
      },
      'Round 9.996 × 10² to two coefficient decimals in normalized scientific form.', '9.996 rounds to 10.00, so the normalized result is 1.00 × 10³.'),
    section('prefixes', 'Convert quantities between SI prefixes', 4,
      'A prefix contributes a power of ten. Common ECE examples are k = 10³, M = 10⁶, G = 10⁹, m = 10⁻³, μ = 10⁻⁶, n = 10⁻⁹, and p = 10⁻¹². To convert a numerical reading between prefixes of the same unit, multiply by 10 raised to the source exponent minus the target exponent. The prefix symbols m and M differ in both case and scale.',
      {
        title: 'Move from microamps to milliamps', problem: 'Express 3750 μA in mA.',
        steps: ['Micro has exponent −6 and milli has exponent −3.', 'Subtract the target exponent from the source exponent: −6 − (−3) = −3.', 'Multiply 3750 by 10⁻³ to obtain 3.75 mA.'],
        check: 'Multiplying 3.75 mA by 1000 μA/mA restores 3750 μA.',
      },
      'Convert 0.062 μF to nF.', 'Multiply by 10^(−6 − (−9)) = 1000, giving 62 nF.'),
    section('sums', 'Align exponents before adding or subtracting', 5,
      'Add or subtract quantities of the same kind only after writing them in the same unit and with the same power of ten. Changing a term’s displayed exponent requires compensating in its coefficient. Add or subtract the adjusted coefficients, retain the common exponent, and normalize the result.',
      {
        title: 'Use one exponent for a difference', problem: 'Find 7.1 × 10⁻³ A − 8.4 × 10⁻⁴ A.',
        steps: ['Rewrite the second term as 0.84 × 10⁻³ A.', 'Subtract the coefficients: 7.1 − 0.84 = 6.26.', 'The result is 6.26 × 10⁻³ A, or 6.26 mA.'],
        check: 'In milliamps, this is 7.1 − 0.84, which keeps the result positive.',
      },
      'Add 3.2 × 10⁴ and 9 × 10³.', 'Write the second term as 0.9 × 10⁴. The sum is 4.1 × 10⁴.'),
    section('products', 'Multiply and divide coefficients and powers', 5,
      'For products, multiply the coefficients and add the exponents. For quotients, divide the coefficients and subtract the denominator exponent from the numerator exponent. The denominator must be nonzero. Normalize the coefficient afterward and carry the units through the operation.',
      {
        title: 'Subtract a negative denominator exponent', problem: 'Simplify (3.6 × 10⁻⁸)/(1.2 × 10⁻¹¹).',
        steps: ['Divide the coefficients: 3.6/1.2 = 3.', 'Subtract the exponents: −8 − (−11) = 3.', 'The result is 3 × 10³.'],
        check: '3 × 10³ times the original denominator gives 3.6 × 10⁻⁸.',
      },
      'Multiply 4 × 10⁻⁵ by 3 × 10² and normalize scientifically.', 'The product is 12 × 10⁻³, which normalizes to 1.2 × 10⁻².'),
    section('components', 'Read capacitor codes and use engineering units in circuits', 6,
      'For the three-digit capacitor marking convention used here, the first two digits are the coefficient and the third digit (0 through 6 in these exercises) is a base-ten multiplier in picofarads. Convert the decoded value before using it in a circuit formula. For an RC time constant, multiply resistance in ohms by capacitance in farads to get seconds.',
      {
        title: 'Decode a marking and find an RC time constant', problem: 'A capacitor marked 683 is paired with a 5.6 kΩ resistor. Find the capacitance and RC time constant.',
        steps: ['683 means 68 × 10³ pF, or 68 nF.', 'Use 5.6 × 10³ Ω and 68 × 10⁻⁹ F.', 'The product is 380.8 × 10⁻⁶ s, or 380.8 μs.'],
        check: 'kΩ × nF gives 10³ × 10⁻⁹ s = 10⁻⁶ s, so the product of the displayed numbers is in microseconds.',
      },
      'Convert the capacitor marking 472 to nF.', 'The code is 47 × 10² pF = 4700 pF, or 4.7 nF.'),
  ],
};
