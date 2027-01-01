import React, { useState } from 'react';
import type { NotationExampleName } from '../../domain/learn/lessonTypes';
import { normalizeNotation } from '../../domain/learn/powerOfTenNotation';
import { displayNumber } from '../../data/lessons/polynomialExamples';

interface ExampleCase {
  label: string;
  steps: string[];
  result: string;
}

const shown = (value: number) => displayNumber(Number(value.toPrecision(12)));
const power = (exponent: number) => `10${String(exponent).replace(/[-0-9]/g,
  character => character === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(character)])}`;
const form = (mantissa: number, exponent: number) => `${shown(mantissa)} × ${power(exponent)}`;
const normalized = (value: number, step: 1 | 3) => {
  const { mantissa, exponent } = normalizeNotation(value, step);
  return form(mantissa, exponent);
};

const examples: Record<NotationExampleName, { instruction: string; cases: ExampleCase[] }> = {
  powers: {
    instruction: 'Change the exponent on 10 and watch the decimal point in 2.5 move.',
    cases: [-4, 0, 3].map(exponent => ({
      label: `2.5 × ${power(exponent)}`,
      steps: [`Multiplier = ${shown(10 ** exponent)}`],
      result: `Decimal value = ${shown(2.5 * 10 ** exponent)}`,
    })),
  },
  scientific: {
    instruction: 'Select a decimal. Compare the sign and decimal position with its scientific form.',
    cases: [-0.000731, 604000, 0].map(value => ({
      label: shown(value),
      steps: [value === 0 ? 'Zero has no first nonzero digit.' : 'Shift the decimal to leave one digit before it and compensate in the exponent.'],
      result: `Scientific form = ${normalized(value, 1)}`,
    })),
  },
  engineering: {
    instruction: 'Compare each scientific exponent with the largest multiple of three at or below it.',
    cases: [0.00048, 48500000, -0.062].map(value => ({
      label: shown(value),
      steps: [`Scientific form = ${normalized(value, 1)}`],
      result: `Engineering form = ${normalized(value, 3)}`,
    })),
  },
  rounding: {
    instruction: 'Select a value near a coefficient limit. Both forms round independently to four coefficient decimal places.',
    cases: [9.99994, 9.99999, 999.99996, -0.00099999996].map(value => ({
      label: displayNumber(value),
      steps: [`Engineering ≈ ${normalized(value, 3)}`],
      result: `Scientific ≈ ${normalized(value, 1)}`,
    })),
  },
  prefixes: {
    instruction: 'Choose a unit conversion and track the source exponent minus the target exponent.',
    cases: [
      { value: 3.6, from: 'kΩ', fromExponent: 3, to: 'Ω', toExponent: 0 },
      { value: 560, from: 'nF', fromExponent: -9, to: 'μF', toExponent: -6 },
      { value: 2.4, from: 'GHz', fromExponent: 9, to: 'MHz', toExponent: 6 },
    ].map(({ value, from, fromExponent, to, toExponent }) => {
      const shift = fromExponent - toExponent;
      return {
        label: `${value} ${from} to ${to}`,
        steps: [`Exponent change = ${shown(fromExponent)} − (${shown(toExponent)}) = ${shown(shift)}.`],
        result: `${value} ${from} = ${shown(value * 10 ** shift)} ${to}`,
      };
    }),
  },
  sums: {
    instruction: 'Select an operation and align both terms to the larger exponent before combining their coefficients.',
    cases: [
      { left: 3.6, leftExponent: -3, right: 4.2, rightExponent: -4, operation: '+' },
      { left: 5.2, leftExponent: -6, right: 2.9, rightExponent: -5, operation: '−' },
      { left: 7.1, leftExponent: 4, right: 7.1, rightExponent: 4, operation: '−' },
    ].map(({ left, leftExponent, right, rightExponent, operation }) => {
      const exponent = Math.max(leftExponent, rightExponent);
      const alignedLeft = left * 10 ** (leftExponent - exponent);
      const alignedRight = right * 10 ** (rightExponent - exponent);
      const coefficient = operation === '+' ? alignedLeft + alignedRight : alignedLeft - alignedRight;
      return {
        label: `(${form(left, leftExponent)}) ${operation} (${form(right, rightExponent)})`,
        steps: [`Aligned expression = (${shown(alignedLeft)} ${operation} ${shown(alignedRight)}) × ${power(exponent)}`],
        result: `Result = ${coefficient === 0 ? '0' : normalized(coefficient * 10 ** exponent, 1)}`,
      };
    }),
  },
  products: {
    instruction: 'Compare how multiplying and dividing affect both parts of a power-of-ten expression.',
    cases: [
      { left: -2.5, leftExponent: -3, right: 6, rightExponent: 7, operation: '×' },
      { left: 8.4, leftExponent: -5, right: 2.1, rightExponent: 2, operation: '÷' },
      { left: 4.5, leftExponent: 3, right: 5, rightExponent: -8, operation: '×' },
    ].map(({ left, leftExponent, right, rightExponent, operation }) => {
      const multiplying = operation === '×';
      const coefficient = multiplying ? left * right : left / right;
      const exponent = multiplying ? leftExponent + rightExponent : leftExponent - rightExponent;
      return {
        label: `(${form(left, leftExponent)}) ${operation} (${form(right, rightExponent)})`,
        steps: [`Coefficient = ${shown(left)} ${operation} ${shown(right)} = ${shown(coefficient)}`,
          `Exponent = ${shown(leftExponent)} ${multiplying ? '+' : '−'} (${shown(rightExponent)}) = ${shown(exponent)}`],
        result: `Result = ${normalized(coefficient * 10 ** exponent, 1)}`,
      };
    }),
  },
  components: {
    instruction: 'Choose a capacitor code and compare the value in picofarads and nanofarads.',
    cases: ['151', '332', '473'].map(code => {
      const coefficient = Number(code.slice(0, 2));
      const exponent = Number(code[2]);
      const picofarads = coefficient * 10 ** exponent;
      return {
        label: code,
        steps: [`${code} gives ${form(coefficient, exponent)} pF.`],
        result: `Capacitance = ${picofarads} pF = ${shown(picofarads / 1000)} nF`,
      };
    }),
  },
};

export function NotationExample({ example }: { example: NotationExampleName }) {
  const [selected, setSelected] = useState(0);
  const { instruction, cases } = examples[example];
  const { steps, result } = cases[selected];
  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-3 sm:p-5">
      <figcaption className="text-sm leading-relaxed text-slate-700">{instruction}</figcaption>
      <div className="my-3 flex flex-wrap gap-2" role="group" aria-label="Choose a case">
        {cases.map(({ label }, index) => (
          <button key={label} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}
            className="min-h-11 max-w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white">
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
