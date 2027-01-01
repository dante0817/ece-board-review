import React, { useState } from 'react';
import type { SequenceExampleName } from '../../domain/learn/lessonTypes';
import { sequenceExamples, seriesTable } from '../../data/lessons/sequenceExamples';

export function SequenceExample({ example }: { example: SequenceExampleName }) {
  const [choice, setChoice] = useState(0);
  const [count, setCount] = useState(4);
  const { caption, cases } = sequenceExamples[example];
  const scenario = cases[choice];
  const table = 'rows' in scenario ? scenario : seriesTable(scenario, count);

  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-3 sm:p-5">
      <figcaption className="mb-3 text-sm leading-relaxed text-slate-700">{caption}</figcaption>
      <div className="flex flex-wrap justify-center gap-2">
        {cases.map(({ label }, index) => (
          <button key={label} type="button" aria-pressed={index === choice} onClick={() => setChoice(index)}
            className="min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white">
            {label}
          </button>
        ))}
      </div>
      {'kind' in scenario && (
        <label className="mx-auto mt-3 block max-w-xs text-center text-sm font-semibold text-slate-700">
          {scenario.view === 'stages' ? 'Last stage: ' + (count - 1) : 'Number of terms: ' + count}
          <input className="block h-11 w-full accent-blue-700" type="range" min="1" max="8" step="1" value={count}
            aria-label={scenario.view === 'stages' ? 'Last stage' : 'Number of terms'}
            aria-valuetext={String(scenario.view === 'stages' ? count - 1 : count)}
            onChange={event => setCount(Number(event.target.value))} />
        </label>
      )}
      <table className="mx-auto my-3 w-full max-w-md table-fixed border-collapse text-center text-sm tabular-nums" aria-label="Calculated values"
        style={{ display: 'table' }}>
        <thead className="bg-slate-50 text-slate-800">
          <tr>{table.headers.map(heading => <th key={heading} scope="col" className="px-1 py-2 font-semibold">{heading}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {table.rows.map(([position, ...values], index) => (
            <tr key={position} className={index === table.rows.length - 1 ? 'bg-blue-50 font-semibold text-blue-900' : 'text-slate-700'}>
              <th scope="row" className="px-1 py-1 text-sm font-normal">{position}</th>
              {values.map((value, i) => <td key={i} className="px-1 py-1">{value}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <output className="block rounded-lg bg-slate-50 px-2 py-3 text-center text-sm font-semibold text-slate-800">
        {table.summary}
      </output>
    </figure>
  );
}
