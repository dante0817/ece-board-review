import React, { useState } from 'react';
import type { ModelingExampleName } from '../../domain/learn/lessonTypes';
import { modelingExamples } from '../../data/lessons/modelingExamples';

const steps = [
  { label: 'Define', field: 'define' },
  { label: 'Model', field: 'model' },
  { label: 'Solve', field: 'solve' },
  { label: 'Check', field: 'check' },
] as const;
const buttonStyle = 'min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white';

export function ModelingExample({ example }: { example: ModelingExampleName }) {
  const [selected, setSelected] = useState(0);
  const [stage, setStage] = useState(0);
  const cases = modelingExamples[example];
  const scenario = cases[selected];
  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-3 sm:p-5">
      <figcaption className="mb-3 text-sm leading-relaxed text-slate-700">
        Choose a scenario. Define the unknown, build the equation, solve it, and check the result against the original conditions.
      </figcaption>
      <div role="group" aria-label="Choose a scenario" className="flex flex-wrap justify-center gap-2">
        {cases.map(({ label }, index) => (
          <button key={label} type="button" className={buttonStyle} aria-pressed={index === selected}
            onClick={() => { setSelected(index); setStage(0); }}>
            {label}
          </button>
        ))}
      </div>
      <dl className="my-3 divide-y divide-slate-200 rounded-lg bg-slate-50 px-3 text-sm text-slate-800">
        {scenario.givens.map(([term, value]) => (
          <div key={term} className="grid grid-cols-2 items-baseline gap-2 py-2">
            <dt className="font-semibold">{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div role="group" aria-label="Modeling step" className="flex flex-wrap justify-center gap-2">
        {steps.map(({ label }, index) => (
          <button key={label} type="button" className={buttonStyle} aria-pressed={stage === index} onClick={() => setStage(index)}>
            {label}
          </button>
        ))}
      </div>
      <output className="mt-3 block rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-800">
        {scenario[steps[stage].field]}
      </output>
    </figure>
  );
}
