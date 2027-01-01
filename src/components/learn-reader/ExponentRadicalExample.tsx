import React, { useState } from 'react';
import type { ExponentRadicalExampleName } from '../../domain/learn/lessonTypes';
import { exponentRadicalCases } from '../../data/lessons/exponentRadicalExamples';

const panel = 'rounded-xl border border-slate-200 bg-white p-3 sm:p-5';
const caption = 'text-sm leading-relaxed text-slate-700';
const output = 'mt-3 block rounded-lg bg-slate-50 p-3 text-center text-sm font-semibold text-slate-800';
const choiceStyle = 'min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white';
const numberText = (value: number) => String(value).replace('-', '−');
const superscript = (value: number) => numberText(value).replace(/[0-9−]/g, char => char === '−' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(char)]);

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

const powerPairs = [
  { base: 2, left: 4, right: 2 },
  { base: 3, left: 2, right: 4 },
  { base: 5, left: 3, right: 3 },
];

function CombineExample() {
  const [pair, setPair] = useState(0);
  const [operation, setOperation] = useState(0);
  const { base, left, right } = powerPairs[pair];
  const quotient = operation === 1;
  const symbol = quotient ? ' ÷ ' : ' × ';
  const exponent = quotient ? left - right : left + right;
  const value = exponent < 0 ? '1/' + base ** -exponent : String(base ** exponent);
  const starts = base + superscript(left) + symbol + base + superscript(right);
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose two powers of a common base and compare their product and quotient.</figcaption>
      <Choices label="Power pair" labels={powerPairs.map(p => p.base + superscript(p.left) + ' and ' + p.base + superscript(p.right))}
        value={pair} select={setPair} />
      <Choices label="Operation" labels={['Multiply', 'Divide']} value={operation} select={setOperation} />
      <p className="text-center text-sm text-slate-700">
        {quotient ? 'Subtract the exponent of the denominator.' : 'Add the exponents of the factors.'}
      </p>
      <output className={output}>
        <span className="block">{'New exponent: ' + left + (quotient ? ' − ' : ' + ') + right + ' = ' + numberText(exponent)}</span>
        <span className="block">{starts + ' = ' + base + superscript(exponent) + ' = ' + value}</span>
      </output>
    </figure>
  );
}

const extractionCases = [
  { radicand: 108, index: 2, factors: [4, 9, 16, 36] },
  { radicand: 200, index: 2, factors: [4, 16, 25, 100] },
  { radicand: -432, index: 3, factors: [-8, -27, -64, -216] },
];

function radical(index: number, radicand: number) {
  return (index === 2 ? '√' : '∛') + (radicand < 0 ? '(' + numberText(radicand) + ')' : radicand);
}

function ExtractionExample() {
  const [choice, setChoice] = useState(0);
  const [selection, setSelection] = useState(0);
  const { radicand, index, factors } = extractionCases[choice];
  const factor = factors[selection];
  const remainder = radicand / factor;
  const valid = Number.isInteger(remainder);
  const coefficient = index === 2 ? Math.sqrt(factor) : Math.round(Math.cbrt(factor));
  const reduced = valid && factor === factors[factors.length - 1];
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose a radical and try a perfect power. Look for the largest perfect-power factor in magnitude to finish in one step.</figcaption>
      <Choices label="Radical" labels={extractionCases.map(({ index, radicand }) => radical(index, radicand))}
        value={choice} select={value => { setChoice(value); setSelection(0); }} />
      <Choices label="Perfect power" labels={factors.map(numberText)} value={selection} select={setSelection} />
      <output className={output}>
        {valid ? <>
          <span className="block">{numberText(radicand) + ' = ' + numberText(factor) + ' × ' + remainder}</span>
          <span className="block">{radical(index, radicand) + ' = ' + numberText(coefficient) + radical(index, remainder)}</span>
          <span className="block">{reduced ? 'Fully simplified.' : 'The remaining radicand has another perfect-power factor.'}</span>
        </> : numberText(factor) + ' does not divide ' + numberText(radicand) + ' evenly. Choose a factor of the radicand.'}
      </output>
    </figure>
  );
}

const domainCases = [
  { expression: '√(x − 2)', rule: 'x ≥ 2' },
  { expression: '1/√(x − 2)', rule: 'x > 2' },
  { expression: '∛(x − 2)', rule: 'All real x' },
  { expression: '√((x − 2)²)', rule: 'All real x' },
];
const inputs = [-1, 1, 2, 3, 6];

function domainValue(choice: number, x: number) {
  const shifted = x - 2;
  if (choice === 3) return 'Value = |x − 2| = ' + Math.abs(shifted);
  if (choice === 2) {
    const root = Math.round(Math.cbrt(shifted));
    return 'Value = ' + (root ** 3 === shifted ? numberText(root) : radical(3, shifted));
  }
  if (shifted < 0) return 'Undefined over the reals. The radicand is negative.';
  if (shifted === 0 && choice === 1) return 'Undefined. The denominator is zero.';
  const root = Math.sqrt(shifted);
  const rootText = Number.isInteger(root) ? String(root) : radical(2, shifted);
  const value = choice === 0 || root === 1 ? rootText : '1/' + rootText;
  return 'Value = ' + value;
}

function DomainExample() {
  const [choice, setChoice] = useState(0);
  const [input, setInput] = useState(2);
  const x = inputs[input];
  return (
    <figure className={panel}>
      <figcaption className={caption}>Test the same input in different expressions and compare their domains.</figcaption>
      <Choices label="Expression" labels={domainCases.map(caseData => caseData.expression)} value={choice} select={setChoice} />
      <Choices label="Test input" labels={inputs.map(numberText)} value={input} select={setInput} />
      <output className={output}>
        <span className="block">{'Domain: ' + domainCases[choice].rule + ' · x = ' + numberText(x)}</span>
        <span className="block">{domainValue(choice, x)}</span>
      </output>
    </figure>
  );
}

type GuidedName = keyof typeof exponentRadicalCases;

function GuidedExample({ example }: { example: GuidedName }) {
  const [choice, setChoice] = useState(0);
  const [step, setStep] = useState(0);
  const cases = exponentRadicalCases[example];
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose an expression, then compare the rule, exact result, and check.</figcaption>
      <Choices label="Expression" labels={cases.map(caseData => caseData.expression)}
        value={choice} select={index => { setChoice(index); setStep(0); }} />
      <Choices label="Solution step" labels={['1. Rule', '2. Result', '3. Check']} value={step} select={setStep} />
      <output className={output}>{cases[choice].steps[step]}</output>
    </figure>
  );
}

export function ExponentRadicalExample({ example }: { example: ExponentRadicalExampleName }) {
  switch (example) {
    case 'combine': return <CombineExample />;
    case 'extract': return <ExtractionExample />;
    case 'domain': return <DomainExample />;
    default: return <GuidedExample key={example} example={example} />;
  }
}

