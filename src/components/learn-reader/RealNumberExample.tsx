import React, { useState } from 'react';
import type { RealNumberExampleName } from '../../domain/learn/lessonTypes';
import { LearnNumberLine } from './LearnNumberLine';
import { decimalExpansion } from '../../data/lessons/numberRepresentations';
import { displayNumber, rationalText, reduceRational } from '../../data/lessons/polynomialExamples';

const panel = 'rounded-xl border border-slate-200 bg-white p-3 sm:p-5';
const caption = 'text-sm leading-relaxed text-slate-700';
const output = 'mt-3 block rounded-lg bg-slate-50 p-3 text-center text-sm font-semibold text-slate-800';
const choiceStyle = 'min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white';
const numberLabel = (value: number) => displayNumber(Number(value.toFixed(3)));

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

const setNames = ['Natural numbers', 'Whole numbers', 'Integers', 'Rational numbers', 'Irrational numbers'];

const classificationCases = [
  { value: '5', set: 0, clue: 'The value is a positive counting number.' },
  { value: '0', set: 1, clue: 'The natural numbers start at 1 in this course. Look for the next set in the nesting.' },
  { value: '−12/3', set: 2, clue: 'Reduce the fraction to −4 first.' },
  { value: '7/4', set: 3, clue: 'It is a quotient of integers and its value is between 1 and 2.' },
  { value: '0.2(7)', set: 3, clue: 'The digits in parentheses repeat forever.' },
  { value: 'π', set: 4, clue: 'This value has a nonterminating, nonrepeating decimal expansion.' },
];

const radicalCases = [
  { value: '√36', set: 0, clue: 'The principal square root equals 6.' },
  { value: '−√25', set: 2, clue: 'First find the principal square root, then apply the minus sign outside it.' },
  { value: '√(4/9)', set: 3, clue: 'The numerator and denominator are both perfect squares.' },
  { value: '√12', set: 4, clue: 'The radicand 12 is a positive integer between 3² and 4².' },
  { value: '√2/2', set: 4, clue: 'If this were rational, multiplying it by 2 would make √2 rational.' },
];

function ClassificationExample({ radical }: { radical: boolean }) {
  const [choice, setChoice] = useState(0);
  const [answer, setAnswer] = useState(-1);
  const cases = radical ? radicalCases : classificationCases;
  const { value, set, clue } = cases[choice];
  const correct = answer === set;
  const memberships = set === 4 ? ['Irrational numbers'] : setNames.slice(set, 4);
  return (
    <figure className={panel}>
      <figcaption className={caption}>
        {radical ? 'Simplify the radical if possible, then choose the smallest listed set that contains its value.'
          : 'Choose a value, then choose the smallest listed set that contains it. Natural numbers start at 1 here.'}
      </figcaption>
      <Choices label="Value to classify" labels={cases.map(item => item.value)}
        value={choice} select={index => { setChoice(index); setAnswer(-1); }} />
      <Choices label="Smallest number set" labels={setNames} value={answer} select={setAnswer} />
      <output className={output}>
        {answer < 0 ? 'Choose the smallest set for ' + value + '.' : correct ? <>
          <span className="block">{'Correct. Smallest set: ' + setNames[set] + '.'}</span>
          <span className="block">{'All memberships: ' + [...memberships, 'Real numbers'].join(', ') + '.'}</span>
        </> : 'Try again. ' + clue}
      </output>
    </figure>
  );
}


const fractionCases: [number, number][] = [[1, 8], [7, 12], [-5, 6], [6, 15]];

function DecimalExample() {
  const [choice, setChoice] = useState(0);
  const [step, setStep] = useState(0);
  const [numerator, denominator] = reduceRational(...fractionCases[choice]);
  const decimal = decimalExpansion(numerator, denominator);
  return (
    <figure className={panel}>
      <figcaption className={caption}>Reduce a fraction, then reveal its exact decimal. Parentheses enclose the recurring digit block.</figcaption>
      <Choices label="Fraction" labels={fractionCases.map(rationalText)} value={choice} select={index => { setChoice(index); setStep(0); }} />
      <Choices label="Representation" labels={['Reduced fraction', 'Decimal expansion']} value={step} select={setStep} />
      <output className={output}>
        {step === 0
          ? 'Reduced fraction = ' + rationalText([numerator, denominator]) + '. Denominator = ' + denominator + '.'
          : decimal.text + ' · ' + (decimal.repeats ? 'Eventually repeating decimal.' : 'Terminating decimal.')}
      </output>
    </figure>
  );
}


const integerTicks = [-3, -2, -1, 0, 1, 2, 3];
const locations = [
  { text: '−√2', value: -Math.sqrt(2), approximate: true },
  { text: '−1', value: -1 },
  { text: '−3/4', value: -0.75 },
  { text: '0', value: 0 },
  { text: '1/2', value: 0.5 },
  { text: '√2', value: Math.sqrt(2), approximate: true },
  { text: '5/2', value: 2.5 },
];

function LocationExample() {
  const [choice, setChoice] = useState(0);
  const { text, value, approximate } = locations[choice];
  const description = Number.isInteger(value) ? 'At the integer tick ' + numberLabel(value) + '.'
    : 'Between ' + numberLabel(Math.floor(value)) + ' and ' + numberLabel(Math.ceil(value)) + '.';
  return (
    <figure className={panel}>
      <figcaption className={caption}>Select a value to mark it on the number line. Values increase from left to right.</figcaption>
      <Choices label="Locate value" labels={locations.map(item => item.text)} value={choice} select={setChoice} />
      <LearnNumberLine ticks={integerTicks} points={[{ value, label: text }]} label={'Number line showing ' + text + '. ' + description} />
      <output className={output}>{(approximate ? text + ' ≈ ' + numberLabel(value) + ' · ' : '') + description}</output>
    </figure>
  );
}

const comparisonValues = [
  { text: '−5/4', value: -1.25 }, { text: '−1.2', value: -1.2 },
  { text: '3/4', value: 0.75 }, { text: '0.75', value: 0.75 },
  { text: '1.4', value: 1.4 }, { text: '√2', value: Math.sqrt(2) },
];

function CompareExample() {
  const [left, setLeft] = useState(0);
  const [right, setRight] = useState(1);
  const a = comparisonValues[left], b = comparisonValues[right];
  const comparison = a.value === b.value ? ' = ' : a.value < b.value ? ' < ' : ' > ';
  const explanation = a.value === b.value ? 'A and B share the same point.'
    : a.value < b.value ? 'A is to the left of B.' : 'A is to the right of B.';
  return (
    <figure className={panel}>
      <figcaption className={caption}>Pick values for A and B. Compare their positions, including values with different forms at the same point.</figcaption>
      <p className="text-center text-sm font-semibold text-blue-900">Value A</p>
      <Choices label="Value A" labels={comparisonValues.map(item => item.text)} value={left} select={setLeft} />
      <p className="text-center text-sm font-semibold text-teal-800">Value B</p>
      <Choices label="Value B" labels={comparisonValues.map(item => item.text)} value={right} select={setRight} />
      <LearnNumberLine ticks={integerTicks} points={[{ value: a.value, label: 'A', lane: 'above' }, { value: b.value, label: 'B', lane: 'below' }]}
        label={'Number line comparing A = ' + a.text + ' and B = ' + b.text + '. ' + explanation} />
      <output className={output}>{a.text + comparison + b.text + ' · ' + explanation}</output>
    </figure>
  );
}

const referencePoints = [-2, 0, 2];

function DistanceExample() {
  const [point, setPoint] = useState(0);
  const [reference, setReference] = useState(1);
  const a = integerTicks[point], b = referencePoints[reference];
  const distance = Math.abs(a - b);
  const difference = displayNumber(a) + ' − ' + (b < 0 ? '(' + displayNumber(b) + ')' : b);
  return (
    <figure className={panel}>
      <figcaption className={caption}>Move both endpoints. The shaded segment represents their distance. Putting B at zero gives the absolute value of A.</figcaption>
      <Choices label="Point A" labels={integerTicks.map(x => 'A = ' + displayNumber(x))} value={point} select={setPoint} />
      <Choices label="Reference point B" labels={referencePoints.map(x => 'B = ' + displayNumber(x))} value={reference} select={setReference} />
      <LearnNumberLine ticks={integerTicks} points={[{ value: a, label: 'A', lane: 'above' }, { value: b, label: 'B', lane: 'below' }]}
        segment={[a, b]} label={'Distance on a number line from ' + displayNumber(a) + ' to ' + displayNumber(b) + ' is ' + distance} />
      <output className={output}>
        <span className="block">{'Distance |' + difference + '| = ' + distance}</span>
        <span className="block">{'Opposite of A = ' + displayNumber(-a) + ' · |A| = ' + Math.abs(a)}</span>
      </output>
    </figure>
  );
}

const closureCases = [
  { label: 'Whole numbers · subtract', sample: '2 − 5 = −3', result: 'Not closed. The result −3 is outside the whole numbers.' },
  { label: 'Integers · add', sample: '−4 + 7 = 3', result: 'Closed. Adding any two integers gives another integer.' },
  { label: 'Integers · divide', sample: '1 ÷ 2 = 1/2', result: 'Not closed. This quotient of integers is outside the integers.' },
  { label: 'Rationals · divide', sample: '(1/2) ÷ (3/4) = 2/3', result: 'Closed for nonzero divisors. Dividing rational numbers can be rewritten as multiplying by a rational reciprocal.' },
  { label: 'Rationals · take square root', sample: '√2 is irrational', result: 'Not closed. The nonnegative rational input 2 has an irrational square root.' },
  { label: 'Reals · divide by zero', sample: '4 ÷ 0 is undefined', result: 'Undefined. Division by zero has no real value.' },
];

function ClosureExample() {
  const [choice, setChoice] = useState(0);
  const { sample, result } = closureCases[choice];
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose a set and operation. Look for a rule that holds for every admitted input or a counterexample that leaves the set.</figcaption>
      <Choices label="Set and operation" labels={closureCases.map(item => item.label)} value={choice} select={setChoice} />
      <output className={output}><span className="block">{sample}</span><span className="block">{result}</span></output>
    </figure>
  );
}

const boundValues = [
  { text: '√2', value: Math.sqrt(2) },
  { text: '√5', value: Math.sqrt(5) },
  { text: '−√3', value: -Math.sqrt(3) },
];

function BoundsExample() {
  const [choice, setChoice] = useState(0);
  const [precision, setPrecision] = useState(0);
  const { text, value } = boundValues[choice];
  const scale = 10 ** precision;
  const lowerIndex = Math.floor(value * scale);
  const lower = lowerIndex / scale, upper = (lowerIndex + 1) / scale;
  const ticks = [-1, 0, 1, 2].map(offset => (lowerIndex + offset) / scale);
  const inequality = numberLabel(lower) + ' < ' + text + ' < ' + numberLabel(upper);
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose a value, then zoom from integer bounds to tenths or hundredths. The shaded interval contains the same exact value at every scale.</figcaption>
      <Choices label="Value to bound" labels={boundValues.map(item => item.text)} value={choice} select={setChoice} />
      <Choices label="Number-line scale" labels={['Units', 'Tenths', 'Hundredths']} value={precision} select={setPrecision} />
      <LearnNumberLine ticks={ticks} points={[{ value, label: text }]} segment={[lower, upper]} label={'Number line showing ' + inequality} />
      <output className={output}>{inequality}</output>
    </figure>
  );
}

export function RealNumberExample({ example }: { example: RealNumberExampleName }) {
  switch (example) {
    case 'sets': return <ClassificationExample radical={false} />;
    case 'irrational': return <ClassificationExample radical />;
    case 'decimals': return <DecimalExample />;
    case 'line': return <LocationExample />;
    case 'compare': return <CompareExample />;
    case 'distance': return <DistanceExample />;
    case 'closure': return <ClosureExample />;
    case 'bounds': return <BoundsExample />;
  }
}

