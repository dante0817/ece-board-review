import React, { useState } from 'react';
import type { BinomialExampleName } from '../../domain/learn/lessonTypes';
import { binomialCoefficient, binomialExamples, evaluateExpansion, expansionTerms, expansionTex, monomialTex } from '../../data/lessons/binomialExamples';
import { MathFormula } from '../MathFormula';

const buttonStyle = 'min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white';
const panel = 'rounded-xl border border-slate-200 bg-white p-3 sm:p-5';
const captionStyle = 'mb-3 text-sm leading-relaxed text-slate-700';
const resultStyle = 'mt-3 block rounded-lg bg-slate-50 p-3 text-center text-sm font-semibold text-slate-800';

function Selector({ labels, value, select, title }: { labels: string[]; value: number; select: (index: number) => void; title: string }) {
  return (
    <div role="group" aria-label={title} className="flex flex-wrap justify-center gap-2">
      {labels.map((label, index) => (
        <button type="button" key={label} className={buttonStyle} aria-pressed={index === value} onClick={() => select(index)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function PascalExample() {
  const [row, setRow] = useState(6);
  const [column, setColumn] = useState(2);
  const interior = column > 0 && column < row;
  const value = binomialCoefficient(row, column);

  return (
    <figure className={panel}>
      <figcaption className={captionStyle}>Choose a row, then tap a coefficient in the bottom row. Amber marks its two parents when they exist.</figcaption>
      <label className="mx-auto block max-w-xs text-center text-sm font-semibold text-slate-700">
        Row n = {row}
        <input type="range" min="0" max="8" step="1" value={row} aria-label="Pascal row"
          className="block h-11 w-full accent-blue-700"
          onChange={event => {
            const next = Number(event.target.value);
            setRow(next);
            setColumn(previous => Math.min(next, previous));
          }} />
      </label>
      <div className="mt-2 space-y-1">
        {Array.from({ length: row + 1 }, (_, index) => (
          <div key={index} aria-label={'Row ' + index} role="group" className="flex justify-center gap-0.5 sm:gap-1">
            {Array.from({ length: index + 1 }, (_, r) => {
              const entry = binomialCoefficient(index, r);
              if (index === row) return (
                <button key={r} type="button" onClick={() => setColumn(r)} aria-pressed={r === column}
                  aria-label={'Index ' + r + ', coefficient ' + entry}
                  className="h-8 w-6 shrink-0 rounded bg-slate-100 text-xs tabular-nums text-slate-800 aria-pressed:bg-blue-700 aria-pressed:text-white sm:w-9">
                  {entry}
                </button>
              );
              const parent = interior && index === row - 1 && (r === column - 1 || r === column);
              return <span key={r} className={'grid h-7 w-6 shrink-0 place-items-center rounded text-xs tabular-nums sm:w-9 ' + (parent ? 'bg-amber-100 font-bold text-amber-900' : 'text-slate-700')}>{entry}</span>;
            })}
          </div>
        ))}
      </div>
      <output className={resultStyle}>
        C({row}, {column}) = {value}
        <span className="mt-1 block font-normal">
          {interior ? binomialCoefficient(row - 1, column - 1) + ' + ' + binomialCoefficient(row - 1, column) + ' = ' + value
            : 'The edge entry is 1.'}
        </span>
      </output>
    </figure>
  );
}

function ExpansionExample({ example }: { example: 'expand' | 'signs' | 'term' | 'constant' }) {
  const { caption, cases } = binomialExamples[example];
  const [choice, setChoice] = useState(0);
  const [index, setIndex] = useState(cases[0].initialIndex ?? 0);
  const scenario = cases[choice];
  const { n, a, b } = scenario;
  const terms = expansionTerms(scenario);
  const current = terms[index];
  const constant = terms.findIndex(term => term.x === 0 && term.y === 0);

  return (
    <figure className={panel}>
      <figcaption className={captionStyle}>{caption}</figcaption>
      <Selector labels={cases.map(item => item.label)} value={choice} title="Binomial"
        select={next => { setChoice(next); setIndex(cases[next].initialIndex ?? 0); }} />
      {example === 'constant' && <p className="mt-3 text-center text-sm text-slate-700">
        {constant < 0 ? 'No constant term.' : 'Constant term ' + (constant + 1) + ' has value ' + terms[constant].coefficient + '.'} Domain: x ≠ 0.
      </p>}
      <label className="mx-auto mt-3 block max-w-xs text-center text-sm font-semibold text-slate-700">
        Term {index + 1} of {n + 1}
        <input type="range" aria-label="Term number" min="1" max={n + 1} value={index + 1}
          className="block h-11 w-full accent-blue-700"
          onChange={event => setIndex(Number(event.target.value) - 1)} />
      </label>
      <div className="flex flex-wrap items-center justify-center gap-1 py-2 text-sm" aria-label="Expansion in term order" role="group">
        {terms.map((term, r) => (
          <span key={r} className={'rounded px-1.5 py-1 ' + (index === r ? 'bg-blue-100 text-blue-900' : 'text-slate-700')}>
            <MathFormula formula={(r && term.coefficient > 0 ? '+' : '') + monomialTex(term)} />
          </span>
        ))}
      </div>
      <output className={resultStyle}>
        <span className="block">Index r = {index} · C({n}, {index}) = {binomialCoefficient(n, index)}</span>
        <span className="mt-1 block max-w-full overflow-x-auto">
          <MathFormula formula={'T_{' + (index + 1) + '}=' + binomialCoefficient(n, index)
            + '(' + monomialTex(a) + ')^{' + (n - index) + '}(' + monomialTex(b) + ')^{' + index + '}=' + monomialTex(current)} />
        </span>
        {example === 'constant' && <span className="mt-1 block font-normal">Net exponent of x = {current.x}</span>}
      </output>
    </figure>
  );
}

function CoefficientSumExample() {
  const { caption, cases } = binomialExamples.sum;
  const [choice, setChoice] = useState(0);
  const [x, setX] = useState<1 | -1>(1);
  const scenario = cases[choice];
  const terms = expansionTerms(scenario);
  const contributions = terms.map(term => term.coefficient * x ** term.x);
  return (
    <figure className={panel}>
      <figcaption className={captionStyle}>{caption}</figcaption>
      <Selector labels={cases.map(item => item.label)} value={choice} select={setChoice} title="Binomial" />
      <div className="mt-3">
        <Selector labels={['x = 1', 'x = −1']} value={x === 1 ? 0 : 1} select={index => setX(index === 0 ? 1 : -1)} title="Substitution" />
      </div>
      <output className={resultStyle}>
        <span className="block">{x === 1 ? 'Signed coefficient sum' : 'Even-minus-odd sum'} = {evaluateExpansion(scenario, x)}</span>
        <span className="mt-1 block font-normal">
          <MathFormula formula={expansionTex(scenario) + '\\big|_{x=' + x + '}'} />
          {' · Contributions: '}{contributions.join(', ').replaceAll('-', '−')}
        </span>
      </output>
    </figure>
  );
}

function ToleranceExample() {
  const changes = [0.02, -0.01, 0.1];
  const [choice, setChoice] = useState(0);
  const epsilon = changes[choice];
  const linear = 1 + 3 * epsilon;
  const exact = (1 + epsilon) ** 3;
  const decimal = (value: number) => String(Number(value.toFixed(6))).replace('-', '−');
  return (
    <figure className={panel}>
      <figcaption className={captionStyle}>Change ε and compare the first-order estimate 1 + 3ε with the exact factor (1 + ε)³.</figcaption>
      <Selector labels={changes.map(value => 'ε = ' + decimal(value))} value={choice} select={setChoice} title="Fractional change" />
      <output className={resultStyle}>
        <span className="block">Exact factor = {decimal(exact)}</span>
        <span className="block">First-order factor = {decimal(linear)}</span>
        <span className="block">Absolute difference = {decimal(Math.abs(exact - linear))}</span>
      </output>
    </figure>
  );
}

export function BinomialExample({ example }: { example: BinomialExampleName }) {
  if (example === 'pascal') return <PascalExample />;
  if (example === 'sum') return <CoefficientSumExample />;
  if (example === 'tolerance') return <ToleranceExample />;
  return <ExpansionExample example={example} />;
}
