import React, { useState } from 'react';
import type { PolynomialOperationsExampleName } from '../../domain/learn/lessonTypes';
import { multiplyPolynomials } from '../../data/lessons/factoringExamples';
import { displayNumber, evaluatePolynomial, polynomialText, syntheticDivision } from '../../data/lessons/polynomialExamples';
import {
  alignCoefficients, collectTerms, combinePolynomials, divisionCases, longDivision, modelBaseline, modelCorrections,
  nonzeroTerms, productCases, shortcutCases, shortcutDividend, specialProductCases, standardCases, sumCases, termPolynomial,
} from '../../data/lessons/polynomialOperationsExamples';

const panel = 'rounded-xl border border-slate-200 bg-white p-3 sm:p-5';
const caption = 'text-sm leading-relaxed text-slate-700';
const output = 'mt-3 block rounded-lg bg-slate-50 p-3 text-center text-sm leading-relaxed text-slate-800';
const equation = 'my-2 text-center text-sm font-semibold text-blue-900';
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

function StandardExample() {
  const [caseIndex, setCaseIndex] = useState(0);
  const [inputIndex, setInputIndex] = useState(0);
  const coefficients = collectTerms(standardCases[caseIndex].terms);
  const count = nonzeroTerms(coefficients).length;
  const inputs = [-2, 0, 2];
  const x = inputs[inputIndex];
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose an expression. Compare its standard form with its degree and value at the selected input.</figcaption>
      <Choices label="Expression" labels={standardCases.map(item => item.label)} value={caseIndex} select={setCaseIndex} />
      <p className={equation}>P(x) = {polynomialText(coefficients)}</p>
      <Choices label="Evaluate at" labels={inputs.map(value => 'x = ' + displayNumber(value))} value={inputIndex} select={setInputIndex} />
      <output className={output}>
        <strong className="block">P({displayNumber(x)}) = {displayNumber(evaluatePolynomial(coefficients, x))}</strong>
        {count ? 'Degree ' + (coefficients.length - 1) + ' · Leading coefficient ' + displayNumber(coefficients[0])
          + ' · ' + count + (count === 1 ? ' term after collecting' : ' terms after collecting')
          : 'Zero polynomial · No finite degree under this convention'}
      </output>
    </figure>
  );
}

function SumExample() {
  const [caseIndex, setCaseIndex] = useState(0);
  const [operation, setOperation] = useState(0);
  const { a, b } = sumCases[caseIndex];
  const sign = operation === 0 ? 1 : -1;
  const length = Math.max(a.length, b.length);
  const total = combinePolynomials(a, b, sign);
  const alignedA = alignCoefficients(a, length);
  const alignedB = alignCoefficients(b.map(value => sign * value), length);
  const sums = alignCoefficients(total, length);
  return (
    <figure className={panel}>
      <figcaption className={caption}>Align like powers. In subtraction, the table reverses every sign in the second row before combining.</figcaption>
      <Choices label="Polynomial pair" labels={sumCases.map(item => item.label)} value={caseIndex} select={setCaseIndex} />
      <div className={equation + ' flex flex-wrap justify-center gap-x-6 gap-y-1'}>
        <span>A = {polynomialText(a)}</span>
        <span>B = {polynomialText(b)}</span>
      </div>
      <Choices label="Operation" labels={['Add A + B', 'Subtract A − B']} value={operation} select={setOperation} />
      <table style={{ display: 'table' }} className="mx-auto my-2 w-full max-w-sm table-fixed text-center text-sm tabular-nums" aria-label="Aligned polynomial coefficients">
        <thead className="bg-slate-50"><tr><th scope="col" className="w-[30%] p-1">Row</th>
          {sums.map((_, i) => <th scope="col" key={i}>{polynomialText(termPolynomial(1, length - i - 1))}</th>)}
        </tr></thead>
        <tbody>
          {[alignedA, alignedB, sums].map((row, index) => <tr key={index} className={index === 2 ? 'border-t border-slate-400 font-semibold text-blue-900' : ''}>
            <th scope="row" className="p-1">{index === 0 ? 'A' : index === 1 ? sign === 1 ? '+B' : '−B' : 'Result'}</th>
            {row.map((value, i) => <td key={i} className={index === 2 && value === 0 && alignedA[i] !== 0 ? 'bg-amber-100' : ''}>{displayNumber(value)}</td>)}
          </tr>)}
        </tbody>
      </table>
      <output className={output}><strong>{sign === 1 ? 'A + B' : 'A − B'} = {polynomialText(total)}</strong></output>
    </figure>
  );
}

function ProductExample({ special }: { special: boolean }) {
  const cases = special ? specialProductCases : productCases;
  const [caseIndex, setCaseIndex] = useState(0);
  const [selected, setSelected] = useState(0);
  const { a, b } = cases[caseIndex];
  const aTerms = nonzeroTerms(a);
  const bTerms = nonzeroTerms(b);
  const first = aTerms[Math.floor(selected / bTerms.length)];
  const second = bTerms[selected % bTerms.length];
  const termLabel = ({ coefficient, power }: typeof first) => polynomialText(termPolynomial(coefficient, power));
  const productLabel = (left: typeof first, right: typeof second) =>
    polynomialText(termPolynomial(left.coefficient * right.coefficient, left.power + right.power));
  return (
    <figure className={panel}>
      <figcaption className={caption}>{special ? 'Compare the two squares with a conjugate product. Select a cell to inspect a cross term.'
        : 'Each cell multiplies its row term by its column term. Select a cell, then compare the full product.'}</figcaption>
      <Choices label="Products" labels={cases.map(item => item.label)} value={caseIndex}
        select={index => { setCaseIndex(index); setSelected(0); }} />
      <p className={equation}>({polynomialText(a)})({polynomialText(b)})</p>
      <table style={{ display: 'table' }} className="mx-auto my-2 w-full max-w-md table-fixed text-center text-sm" aria-label="Distributive product grid">
        <thead className="bg-slate-50"><tr><th scope="col" className="p-1">×</th>
          {bTerms.map(term => <th scope="col" key={term.power}>{termLabel(term)}</th>)}
        </tr></thead>
        <tbody>
          {aTerms.map((left, i) => <tr key={left.power}>
            <th scope="row" className="bg-slate-50 p-1">{termLabel(left)}</th>
            {bTerms.map((right, j) => {
              const index = i * bTerms.length + j;
              return <td key={right.power} className="p-0.5">
                <button type="button" aria-pressed={selected === index}
                  aria-label={termLabel(left) + ' times ' + termLabel(right)}
                  className="min-h-11 w-full rounded border border-slate-200 px-1 text-slate-700 aria-pressed:bg-blue-700 aria-pressed:text-white"
                  onClick={() => setSelected(index)}>{productLabel(left, right)}</button>
              </td>;
            })}
          </tr>)}
        </tbody>
      </table>
      <output className={output}>
        <span className="block">Selected: ({termLabel(first)}) × ({termLabel(second)}) = {productLabel(first, second)}</span>
        <strong className="block">Product = {polynomialText(multiplyPolynomials(a, b))}</strong>
        {special && <span className="block">{caseIndex === 2 ? 'The cross products cancel.' : 'The cross products add to form the middle term.'}</span>}
      </output>
    </figure>
  );
}

function DivisionExample() {
  const [caseIndex, setCaseIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [showCheck, setShowCheck] = useState(false);
  const { dividend, divisor } = divisionCases[caseIndex];
  const { steps, quotient, remainder } = longDivision(dividend, divisor);
  const step = steps[stepIndex - 1];
  const done = stepIndex === steps.length;
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose a divisor, then step through dividing the leading terms, multiplying, and subtracting.</figcaption>
      <Choices label="Division scenario" labels={divisionCases.map(item => item.label)} value={caseIndex}
        select={index => { setCaseIndex(index); setStepIndex(0); setShowCheck(false); }} />
      <p className={equation}>({polynomialText(dividend)}) ÷ ({polynomialText(divisor)})</p>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" className={button + ' disabled:opacity-50'} disabled={stepIndex === 0}
          onClick={() => { setStepIndex(stepIndex - 1); setShowCheck(false); }}>Previous step</button>
        <button type="button" className={button + ' disabled:opacity-50'} disabled={done}
          onClick={() => setStepIndex(stepIndex + 1)}>Next step</button>
      </div>
      <output className={output}>
        {step && <span className="block space-y-1">
          <span className="block font-semibold">Step {stepIndex} of {steps.length}</span>
          <span className="block">Current dividend: {polynomialText(step.current)}</span>
          <span className="block">Divide leading terms: {polynomialText(termPolynomial(step.current[0], step.current.length - 1))}
            {' ÷ '}{polynomialText(termPolynomial(divisor[0], divisor.length - 1))} = {polynomialText(step.quotientTerm)}</span>
          <span className="block">Subtract the product: {polynomialText(step.subtract)}</span>
          <span className="block">New remainder: {polynomialText(step.remaining)}</span>
        </span>}
        {done ? <strong className="mt-1 block">Quotient: {polynomialText(quotient)} · Remainder: {polynomialText(remainder)}</strong>
          : stepIndex === 0 && <span className="block">Dividend coefficients: [{dividend.map(displayNumber).join(', ')}]. Keep zeros for missing powers.</span>}
      </output>
      {done && <div className="mt-2 text-center text-sm text-slate-800">
        <button type="button" className={button} onClick={() => setShowCheck(!showCheck)} aria-expanded={showCheck}>
          {showCheck ? 'Hide reconstruction' : 'Check reconstruction'}
        </button>
        {showCheck && <p className="mt-2">({polynomialText(divisor)})({polynomialText(quotient)}) + ({polynomialText(remainder)})
          {' = '}{polynomialText(combinePolynomials(multiplyPolynomials(divisor, quotient), remainder))}</p>}
      </div>}
    </figure>
  );
}

function ShortcutExample() {
  const [choice, setChoice] = useState(0);
  const { divisor, c } = shortcutCases[choice];
  const synthetic = c === undefined ? undefined : syntheticDivision(shortcutDividend, c);
  const complete = synthetic ?? longDivision(shortcutDividend, divisor);
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose a divisor and compare the available shortcut with the quotient and remainder.</figcaption>
      <p className={equation}>P(x) = {polynomialText(shortcutDividend)}</p>
      <Choices label="Divisor" labels={shortcutCases.map(item => item.label)} value={choice} select={setChoice} />
      {synthetic && <p className="text-center text-sm text-slate-700">Synthetic totals: [{synthetic.totals.map(displayNumber).join(', ')}]</p>}
      <output className={output}>
        <span className="block">{c === undefined ? 'Use long division for the quadratic divisor.'
          : 'Use c = ' + displayNumber(c) + '. P(' + displayNumber(c) + ') = ' + displayNumber(evaluatePolynomial(shortcutDividend, c)) + '.'}</span>
        <strong className="block">Quotient: {polynomialText(complete.quotient)} · Remainder: {typeof complete.remainder === 'number'
          ? displayNumber(complete.remainder) : polynomialText(complete.remainder)}</strong>
        {synthetic && <span className="block">{synthetic.remainder === 0 ? 'The divisor is a factor.' : 'The nonzero remainder rules out the divisor as a factor.'}</span>}
      </output>
    </figure>
  );
}

function AppliedExample() {
  const [choice, setChoice] = useState(0);
  const [input, setInput] = useState(0);
  const correction = modelCorrections[choice].coefficients;
  const total = combinePolynomials(modelBaseline, correction);
  return (
    <figure className={panel}>
      <figcaption className={caption}>Apply a polynomial calibration correction in volts. Compare symbolic cancellation with evaluating both pieces separately.</figcaption>
      <Choices label="Correction" labels={modelCorrections.map(item => item.label)} value={choice} select={setChoice} />
      <div className={equation + ' flex flex-wrap justify-center gap-x-6 gap-y-1'}>
        <span>Baseline: {polynomialText(modelBaseline, 'u')}</span>
        <span>Correction: {polynomialText(correction, 'u')}</span>
      </div>
      <Choices label="Normalized input" labels={['u = 0', 'u = 1', 'u = 2']} value={input} select={setInput} />
      <output className={output}>
        <strong className="block">Corrected polynomial: {polynomialText(total, 'u')}</strong>
        At u = {input}, {displayNumber(evaluatePolynomial(modelBaseline, input))} V
        {' + ('}{displayNumber(evaluatePolynomial(correction, input))} V) = {displayNumber(evaluatePolynomial(total, input))} V
      </output>
    </figure>
  );
}

export function PolynomialOperationsExample({ example }: { example: PolynomialOperationsExampleName }) {
  if (example === 'standard') return <StandardExample />;
  if (example === 'sum') return <SumExample />;
  if (example === 'product' || example === 'special-products') return <ProductExample special={example === 'special-products'} />;
  if (example === 'long-division') return <DivisionExample />;
  if (example === 'shortcut') return <ShortcutExample />;
  return <AppliedExample />;
}
