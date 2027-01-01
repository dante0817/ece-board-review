import React, { useState } from 'react';
import { displayNumber } from '../../data/lessons/polynomialExamples';

const inputs = [-1, 0, 1, 4, 8, 9];

function rootText(value: number, subtract = 0) {
  const root = Math.sqrt(value);
  if (Number.isInteger(root)) return displayNumber(root - subtract);
  return subtract ? `√${value} − ${subtract}` : `√${value}`;
}

export function CompositionExample() {
  const [input, setInput] = useState(1);
  const x = displayNumber(input);
  const shifted = input - 4;
  const shiftedText = displayNumber(shifted);
  const root = input >= 0 ? rootText(input) : null;

  const orders = [
    {
      name: 'f(g(x))', rule: '√(x − 4)', sequence: 'Apply g, then f', domain: '[4, ∞)',
      restriction: 'g accepts every real input. Its output x − 4 must be at least zero for f.',
      first: `First, g(${x}) = ${shiftedText}.`,
      last: shifted >= 0 ? `Then f(${shiftedText}) = ${rootText(shifted)}.`
        : `Undefined at the outer function f. Its input ${shiftedText} is negative.`,
      defined: shifted >= 0,
    },
    {
      name: 'g(f(x))', rule: '√x − 4', sequence: 'Apply f, then g', domain: '[0, ∞)',
      restriction: 'f needs x ≥ 0. g accepts every output of f, so there is no further restriction.',
      first: root === null ? `First, f(${x}) has a negative radicand.` : `First, f(${x}) = ${root}.`,
      last: root === null ? 'Undefined at the inner function f. There is no output to pass to g.'
        : `Then g(${root}) = ${rootText(input, 4)}.`,
      defined: root !== null,
    },
  ];

  return (
    <figure aria-label="Compare composition orders" className="rounded-xl border border-slate-200 bg-white p-3 sm:p-5">
      <figcaption className="font-semibold text-slate-900">Compare composition orders</figcaption>
      <p className="mt-1 text-sm text-slate-600">Choose one input for both orders and check where each evaluation can proceed.</p>
      <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-blue-900">
        <span>f(x) = √x</span>
        <span>g(x) = x − 4</span>
      </p>
      <div role="group" aria-label="Choose a shared input" className="my-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-slate-600">x =</span>
        {inputs.map(value => (
          <button key={value} type="button" aria-pressed={value === input} onClick={() => setInput(value)}
            className="min-h-11 min-w-11 rounded-lg border border-slate-200 px-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white">
            {displayNumber(value)}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {orders.map(({ name, rule, sequence, domain, restriction, first, last, defined }) => (
          <section key={name} aria-label={name} className="min-w-0 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <h3 className="text-sm font-bold text-slate-900">{name} = {rule}</h3>
            <p className="text-sm font-semibold text-slate-700">{sequence}</p>
            <p className="text-sm text-slate-700"><strong>Domain</strong> {domain}</p>
            <p className="text-sm leading-relaxed text-slate-600">{restriction}</p>
            <output aria-label={`Evaluation of ${name}`}
              className={`block space-y-1 rounded-lg border p-3 text-sm leading-relaxed ${defined
                ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                : 'border-amber-200 bg-amber-50 text-amber-950'}`}>
              <span className="block">{first}</span>
              <strong className="block">{last}</strong>
            </output>
          </section>
        ))}
      </div>
    </figure>
  );
}
