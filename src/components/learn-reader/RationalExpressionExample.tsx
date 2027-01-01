import React, { useState } from 'react';
import type { RationalExpressionExampleName } from '../../domain/learn/lessonTypes';
import { rationalExpressionCases } from '../../data/lessons/rationalExpressionExamples';
import { multiplyPolynomials } from '../../data/lessons/factoringExamples';
import { combinePolynomials } from '../../data/lessons/polynomialOperationsExamples';
import {
  displayNumber, divisorText, evaluatePolynomial, polynomialText, rationalText, reduceRational, type Polynomial,
} from '../../data/lessons/polynomialExamples';

const panel = 'rounded-xl border border-slate-200 bg-white p-3 sm:p-5';
const caption = 'text-sm leading-relaxed text-slate-700';
const output = 'mt-3 block rounded-lg bg-slate-50 p-3 text-center text-sm font-semibold text-slate-800';
const equationText = 'mt-2 text-center text-sm font-semibold text-blue-900';
const choiceStyle = 'min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white';
const choicesLayout = 'my-3 flex flex-wrap justify-center gap-2';

function Choices({ label, labels, value, select }: {
  label: string; labels: readonly string[]; value: number; select: (index: number) => void;
}) {
  return (
    <div className={choicesLayout} role="group" aria-label={label}>
      {labels.map((text, index) => (
        <button type="button" key={text} className={choiceStyle} aria-pressed={index === value} onClick={() => select(index)}>{text}</button>
      ))}
    </div>
  );
}

interface FractionExpression {
  numerator: Polynomial;
  zeros: readonly number[];
}

function factoredValue(zeros: readonly number[], x: number) {
  return zeros.reduce((value, root) => value * (x - root), 1);
}

function fromFactors(zeros: readonly number[]): Polynomial {
  return zeros.reduce<Polynomial>((polynomial, root) => multiplyPolynomials(polynomial, [1, -root]), [1]);
}

function removeFactors(zeros: readonly number[], removed: readonly number[]) {
  const remaining = [...zeros];
  for (const root of removed) {
    const index = remaining.indexOf(root);
    if (index !== -1) remaining.splice(index, 1);
  }
  return remaining;
}

function factoredText(zeros: readonly number[]) {
  return zeros.map(root => '(' + divisorText(root) + ')').join('') || '1';
}

function fractionText({ numerator, zeros }: FractionExpression) {
  const top = polynomialText(numerator);
  if (!zeros.length) return top;
  return '(' + top + ')/' + (zeros.length === 1 ? factoredText(zeros) : '[' + factoredText(zeros) + ']');
}

function fractionValue(numerator: number, denominator: number) {
  return denominator === 0 ? 'undefined' : rationalText(reduceRational(numerator, denominator));
}

function exclusionText(zeros: readonly number[]) {
  return [...new Set(zeros)].sort((a, b) => a - b).map(displayNumber).join(', ');
}

const factorCases = [
  { top: [3, -3], bottom: [3, -1], common: [3] },
  { top: [2, -2], bottom: [2, 2], common: [2] },
  { top: [0, -2], bottom: [0, -2], common: [0, -2] },
];
const factorInputs = [-2, -1, 0, 2, 3, 4];

function DomainExample({ compare }: { compare: boolean }) {
  const [choice, setChoice] = useState(0);
  const [input, setInput] = useState(factorInputs.indexOf(3));
  const { top, bottom, common } = factorCases[choice];
  const simplifiedTop = removeFactors(top, common);
  const simplifiedBottom = removeFactors(bottom, common);
  const x = factorInputs[input];
  const originalDenominator = factoredValue(bottom, x);
  const simplifiedDenominator = factoredValue(simplifiedBottom, x);
  return (
    <figure className={panel}>
      <figcaption className={caption}>
        {compare ? 'Compare the two forms at the same input. The original denominator still decides whether the expression is defined.'
          : 'Choose an expression and test an input. Check which factors of the original denominator can become zero.'}
      </figcaption>
      <Choices label="Rational expression"
        labels={factorCases.map(({ top, bottom }) => fractionText({ numerator: fromFactors(top), zeros: bottom }))}
        value={choice} select={setChoice} />
      <p className={equationText}>{'Excluded inputs: ' + exclusionText(bottom)}</p>
      {compare && <p className={equationText}>{'Simplified form: ' + fractionText({ numerator: fromFactors(simplifiedTop), zeros: simplifiedBottom })}</p>}
      <Choices label="Test input" labels={factorInputs.map(displayNumber)} value={input} select={setInput} />
      <output className={output}>
        <span className="block">{'x = ' + displayNumber(x) + ' · Original denominator = ' + displayNumber(originalDenominator)}</span>
        {compare && <span className="block">
          {'Original: ' + fractionValue(factoredValue(top, x), originalDenominator) +
            ' · Simplified formula: ' + fractionValue(factoredValue(simplifiedTop, x), simplifiedDenominator)}
        </span>}
        <span className="block">{originalDenominator === 0 ? 'This input is excluded.' : 'This input is allowed.'}</span>
      </output>
    </figure>
  );
}

const lcdCases = [
  { label: 'Distinct factors', left: { numerator: [2], zeros: [1] }, right: { numerator: [3], zeros: [-2] } },
  { label: 'Repeated factor', left: { numerator: [1, 1], zeros: [2, 2] }, right: { numerator: [2], zeros: [2] } },
  { label: 'Same denominator', left: { numerator: [1, 3], zeros: [-1] }, right: { numerator: [2, -1], zeros: [-1] } },
];

function valueAt({ numerator, zeros }: FractionExpression, x: number) {
  return fractionValue(evaluatePolynomial(numerator, x), factoredValue(zeros, x));
}

function LcdExample() {
  const [choice, setChoice] = useState(0);
  const [operation, setOperation] = useState(0);
  const { left, right } = lcdCases[choice];
  const subtract = operation === 1;
  const symbol = subtract ? ' − ' : ' + ';
  const zeros = [...left.zeros, ...removeFactors(right.zeros, left.zeros)];
  const scaledLeft = multiplyPolynomials(left.numerator, fromFactors(removeFactors(zeros, left.zeros)));
  const scaledRight = multiplyPolynomials(right.numerator, fromFactors(removeFactors(zeros, right.zeros)));
  const numerator = combinePolynomials(scaledLeft, scaledRight, subtract ? -1 : 1);
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose two fractions and an operation. Compare how their numerators are rewritten and combined.</figcaption>
      <Choices label="Denominator pattern" labels={lcdCases.map(caseData => caseData.label)} value={choice} select={setChoice} />
      <Choices label="Operation" labels={['Add', 'Subtract']} value={operation} select={setOperation} />
      <p className={equationText}>{fractionText(left) + symbol + fractionText(right)}</p>
      <dl className="mt-3 space-y-2 text-sm text-slate-700">
        <div><dt className="font-semibold">Original exclusions</dt><dd>{exclusionText(zeros)}</dd></div>
        <div><dt className="font-semibold">Least common denominator</dt><dd>{factoredText(zeros)}</dd></div>
        <div><dt className="font-semibold">Numerators over the LCD</dt>
          <dd>{'(' + polynomialText(scaledLeft) + ')' + symbol + '(' + polynomialText(scaledRight) + ')'}</dd>
        </div>
      </dl>
      <output className={output}>
        <span className="block">{fractionText({ numerator, zeros })}</span>
        <span className="block">{'At x = 0, (' + valueAt(left, 0) + ')' + symbol + '(' + valueAt(right, 0) + ') = ' + valueAt({ numerator, zeros }, 0)}</span>
      </output>
    </figure>
  );
}

type GuidedName = keyof typeof rationalExpressionCases;

function GuidedExample({ example }: { example: GuidedName }) {
  const [choice, setChoice] = useState(0);
  const [step, setStep] = useState(0);
  const cases = rationalExpressionCases[example];
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose an example and reveal each step. Start with the original restrictions.</figcaption>
      <Choices label="Expression" labels={cases.map(caseData => caseData.expression)}
        value={choice} select={index => { setChoice(index); setStep(0); }} />
      <Choices label="Solution step" labels={['1. Restrictions', '2. Rewrite', '3. Simplify', '4. Check']} value={step} select={setStep} />
      <output className={output}>{cases[choice].steps[step]}</output>
    </figure>
  );
}

export function RationalExpressionExample({ example }: { example: RationalExpressionExampleName }) {
  switch (example) {
    case 'domain': return <DomainExample key={example} compare={false} />;
    case 'cancel': return <DomainExample key={example} compare />;
    case 'lcd': return <LcdExample />;
    default: return <GuidedExample key={example} example={example} />;
  }
}

