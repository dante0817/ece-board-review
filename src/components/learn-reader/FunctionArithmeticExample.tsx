import React, { useState } from 'react';
import { displayNumber } from '../../data/lessons/polynomialExamples';

// The in-domain samples give integer operands so evaluations can stay exact.
const inputs = [-2, -1, 0, 3, 8, 15];
const sharedDomain = '[−1, 8]';
const operations = [
  { label: 'Add', symbol: '+', apply: (f: number, g: number) => displayNumber(f + g) },
  { label: 'Subtract', symbol: '−', apply: (f: number, g: number) => displayNumber(f - g) },
  { label: 'Multiply', symbol: '×', apply: (f: number, g: number) => displayNumber(f * g) },
  {
    label: 'Divide', symbol: '/',
    apply: (f: number, g: number) => f === 0 ? '0' : `${displayNumber(g < 0 ? -f : f)}/${Math.abs(g)}`,
  },
];
const choiceStyle = 'min-h-11 min-w-11 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white';

export function FunctionArithmeticExample() {
  const [input, setInput] = useState(0);
  const [operation, setOperation] = useState(operations[0]);
  const divides = operation.symbol === '/';
  const operator = divides ? '÷' : operation.symbol;
  const x = displayNumber(input);
  const f = input >= -1 ? Math.sqrt(input + 1) : null;
  const g = input <= 8 ? input - 3 : null;
  const fText = f === null ? 'undefined' : displayNumber(f);
  const gText = g === null ? 'undefined' : displayNumber(g);
  const rule = `(f ${operation.symbol} g)`;
  const defined = f !== null && g !== null && !(divides && g === 0);
  let result: string;
  if (f === null) {
    result = 'Undefined. This input is below the domain of f.';
  } else if (g === null) {
    result = 'Undefined. This input is above the domain of g.';
  } else if (divides && g === 0) {
    result = `Undefined. g(${x}) is zero, so this would require ${fText} ÷ 0.`;
  } else {
    const rightOperand = g < 0 ? `(${gText})` : gText;
    result = `${rule}(${x}) = ${fText} ${operator} ${rightOperand} = ${operation.apply(f, g)}`;
  }

  return (
    <figure aria-label="Combine two functions" className="space-y-4 rounded-xl border border-slate-200 bg-white p-3 sm:p-5">
      <figcaption>
        <span className="block font-semibold text-slate-900">Combine two functions</span>
        <span className="mt-1 block text-sm text-slate-600">Choose an operation and use the same input in both functions.</span>
      </figcaption>
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div className="rounded-lg bg-slate-50 p-3">
          <dt className="font-semibold text-slate-900">f(x) = √(x + 1)</dt>
          <dd className="mt-1 text-slate-700">Domain of f <strong>[−1, ∞)</strong></dd>
        </div>
        <div className="rounded-lg bg-slate-50 p-3">
          <dt className="font-semibold text-slate-900">g(x) = x − 3 for x ≤ 8</dt>
          <dd className="mt-1 text-slate-700">Domain of g <strong>(−∞, 8]</strong></dd>
        </div>
      </dl>
      <div role="group" aria-label="Choose an operation" className="flex flex-wrap gap-2">
        {operations.map(choice => (
          <button key={choice.label} type="button" aria-pressed={operation === choice} onClick={() => setOperation(choice)}
            className={choiceStyle}>
            {choice.label}
          </button>
        ))}
      </div>
      <div className="space-y-1 text-sm text-slate-700">
        <p className="font-semibold text-slate-900">{rule}(x) = f(x) {operation.symbol} g(x)</p>
        <p>Shared domain <strong>{sharedDomain}</strong></p>
        <p>Operation domain <strong>{divides ? '[−1, 3) ∪ (3, 8]' : sharedDomain}</strong></p>
        {divides && <p>Division also excludes x = 3, where g(x) = 0.</p>}
      </div>
      <div role="group" aria-label="Choose an input" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-slate-700">x =</span>
        {inputs.map(value => (
          <button key={value} type="button" aria-pressed={input === value} onClick={() => setInput(value)}
            className={choiceStyle}>
            {displayNumber(value)}
          </button>
        ))}
      </div>
      <output aria-label="Function arithmetic result" aria-atomic="true"
        className={`block space-y-1 rounded-lg border p-3 text-sm leading-relaxed ${defined
          ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
          : 'border-amber-200 bg-amber-50 text-amber-950'}`}>
        <span className="flex flex-wrap gap-x-4 gap-y-1">
          <span>f({x}) = {fText}</span>
          <span>g({x}) = {gText}</span>
        </span>
        <strong className="block">{result}</strong>
      </output>
    </figure>
  );
}
