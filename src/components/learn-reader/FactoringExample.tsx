import React, { useState } from 'react';
import type { FactoringExampleName } from '../../domain/learn/lessonTypes';
import { displayNumber, polynomialText } from '../../data/lessons/polynomialExamples';
import {
  expandFactors, extractMonomial, factorByRoots, gcfCases, integerGcd, productCases,
  productLabel, ratioCases, rootsToFactors, splitCases,
} from '../../data/lessons/factoringExamples';

const panel = 'rounded-xl border border-slate-200 bg-white p-3 sm:p-5';
const caption = 'text-sm leading-relaxed text-slate-700';
const problem = 'mt-3 text-center text-base font-semibold text-blue-900';
const output = 'mt-3 block rounded-lg bg-slate-50 p-3 text-center text-sm leading-relaxed text-slate-800';
const button = 'min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white';

function Choices({ label, labels, value, select }: { label: string; labels: string[]; value: number; select: (index: number) => void }) {
  return (
    <div className="my-3 flex flex-wrap justify-center gap-2" role="group" aria-label={label}>
      {labels.map((text, index) => (
        <button key={text} type="button" className={button} aria-pressed={index === value} onClick={() => select(index)}>{text}</button>
      ))}
    </div>
  );
}

const monomial = (scale: number, power: number) => polynomialText([scale, ...Array<number>(power).fill(0)]);

function GcfExample() {
  const [caseIndex, setCaseIndex] = useState(0);
  const [choice, setChoice] = useState(0);
  const { coefficients, choices } = gcfCases[caseIndex];
  const [scale, power] = choices[choice];
  const quotient = extractMonomial(coefficients, scale, power);
  const greatestScale = coefficients.reduce(integerGcd, 0);
  const greatestPower = [...coefficients].reverse().findIndex(coefficient => coefficient !== 0);
  const greatest = scale === greatestScale && power === greatestPower;
  return (
    <figure className={panel}>
      <figcaption className={caption}>Try extracting a monomial. Check whether it divides every term and whether any common factor remains.</figcaption>
      <Choices label="Expression" labels={gcfCases.map(item => item.label)} value={caseIndex}
        select={index => { setCaseIndex(index); setChoice(0); }} />
      <Choices label="Factor to extract" labels={choices.map(([scale, power]) => monomial(scale, power))} value={choice} select={setChoice} />
      <output className={output}>
        {quotient ? <>
          <strong className="block">{monomial(scale, power)}({polynomialText(quotient)})</strong>
          {greatest ? 'Greatest common factor.' : 'Common factor only. The remaining expression still shares ' + monomial(greatestScale / scale, greatestPower - power) + '.'}
        </> : 'This monomial does not divide every term with integer coefficients.'}
      </output>
    </figure>
  );
}

function SplitExample({ monic }: { monic: boolean }) {
  const cases = monic ? splitCases.monic : splitCases.split;
  const [caseIndex, setCaseIndex] = useState(0);
  const [choice, setChoice] = useState(0);
  const { coefficients: [a, b, c], pairs } = cases[caseIndex];
  const [m, n] = pairs[choice];
  const sum = m + n;
  const product = m * n;
  const valid = sum === b && product === a * c;
  const sharedScale = integerGcd(a, m);
  const inner = [a / sharedScale, m / sharedScale];
  const outer = [sharedScale, n / inner[0]];
  return (
    <figure className={panel}>
      <figcaption className={caption}>{monic ? 'Choose a pair and compare its sum and product with the coefficients.'
        : 'Choose a middle-term split. Both the sum and the product must match before you group the four terms.'}</figcaption>
      <Choices label="Trinomial" labels={cases.map(item => item.label)} value={caseIndex}
        select={index => { setCaseIndex(index); setChoice(0); }} />
      <p className="text-sm text-center text-slate-700">Target sum = {displayNumber(b)} · Target product = {displayNumber(a * c)}</p>
      <Choices label="Pair" labels={pairs.map(pair => pair.map(displayNumber).join(' and '))} value={choice} select={setChoice} />
      <output className={output}>
        <span className="block">{displayNumber(m)} + ({displayNumber(n)}) = {displayNumber(sum)} · {displayNumber(m)} × ({displayNumber(n)}) = {displayNumber(product)}</span>
        {valid ? <>
          <strong className="block">Both conditions match.</strong>
          {!monic && <span className="block">Group: {monomial(sharedScale, 1)}({polynomialText(inner)}) + ({displayNumber(outer[1])})({polynomialText(inner)})</span>}
          <span className="block">Factored form: {productLabel([outer, inner])}</span>
        </> : <strong className="block">{sum !== b && product !== a * c ? 'Neither condition matches.' : sum !== b ? 'The sum does not match the middle coefficient.' : 'The product does not match the target.'}</strong>}
      </output>
    </figure>
  );
}

function ProductExample({ example }: { example: 'squares' | 'cubes' | 'grouping' | 'complete' }) {
  const cases = productCases[example];
  const [caseIndex, setCaseIndex] = useState(0);
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState(-1);
  const { coefficients, options, steps } = cases[caseIndex];
  const test = options[choice];
  const expansion = test && expandFactors(test.factors);
  const matches = expansion && expansion.length === coefficients.length && expansion.every((coefficient, i) => coefficient === coefficients[i]);
  return (
    <figure className={panel}>
      <figcaption className={caption}>Walk through the method, then test a proposed factorization by multiplying it back out.</figcaption>
      <Choices label="Scenario" labels={cases.map(item => item.label)} value={caseIndex}
        select={index => { setCaseIndex(index); setStep(0); setChoice(-1); }} />
      <p className={problem}>{polynomialText(coefficients)}</p>
      <div className="mt-3 rounded-lg border border-slate-200 p-3 text-sm text-slate-800">
        <p className="font-semibold">Step {step + 1} of {steps.length}</p>
        <p className="mt-1 leading-relaxed" aria-live="polite">{steps[step]}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" className={button + ' disabled:opacity-50'} disabled={step === 0} onClick={() => setStep(step - 1)}>Previous step</button>
          <button type="button" className={button + ' disabled:opacity-50'} disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>Next step</button>
        </div>
      </div>
      <Choices label="Test a product" labels={options.map(item => item.label ?? productLabel(item.factors))} value={choice} select={setChoice} />
      <output className={output}>
        {expansion ? <>
          <strong className="block">Expands to {polynomialText(expansion)}</strong>
          {matches ? test.note : 'This differs from the original expression.'}
        </> : 'Choose a product to check its expansion.'}
      </output>
    </figure>
  );
}

function CancellationExample() {
  const [caseIndex, setCaseIndex] = useState(0);
  const [choice, setChoice] = useState(0);
  const { top, bottom, inputs } = ratioCases[caseIndex];
  const s = inputs[choice];
  const common = top.find(root => bottom.includes(root));
  const reducedTop = top.filter(root => root !== common);
  const reducedBottom = bottom.filter(root => root !== common);
  const numerator = polynomialText(expandFactors(rootsToFactors(top)), 's');
  const denominator = polynomialText(expandFactors(rootsToFactors(bottom)), 's');
  const excluded = bottom.includes(s);
  return (
    <figure className={panel}>
      <figcaption className={caption}>Compare two cancellations, then test a surviving numerator zero or an excluded input.</figcaption>
      <Choices label="Ratio" labels={ratioCases.map(item => item.label)} value={caseIndex}
        select={index => { setCaseIndex(index); setChoice(0); }} />
      <div className="my-3 space-y-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-800">
        <p><strong>Original:</strong> ({numerator}) / ({denominator})</p>
        <p><strong>Factored:</strong> {factorByRoots(top)} / {factorByRoots(bottom)}</p>
        <p><strong>Reduced:</strong> {factorByRoots(reducedTop)} / {factorByRoots(reducedBottom)}</p>
        <p><strong>Excluded:</strong> s = {bottom.map(displayNumber).join(' and s = ')}</p>
      </div>
      <Choices label="Test input" labels={inputs.map(input => 's = ' + displayNumber(input))} value={choice} select={setChoice} />
      <output className={output}>
        {excluded ? 's = ' + displayNumber(s) + ' remains excluded by the original denominator.'
          : reducedTop.includes(s) ? 's = ' + displayNumber(s) + ' is a zero. The denominator is nonzero.'
            : 's = ' + displayNumber(s) + ' is allowed and gives a nonzero value.'}
      </output>
    </figure>
  );
}

export function FactoringExample({ example }: { example: FactoringExampleName }) {
  if (example === 'gcf') return <GcfExample />;
  if (example === 'monic' || example === 'split') return <SplitExample monic={example === 'monic'} />;
  if (example === 'cancellation') return <CancellationExample />;
  return <ProductExample example={example} />;
}
