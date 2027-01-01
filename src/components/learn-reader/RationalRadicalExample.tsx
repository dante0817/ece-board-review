import React, { useId, useState } from 'react';
import type { RationalRadicalExampleName } from '../../domain/learn/lessonTypes';
import { guidedCases } from '../../data/lessons/rationalRadicalExamples';

const panel = 'rounded-xl border border-slate-200 bg-white p-3 sm:p-5';
const caption = 'text-sm leading-relaxed text-slate-700';
const output = 'mt-3 block rounded-lg bg-slate-50 p-3 text-center text-sm font-semibold text-slate-800';
const equation = 'mt-2 text-center text-sm font-semibold text-blue-900';
const choiceStyle = 'min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white';
const numberText = (value: number) => String(value).replace('-', '−');

function Choices({ label, labels, value, select }: {
  label: string; labels: readonly string[]; value: number; select: (index: number) => void;
}) {
  return (
    <div className="my-3 flex flex-wrap justify-center gap-2" role="group" aria-label={label}>
      {labels.map((text, index) => (
        <button type="button" key={text} className={choiceStyle} aria-pressed={index === value} onClick={() => select(index)}>{text}</button>
      ))}
    </div>
  );
}

const denominators = [
  { text: '1/[(x − 2)(x + 1)]', zeros: [2, -1] },
  { text: '1/(x + 2)²', zeros: [-2, -2] },
  { text: '1/[x(x − 3)]', zeros: [0, 3] },
];
const domainTicks = [-3, -2, -1, 0, 1, 2, 3];

function DomainExample() {
  const [example, setExample] = useState(0);
  const [input, setInput] = useState(domainTicks.indexOf(2));
  const { text, zeros } = denominators[example];
  const x = domainTicks[input];
  const denominator = (x - zeros[0]) * (x - zeros[1]);
  const position = (value: number) => 180 + 42 * value;
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose a fraction and test an input. Open circles mark the values excluded from its domain.</figcaption>
      <Choices label="Rational expression" labels={denominators.map(caseData => caseData.text)} value={example} select={setExample} />
      <svg viewBox="0 0 360 86" className="mx-auto block w-full max-w-[420px]" role="img"
        aria-label={text + ', excluded inputs ' + [...new Set(zeros)].map(numberText).join(' and ')}>
        <line x1="25" x2="335" y1="41" y2="41" stroke="#1d4ed8" strokeWidth="3" />
        <path d="M32 35 L24 41 L32 47 M328 35 L336 41 L328 47" fill="none" stroke="#1d4ed8" strokeWidth="2" />
        {domainTicks.map(tick => <g key={tick}>
          <line x1={position(tick)} x2={position(tick)} y1="36" y2="46" stroke="#475569" />
          {zeros.includes(tick) && <circle cx={position(tick)} cy="41" r="7" fill="white" stroke="#1d4ed8" strokeWidth="3" />}
          <text x={position(tick)} y="70" textAnchor="middle" fontSize="15" fill="#334155">{numberText(tick)}</text>
        </g>)}
        <circle cx={position(x)} cy="41" r="12" fill="none" stroke="#b45309" strokeWidth="2" />
        <text x={position(x)} y="18" textAnchor="middle" fontSize="15" fill="#92400e">{'x = ' + numberText(x)}</text>
      </svg>
      <Choices label="Test input" labels={domainTicks.map(numberText)} value={input} select={setInput} />
      <output className={output}>
        {'x = ' + numberText(x) + ' · Denominator = ' + numberText(denominator) + ' · '}
        {denominator === 0 ? 'Undefined. This input is excluded.' : 'Defined. This input is allowed.'}
      </output>
    </figure>
  );
}

const cancelChoices = [
  { rhs: '4', evaluate: () => 4, solution: 'No solution. The simplified equation requires the excluded value x = 2.' },
  { rhs: 'x + 2', evaluate: (x: number) => x + 2, solution: 'Every real x except 2 is a solution.' },
  { rhs: 'x + 3', evaluate: (x: number) => x + 3, solution: 'No solution. The simplified sides differ by 1 for every allowed input.' },
];
const cancelInputs = [-1, 0, 2, 3];

function CancelExample() {
  const [example, setExample] = useState(0);
  const [input, setInput] = useState(cancelInputs.indexOf(2));
  const { rhs, evaluate, solution } = cancelChoices[example];
  const x = cancelInputs[input];
  return (
    <figure className={panel}>
      <figcaption className={caption}>Try different right sides and compare the original fraction with its simplified expression at the same input.</figcaption>
      <p className={equation}>{'(x² − 4)/(x − 2) = ' + rhs}</p>
      <Choices label="Right side" labels={cancelChoices.map(caseData => caseData.rhs)} value={example} select={setExample} />
      <Choices label="Test input" labels={cancelInputs.map(numberText)} value={input} select={setInput} />
      <output className={output}>
        <span className="block">{'x = ' + numberText(x) + ' · Original left side: ' + (x === 2 ? 'undefined' : numberText(x + 2))}</span>
        <span className="block">{'Simplified expression: ' + numberText(x + 2) + ' · Right side: ' + numberText(evaluate(x))}</span>
        <span className="mt-1 block">{solution}</span>
      </output>
    </figure>
  );
}

type GuidedExampleName = keyof typeof guidedCases;

function GuidedExample({ example }: { example: GuidedExampleName }) {
  const [choice, setChoice] = useState(0);
  const [step, setStep] = useState(0);
  const cases = guidedCases[example];
  return (
    <figure className={panel}>
      <figcaption className={caption}>
        {example === 'application' ? 'Choose a target total resistance for two ideal parallel resistors with R₁ = 6 Ω.'
          : 'Choose an equation, then work through its restrictions, transformation, candidates, and check.'}
      </figcaption>
      <Choices label={example === 'application' ? 'Target resistance' : 'Equation'} labels={cases.map(caseData => caseData.equation)}
        value={choice} select={index => { setChoice(index); setStep(0); }} />
      <Choices label="Solution step" labels={['1. Domain', '2. Transform', '3. Solve', '4. Check']} value={step} select={setStep} />
      <output className={output}>{cases[choice].steps[step]}</output>
    </figure>
  );
}

const radicalCases = [{ a: 1, b: 12 }, { a: 2, b: 8 }, { a: 1, b: 6 }];
const rootText = (a: number, b: number) => '√(' + (a === 1 ? '' : a) + 'x + ' + b + ')';
const xTicks = [-6, -4, -2, 0, 2, 4, 6];
const yTicks = [-4, -2, 0, 2, 4, 6];

function CandidateGraph({ a, b, x, root }: { a: number; b: number; x: number; root: number }) {
  const clip = useId();
  const left = 35, right = 332, top = 20, bottom = 202;
  const xPixel = (value: number) => left + (value + 6) / 12 * (right - left);
  const yPixel = (value: number) => bottom - (value + 4) / 10 * (bottom - top);
  const firstX = Math.max(-6, -b / a);
  const curve = Array.from({ length: 121 }, (_, index) => {
    const input = firstX + (6 - firstX) * index / 120;
    return xPixel(input).toFixed(2) + ',' + yPixel(Math.sqrt(Math.max(0, a * input + b))).toFixed(2);
  }).join(' ');
  return (
    <svg viewBox="0 0 360 228" className="mx-auto block w-full max-w-[420px]" role="img"
      aria-label={'Graphs of y = ' + rootText(a, b) + ' and y = x at candidate x = ' + numberText(x)}>
      <defs><clipPath id={clip}><rect x={left} y={top} width={right - left} height={bottom - top} /></clipPath></defs>
      {xTicks.map(tick => <g key={tick} fontSize="14" textAnchor="middle" fill="#334155">
        <line x1={xPixel(tick)} x2={xPixel(tick)} y1={top} y2={bottom} stroke={tick === 0 ? '#64748b' : '#e2e8f0'} />
        <text x={xPixel(tick)} y={bottom + 16}>{numberText(tick)}</text>
      </g>)}
      {yTicks.map(tick => <g key={tick} fontSize="14" textAnchor="end" fill="#334155">
        <line x1={left} x2={right} y1={yPixel(tick)} y2={yPixel(tick)} stroke={tick === 0 ? '#64748b' : '#e2e8f0'} />
        <text x={left - 6} y={yPixel(tick) + 4}>{numberText(tick)}</text>
      </g>)}
      <g clipPath={'url(#' + clip + ')'}>
        <line x1={xPixel(-6)} x2={xPixel(6)} y1={yPixel(-6)} y2={yPixel(6)} stroke="#0f766e" strokeWidth="2" strokeDasharray="7 4" />
        <polyline points={curve} fill="none" stroke="#1d4ed8" strokeWidth="3" />
      </g>
      {x !== root && <line x1={xPixel(x)} x2={xPixel(x)} y1={yPixel(x)} y2={yPixel(root)} stroke="#b45309" strokeWidth="2" strokeDasharray="4 3" />}
      <circle cx={xPixel(x)} cy={yPixel(root)} r="5" fill="#b45309" stroke="white" strokeWidth="1.5" />
      {x !== root && <circle cx={xPixel(x)} cy={yPixel(x)} r="5" fill="#b45309" stroke="white" strokeWidth="1.5" />}
      <text x="344" y={bottom + 16} fontSize="14" fill="#334155">x</text>
      <text x={left} y="13" fontSize="14" fill="#334155">y</text>
    </svg>
  );
}

function CandidatesExample() {
  const [example, setExample] = useState(0);
  const [choice, setChoice] = useState(0);
  const { a, b } = radicalCases[example];
  const discriminantRoot = Math.sqrt(a * a + 4 * b);
  const candidates = [(a - discriminantRoot) / 2, (a + discriminantRoot) / 2];
  const x = candidates[choice];
  const root = Math.sqrt(a * x + b);
  return (
    <figure className={panel}>
      <figcaption className={caption}>Squaring yields two candidates. Select each one and compare the heights of the original sides at that x-value.</figcaption>
      <Choices label="Radical equation" labels={radicalCases.map(({ a, b }) => rootText(a, b) + ' = x')}
        value={example} select={index => { setExample(index); setChoice(0); }} />
      <Choices label="Candidate" labels={candidates.map(value => 'x = ' + numberText(value))} value={choice} select={setChoice} />
      <CandidateGraph a={a} b={b} x={x} root={root} />
      <div className="flex flex-wrap justify-center gap-x-4 text-sm font-semibold">
        <span className="text-blue-800">{'Solid: y = ' + rootText(a, b)}</span>
        <span className="text-teal-800">Dashed: y = x</span>
      </div>
      <output className={output}>
        {'x = ' + numberText(x) + ' · Left side = ' + numberText(root) + ' · Right side = ' + numberText(x) + ' · '}
        {x === root ? 'Accepted. The graphs meet.' : 'Extraneous. The graphs have different heights.'}
      </output>
    </figure>
  );
}

export function RationalRadicalExample({ example }: { example: RationalRadicalExampleName }) {
  switch (example) {
    case 'domain': return <DomainExample />;
    case 'cancel': return <CancelExample />;
    case 'candidates': return <CandidatesExample />;
    default: return <GuidedExample key={example} example={example} />;
  }
}

