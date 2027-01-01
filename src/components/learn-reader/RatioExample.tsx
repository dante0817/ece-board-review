import React, { useState } from 'react';
import type { RatioExampleName } from '../../domain/learn/lessonTypes';
import { displayNumber, reduceRational } from '../../data/lessons/polynomialExamples';

interface ExampleCase {
  label: string;
  steps: string[];
  result: string;
}

const shown = (value: number) => displayNumber(Number(value.toFixed(4)));

const examples: Record<RatioExampleName, { instruction: string; cases: ExampleCase[] }> = {
  units: {
    instruction: 'Choose two currents. Compare them after converting both to milliamps.',
    cases: [[240, 0.6], [75, 0.3], [900, 0.45]].map(([first, second]) => {
      const milliamps = Math.round(second * 1000);
      const [left, right] = reduceRational(first, milliamps);
      return {
        label: `${first} mA to ${second} A`,
        steps: [`${second} A × 1000 mA/A = ${milliamps} mA`,
          `Divide both terms of ${first} : ${milliamps} by ${first / left}.`],
        result: `Reduced ratio = ${left} : ${right}`,
      };
    }),
  },
  shares: {
    instruction: 'Choose an allocation. Compare part A with part B and with the combined total.',
    cases: [[1, 4, 60], [3, 5, 64], [4, 1, 45]].map(([first, second, total]) => {
      const weights = first + second;
      const part = total * first / weights;
      return {
        label: `${first} : ${second} of ${total}`,
        steps: [`Part A to part B is ${first} : ${second}.`,
          `Part A is ${first}/${weights} of the total, or ${shown(100 * first / weights)}%.`],
        result: `Part A = ${part}, part B = ${total - part}`,
      };
    }),
  },
  proportion: {
    instruction: 'Choose the known numerator on the right of the proportion 3/5 = c/x.',
    cases: [6, 9, 15].map(numerator => {
      const solution = 5 * numerator / 3;
      return {
        label: `c = ${numerator}`,
        steps: [`For 3/5 = ${numerator}/x, require x ≠ 0.`,
          `Cross-multiply: 3x = 5 × ${numerator} = ${5 * numerator}.`,
          `Check: ${numerator}/${solution} = 3/5.`],
        result: `x = ${solution}`,
      };
    }),
  },
  variation: {
    instruction: 'Both models start at x = 4 and y = 6. Change x and compare the two outputs.',
    cases: [2, 4, 8].map(input => ({
      label: `x = ${input}`,
      steps: ['Direct model: y/x stays at 6/4 = 1.5.', 'Inverse model: xy stays at 4 × 6 = 24.'],
      result: `Direct y = ${1.5 * input}, inverse y = ${24 / input}`,
    })),
  },
  'percent-base': {
    instruction: 'Choose a missing quantity and see how the same percent equation solves for it.',
    cases: [
      { label: 'Find the part', steps: ['18% of 250 gives part = 0.18 × 250.'], result: 'Part = 45' },
      { label: 'Find the percent', steps: ['45 out of 250 gives rate = 45 ÷ 250 = 0.18.'], result: 'Percent = 18%' },
      { label: 'Find the base', steps: ['45 is 18% of the base, so base = 45 ÷ 0.18.'], result: 'Base = 250' },
    ],
  },
  'percent-change': {
    instruction: 'Start at 200 units. Choose two changes and compare the second change’s base with the original base.',
    cases: [[20, -20], [-20, 20], [25, 8]].map(([first, second]) => {
      const intermediate = 200 * (1 + first / 100);
      const final = intermediate * (1 + second / 100);
      return {
        label: `${first > 0 ? '+' : ''}${shown(first)}%, then ${second > 0 ? '+' : ''}${shown(second)}%`,
        steps: [`First base: 200 × ${shown(1 + first / 100)} = ${shown(intermediate)}.`,
          `Second base: ${shown(intermediate)} × ${shown(1 + second / 100)} = ${shown(final)}.`],
        result: `Final amount = ${shown(final)}, net change = ${shown((final - 200) / 2)}%`,
      };
    }),
  },
  recovery: {
    instruction: 'Start at 100 units. Choose a loss and compare the lost amount with what remains.',
    cases: [20, 50, 75, 100].map(loss => {
      const remaining = 100 - loss;
      return {
        label: `${loss}% loss`,
        steps: [`${remaining} units remain. To recover, add ${loss} units.`],
        result: remaining ? `Required increase = ${loss}/${remaining} = ${shown(100 * loss / remaining)}%`
          : 'A percentage increase from zero cannot restore the original amount.',
      };
    }),
  },
  divider: {
    instruction: 'Use 2 kΩ and 4 kΩ resistors. Compare which resistance determines the measured share in each circuit.',
    cases: [
      { label: 'Series voltage', steps: ['Apply 18 V across both resistors.', 'The 2 kΩ resistor takes 2/(2 + 4) of the voltage.'],
        result: 'Voltage across 2 kΩ = 6 V' },
      { label: 'Parallel current', steps: ['Feed 18 mA into the two parallel branches.', 'The 2 kΩ branch takes 4/(2 + 4) of the current because it has the higher conductance.'],
        result: 'Current through 2 kΩ = 12 mA' },
      { label: 'Loaded divider', steps: ['Add a 2 kΩ load in parallel with the 2 kΩ output resistor of the series divider.',
        'The parallel pair is equivalent to 1 kΩ, so the new output fraction is 1/(1 + 4).'],
        result: 'Loaded output voltage = 3.6 V' },
    ],
  },
};

export function RatioExample({ example }: { example: RatioExampleName }) {
  const [selected, setSelected] = useState(0);
  const { instruction, cases } = examples[example];
  const { steps, result } = cases[selected];

  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-3 sm:p-5">
      <figcaption className="text-sm leading-relaxed text-slate-700">{instruction}</figcaption>
      <div className="my-3 flex flex-wrap gap-2" role="group" aria-label="Choose a case">
        {cases.map(({ label }, index) => (
          <button key={label} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}
            className="min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white">
            {label}
          </button>
        ))}
      </div>
      <output className="block space-y-1 rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">
        {steps.map(step => <span key={step} className="block">{step}</span>)}
        <strong className="block text-slate-900">{result}</strong>
      </output>
    </figure>
  );
}
