import React, { useState } from 'react';
import { inequalityPlots, type InequalityPlotName } from '../../data/lessons/inequalityPlots';

const ticks = Array.from({ length: 11 }, (_, index) => index - 5);
const position = (x: number) => 180 + 32 * x;
const format = (value: number) => String(Number(value.toFixed(3))).replace('-', '−');

export function InequalityPlot({ plot }: { plot: InequalityPlotName }) {
  const { comparisons, expression, evaluate, boundaries, signChart } = inequalityPlots[plot];
  const [choice, setChoice] = useState(0);
  const [input, setInput] = useState(boundaries[0]);
  const { rule, solution, accepts } = comparisons[choice];
  const value = evaluate(input);
  const included = value !== null && accepts(value);
  const cuts = [-5.35, ...boundaries, 5.35];
  // Between consecutive critical values one test point determines the full interval.
  const regions = cuts.slice(1).map((right, index) => {
    const left = cuts[index];
    const sample = evaluate((left + right) / 2);
    return { left, right, selected: sample !== null && accepts(sample), positive: sample !== null && sample > 0 };
  });

  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-3 sm:p-5">
      <div role="group" aria-label="Choose a comparison" className="flex flex-wrap justify-center gap-2">
        {comparisons.map(({ rule: label }, index) => (
          <button key={label} type="button" aria-pressed={choice === index} onClick={() => setChoice(index)}
            className="min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white">
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="mt-4 text-center text-lg font-bold text-blue-800">{solution}</div>
      <div className="mx-auto max-w-[540px]">
        <svg viewBox="0 0 360 87" role="img" aria-label={rule + ' on the number line, solution ' + solution} className="block w-full">
          <path d="M9 52 H351" stroke="#94a3b8" strokeWidth="1.5" />
          {ticks.map(x => <g key={x}>
            <path d={`M${position(x)} 47 v10`} stroke="#64748b" />
            <text x={position(x)} y="78" fontSize="13" textAnchor="middle" fill="#475569">{format(x)}</text>
          </g>)}
          {regions.map(({ left, right, selected, positive }) => <g key={left}>
            {selected && <line x1={position(left)} x2={position(right)} y1="52" y2="52" stroke="#1d4ed8" strokeWidth="5" />}
            {signChart && <text x={position((left + right) / 2)} y="24" textAnchor="middle" fontSize="19" fontWeight="bold"
              fill={selected ? '#1d4ed8' : '#475569'}>{positive ? '+' : '−'}</text>}
          </g>)}
          {regions[0].selected && <path d="M1 52 L13 45 V59 Z" fill="#1d4ed8" />}
          {regions[regions.length - 1].selected && <path d="M359 52 L347 45 V59 Z" fill="#1d4ed8" />}
          {boundaries.map((x, index) => {
            const result = evaluate(x);
            const closed = result !== null && accepts(result);
            if (!signChart && regions[index].selected === closed && regions[index + 1].selected === closed) return null;
            return <circle key={x} cx={position(x)} cy="52" r="5.5" stroke="#1d4ed8" strokeWidth="2.5" fill={closed ? '#1d4ed8' : 'white'} />;
          })}
          <path transform={`translate(${position(input)} 0)`} d="M0 40 L-6 30 H6 Z" fill="#b45309" />
        </svg>
        {/* Align thumb centers with the first and last ticks, allowing for the 16px thumb. */}
        <div style={{ marginInline: 'calc(5.5556% - 8px)' }}>
          <input type="range" aria-label="Test a value of x" min="-5" max="5" step="0.5" value={input}
            onChange={event => setInput(Number(event.target.value))} className="block h-11 w-full accent-amber-700" />
        </div>
        <output className="block rounded-lg bg-slate-50 p-3 text-center text-sm text-slate-800">
          {value === null ? `Undefined at x = ${format(input)}. The denominator is zero.` : <>
            <span className="mr-2 inline-block font-bold tabular-nums text-amber-800">x = {format(input)}</span>
            {expression} {Number(value.toFixed(3)) === value ? '=' : '≈'} {format(value)}
            <strong className={included ? 'text-emerald-800' : 'text-amber-800'}>{included ? ' · Included' : ' · Excluded'}</strong>
          </>}
        </output>
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-slate-600">
        Move the slider to test a value. Blue marks the solution. Filled points are included and open points are excluded.
        {signChart && ' The signs above the line show the expression’s sign in each interval.'}
      </figcaption>
    </figure>
  );
}
