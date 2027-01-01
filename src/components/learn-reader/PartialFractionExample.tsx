import React, { useState } from 'react';
import type { PartialFractionExampleName } from '../../domain/learn/lessonTypes';
import { describeScenario, partialFractionExamples } from '../../data/lessons/partialFractionExamples';
import { MathFormula } from '../MathFormula';

const stages = ['Set up', 'Clear denominators', 'Solve coefficients', 'Recombine'];
const buttonStyle = 'min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white';
const fraction = (top: string, bottom: string) => '\\dfrac{' + top + '}{' + bottom + '}';

function sum(terms: string[], prefix: string[] = []): string[] {
  return [...prefix, ...terms.map((term, index) => index || prefix.length ? '+' + term : term)];
}

function FormulaLine({ parts }: { parts: string[] }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-3 py-2 text-center">
      {parts.map((part, index) => <span key={index} className="max-w-full overflow-x-auto px-0.5"><MathFormula formula={part} /></span>)}
    </div>
  );
}

export function PartialFractionExample({ example }: { example: PartialFractionExampleName }) {
  const [choice, setChoice] = useState(0);
  const [stage, setStage] = useState(0);
  const cases = partialFractionExamples[example];
  const scenario = cases[choice];
  const { variable, original, proper, denominator, quotient, excluded, terms, contributions } = describeScenario(scenario);
  const prefix = quotient ? [quotient] : [];
  const template = sum(terms.map(term => fraction(term.template, term.denominator)), prefix);
  const cleared = terms.map(({ template: numerator, multiplier }) =>
    multiplier && numerator.includes('+') ? '(' + numerator + ')' + multiplier : numerator + multiplier);
  const solved = sum(terms.filter(term => term.numerator !== '0').map(term => fraction(term.numerator, term.denominator)), prefix);

  return (
    <figure className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-5">
      <figcaption className="mb-3 text-sm leading-relaxed text-slate-700">
        Choose an example and follow the decomposition from setup to verification.
      </figcaption>
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Choose an example">
        {cases.map(({ label }, index) => (
          <button type="button" key={label} aria-pressed={choice === index} className={buttonStyle}
            onClick={() => { setChoice(index); setStage(0); }}>
            {label}
          </button>
        ))}
      </div>
      <div className="my-3 rounded-lg bg-slate-50 px-2 pb-2 text-center">
        <FormulaLine parts={[fraction(original, denominator)]} />
        <p className="text-sm text-slate-700">
          {excluded.length ? 'Excluded values: ' + excluded.map(value => variable + ' = ' + String(value).replace('-', '−')).join(', ') : 'Defined for every real x'}
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Decomposition step">
        {stages.map((label, index) => (
          <button type="button" key={label} aria-pressed={stage === index} className={buttonStyle} onClick={() => setStage(index)}>
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="mt-3 space-y-2 rounded-lg border border-slate-200 p-3 text-sm leading-relaxed text-slate-700">
        {stage === 0 && <>
          <p>{quotient ? 'Divide first, then give the proper remainder its partial-fraction terms.' : 'Give each required factor power its own numerator.'}</p>
          {quotient && <FormulaLine parts={[quotient, '+' + fraction(proper, denominator)]} />}
          <FormulaLine parts={template} />
        </>}
        {stage === 1 && <>
          <p>{quotient ? 'Clear the denominator of the proper remainder. The polynomial quotient stays outside.' : 'Multiply through by the common denominator to obtain a polynomial identity.'}</p>
          <FormulaLine parts={[proper + '=', ...sum(cleared)]} />
        </>}
        {stage === 2 && <>
          <p>{scenario.solve}</p>
          <FormulaLine parts={terms.flatMap(term => term.assignments)} />
          <FormulaLine parts={solved} />
        </>}
        {stage === 3 && <>
          <p>Add the expanded contributions to recover the proper numerator.</p>
          <FormulaLine parts={[...sum(contributions.map(piece => '(' + piece + ')')), '=' + proper]} />
          {quotient && <>
            <p>Restore the polynomial quotient to recover the original fraction.</p>
            <FormulaLine parts={[quotient, '+' + fraction(proper, denominator), '=' + fraction(original, denominator)]} />
          </>}
          {scenario.check && <p>{scenario.check}</p>}
        </>}
      </div>
    </figure>
  );
}
