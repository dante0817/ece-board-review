import React, { useState } from 'react';
import { displayNumber } from '../../data/lessons/polynomialExamples';
import { CartesianFunctionGraph } from './CartesianFunctionGraph';

const inputs = [-9, -5, -3, -2, 0, 1, 3, 7];
const xTicks = [-10, -5, 0, 4, 8];
const yTicks = [-10, -5, 0, 5, 10];
// Plot each branch up to a point beyond the vertical bounds without sampling the pole.
const curveSegments = [[-10, -1.04], [-0.96, 8]] as const;
const remainder = (x: number) => 8 / (x + 1);

const examples = [
  { name: 'Horizontal asymptote', rule: 'h(x) = 1 + 8/(x + 1)', asymptote: 'y = 1', at: () => 1 },
  { name: 'Slant asymptote', rule: 's(x) = x + 1 + 8/(x + 1)', asymptote: 'y = x + 1', at: (x: number) => x + 1 },
];

export function RationalAsymptoteExample() {
  const [input, setInput] = useState(1);
  const offset = remainder(input);
  const gap = Math.abs(offset);
  const side = offset < 0 ? 'below' : 'above';

  return (
    <figure aria-label="Compare horizontal and slant asymptotes" className="space-y-4 rounded-xl border border-slate-200 bg-white p-3 sm:p-5">
      <figcaption>
        <span className="block font-semibold text-slate-900">Compare horizontal and slant asymptotes</span>
        <span className="mt-1 block text-sm text-slate-600">
          Move farther left or right and watch the purple gap to each dashed line shrink. Both functions exclude x = −1.
        </span>
      </figcaption>
      <div role="group" aria-label="Choose a shared input" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-slate-700">x =</span>
        {inputs.map(value => (
          <button key={value} type="button" aria-pressed={input === value} onClick={() => setInput(value)}
            className="min-h-11 min-w-11 rounded-lg border border-slate-200 px-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white">
            {displayNumber(value)}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {examples.map(({ name, rule, asymptote, at }) => {
          const asymptoteValue = at(input);
          const value = asymptoteValue + offset;
          return (
            <section key={name} aria-label={name} className="min-w-0 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <h3 className="text-sm font-bold text-slate-900">{name}</h3>
              <p className="break-words text-sm text-slate-700">{rule}</p>
              <p className="text-sm font-semibold text-teal-800">Dashed line {asymptote}</p>
              <CartesianFunctionGraph evaluate={x => at(x) + remainder(x)} comparison={at} label={`${name} at ${asymptote}. ${rule}.`}
                xTicks={xTicks} yTicks={yTicks} points={[]} curveSegments={curveSegments} highlight={[input, value]} showComparisonGap />
              <output aria-label={`${name} comparison`} aria-atomic="true" className="block space-y-1 text-sm text-slate-700">
                <span className="block">At x = {displayNumber(input)}, the function is {displayNumber(value)} and the line is {displayNumber(asymptoteValue)}.</span>
                <strong className="block text-violet-900">
                  Vertical gap {displayNumber(gap)} {gap === 1 ? 'unit' : 'units'}. The graph is {side} the line.
                </strong>
              </output>
            </section>
          );
        })}
      </div>
      <p className="text-sm text-slate-600">Both gaps equal |8/(x + 1)|. The horizontal line stays at y = 1 while the slant line changes height with x.</p>
    </figure>
  );
}
