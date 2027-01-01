import type { LessonSection, RatioExampleName } from '../../domain/learn/lessonTypes';

function section(
  example: RatioExampleName, title: string, objective: number, rule: string,
  worked: { title: string; problem: string; steps: string[]; check: string },
  prompt: string, answer: string,
): LessonSection {
  const id = `ratios-proportions-${example}`;
  return {
    id, title, objectiveIds: [`ratio-obj-${objective}`],
    blocks: [
      { id: `${id}-rule`, type: 'definition', text: rule },
      { id: `${id}-demo`, type: 'ratio-example', example },
      { id: `${id}-worked`, type: 'worked-example', ...worked },
      { id: `${id}-check`, type: 'checkpoint', prompt, answer },
    ],
  };
}

export const ratioProportionChapters: Record<string, LessonSection[]> = {
  'top-ratios-proportions': [
    section('units', 'Compare quantities in common units', 1,
      'A ratio compares quantities in a specified order. When both measure the same kind of quantity, convert to common units before simplifying. For integer terms, divide both by their greatest common divisor. A rate such as milliamps per channel keeps its units.',
      {
        title: 'Normalize two currents', problem: 'Express 180 mA to 0.72 A as a simplest whole-number ratio.',
        steps: ['Convert 0.72 A to 720 mA.', 'Write the ratio 180 : 720 in the order given.', 'Divide both terms by 180 to obtain 1 : 4.'],
        check: 'The second current is four times the first, so the first term must be the smaller one.',
      },
      'What is the ratio of 90 cm to 1.5 m?', 'Convert to 90 cm : 150 cm and divide both terms by 30. The reduced ratio is 3 : 5.'),
    section('shares', 'Separate part-to-part ratios from shares of a whole', 1,
      'When two parts are in the ratio a : b, their shares of the total are a/(a+b) and b/(a+b). For several parts, add every weight once. The quotient a/b instead compares the first part directly with the second.',
      {
        title: 'Allocate from a total', problem: 'Allocate 126 components in the ratio 2 : 3 : 4.',
        steps: ['The total weight is 2 + 3 + 4 = 9.', 'Each unit of weight represents 126 ÷ 9 = 14 components.', 'Multiply by the three weights to get 28, 42, and 56.'],
        check: 'The three shares add to 126 and reduce to 2 : 3 : 4.',
      },
      'If red to blue is 3 : 7, what percent of all items are red?', 'The red share is 3/(3+7) = 0.30, or 30%.'),
    section('proportion', 'Solve and check a proportion', 2,
      'A proportion equates two ratios. For a/b = c/d with b and d nonzero, multiply by bd to get ad = bc. Keep corresponding quantities in the same order. If the unknown is in a denominator, record its excluded values before solving and check the original equation afterward.',
      {
        title: 'Account for a variable denominator', problem: 'Solve 6/(x − 1) = 9/12.',
        steps: ['Exclude x = 1.', 'Cross-multiply to get 72 = 9(x − 1).', 'Divide by 9 and add 1 to obtain x = 9.'],
        check: 'Substitution gives 6/8 = 9/12 = 3/4, with both denominators nonzero.',
      },
      'Can (x + 2)/x = 1 have a solution?', 'The domain excludes x = 0. Cross-multiplication gives x + 2 = x, a contradiction, so there is no solution.'),
    section('variation', 'Distinguish direct and inverse variation', 3,
      'In direct variation y = kx, the quotient y/x is constant for x ≠ 0. In inverse variation y = k/x with x ≠ 0, the product xy is constant. Doubling x doubles y in the direct model and halves y in the inverse model. A straight line with a nonzero intercept is not direct variation.',
      {
        title: 'Use an invariant to rescale a model', problem: 'A fixed load needs 8 minutes at a processing rate of 15 parts per minute. How long at 24 parts per minute?',
        steps: ['The total load is fixed, so rate × time is constant.', 'Find the load: 15 × 8 = 120 parts.', 'Divide by the new rate: 120 ÷ 24 = 5 minutes.'],
        check: '24 × 5 and 15 × 8 both give 120 parts.',
      },
      'The output varies directly with input and is 27 at input 6. What is it at input 10?', 'The constant is 27/6 = 4.5. The output at input 10 is 45.'),
    section('percent-base', 'Find a part, a percent, or its base', 4,
      'Convert p% to the decimal rate p/100. In part = rate × base, multiply to find the part and divide to find either missing factor. The base is the quantity specified as 100%. The ratio part/base requires a nonzero base.',
      {
        title: 'Recover the base from a known part', problem: 'A test retakes 42 samples, which is 12% of all samples. How many samples were tested?',
        steps: ['Use 0.12 as the rate.', 'Solve 42 = 0.12 × base.', 'Divide 42 by 0.12 to get 350 samples.'],
        check: 'Taking 12% of 350 returns 42.',
      },
      'What percent of 160 is 28?', 'Compute 28/160 = 0.175, or 17.5%.'),
    section('percent-change', 'Use the original base and multiply successive changes', 5,
      'For a positive original value, percent change is (new value − original value) divided by the original value, expressed as a percent. An increase by r multiplies by 1+r, and a decrease by r multiplies by 1−r. Compose changes by multiplying factors because each change uses the current base. A change from 30% to 36% is 6 percentage points and a 20% relative increase.',
      {
        title: 'Track two different bases', problem: 'A stock of 500 units grows by 12%, then shrinks by 5%. What is the net change?',
        steps: ['The first change gives 500 × 1.12 = 560.', 'The second gives 560 × 0.95 = 532.', 'The net change is (532 − 500)/500 = 0.064, or a 6.4% increase.'],
        check: 'The combined multiplier is 1.12 × 0.95 = 1.064.',
      },
      'What is the net change after a 10% increase and a 10% decrease?', 'The multiplier is 1.10 × 0.90 = 0.99, a net decrease of 1%.'),
    section('recovery', 'Find the percent needed to recover a loss', 5,
      'For an initial positive amount, a loss at decimal rate r with 0 ≤ r < 1 leaves the fraction 1−r. To return to the original amount, divide the loss by the remaining base. The required increase is r/(1−r). After a 100% loss, a percent increase from zero cannot restore a positive amount.',
      {
        title: 'Recover from a 37.5% loss', problem: 'An amount of 240 falls by 37.5%. What increase restores it?',
        steps: ['The remaining amount is 240 × 0.625 = 150.', 'The gap is 240 − 150 = 90.', 'Relative to the new base, 90/150 = 0.60, so the increase must be 60%.'],
        check: '150 × 1.60 = 240.',
      },
      'What percentage gain reverses a 60% loss?', 'The remaining base is 40% of the original. The required gain is 60/40 = 1.5, or 150%.'),
    section('divider', 'Apply ratios to voltage and current dividers', 6,
      'For two series resistors with an unloaded output, the voltage across a resistor is the input voltage times its share of the total resistance. In two parallel branches, both branch voltages are equal, so current is proportional to conductance (1/R). The current fraction in branch 1 is R₂/(R₁+R₂). If a load is connected across the output of a voltage divider, first combine it in parallel with the resistor it spans.',
      {
        title: 'Find an unloaded divider output', problem: 'A 20 V source feeds a 6 kΩ upper resistor and a 4 kΩ lower resistor in series. Find the voltage across the lower resistor.',
        steps: ['Use the lower resistance as the numerator because that is where the voltage is measured.', 'The lower resistor is 4/(6 + 4) = 0.4 of the total.', 'Multiply 20 V by 0.4 to get 8 V.'],
        check: 'The series current is 2 mA. Across 4 kΩ, Ohm’s law also gives 8 V.',
      },
      'A total current of 15 mA feeds 2 kΩ and 3 kΩ in parallel. What current flows in the 2 kΩ branch?', 'Multiply 15 mA by 3/(2+3) to get 9 mA. The smaller resistance carries the larger current.'),
  ],
};
