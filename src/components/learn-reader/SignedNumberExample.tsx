import React, { useState } from 'react';
import type { SignedNumberExampleName } from '../../domain/learn/lessonTypes';
import { decimalExpansion } from '../../data/lessons/numberRepresentations';
import { displayNumber, rationalText, reduceRational, type Rational } from '../../data/lessons/polynomialExamples';
import { LearnNumberLine } from './LearnNumberLine';

const panel = 'rounded-xl border border-slate-200 bg-white p-3 sm:p-5';
const caption = 'text-sm leading-relaxed text-slate-700';
const output = 'mt-3 block rounded-lg bg-slate-50 p-3 text-center text-sm font-semibold text-slate-800';
const equation = 'mt-2 text-center text-sm font-semibold text-blue-900';
const choiceStyle = 'min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white';
const grouped = (value: string) => value.startsWith('−') ? '(' + value + ')' : value;

function Choices({ label, labels, value, select, showLabel = false }: {
  label: string; labels: readonly string[]; value: number; select: (index: number) => void; showLabel?: boolean;
}) {
  return (
    <div className="my-3 flex flex-wrap justify-center gap-2" role="group" aria-label={label}>
      {showLabel && <p className="w-full text-center text-sm font-semibold text-slate-700">{label}</p>}
      {labels.map((text, index) => (
        <button type="button" key={text} className={choiceStyle} aria-pressed={index === value} onClick={() => select(index)}>{text}</button>
      ))}
    </div>
  );
}

function SignSumExample() {
  const firstValues = [-4, -2, 0, 3];
  const secondValues = [-3, -1, 0, 2];
  const [first, setFirst] = useState(0);
  const [second, setSecond] = useState(0);
  const [operation, setOperation] = useState(0);
  const a = firstValues[first], b = secondValues[second];
  const change = operation === 0 ? b : -b;
  const result = a + change;
  const expression = displayNumber(a) + (operation === 0 ? ' + ' : ' − ') + grouped(displayNumber(b));
  const movement = change === 0 ? 'Stay at the starting point.'
    : 'Move ' + Math.abs(change) + (Math.abs(change) === 1 ? ' unit ' : ' units ') + (change < 0 ? 'left.' : 'right.');
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose a starting number and an operation. Subtraction uses the opposite of the second number.</figcaption>
      <Choices showLabel label="Starting number" labels={firstValues.map(displayNumber)} value={first} select={setFirst} />
      <Choices showLabel label="Second number" labels={secondValues.map(displayNumber)} value={second} select={setSecond} />
      <Choices label="Operation" labels={['Add', 'Subtract']} value={operation} select={setOperation} />
      <LearnNumberLine ticks={[-8, -6, -4, -2, 0, 2, 4, 6, 8]} segment={[a, result]}
        label={'Start at ' + displayNumber(a) + '. ' + movement + ' End at ' + displayNumber(result) + '.'}
        points={[{ value: a, label: 'Start', lane: 'above' }, { value: result, label: 'Result', lane: 'below' }]} />
      <output className={output}>
        <span className="block">{expression + ' = ' + displayNumber(result)}</span>
        <span className="block">{operation === 1 && 'Add the opposite ' + displayNumber(change) + '. '}{movement}</span>
      </output>
    </figure>
  );
}

function SignProductExample() {
  const firstValues = [-12, 0, 12];
  const secondValues = [-3, 0, 3];
  const [first, setFirst] = useState(0);
  const [second, setSecond] = useState(0);
  const [operation, setOperation] = useState(0);
  const a = firstValues[first], b = secondValues[second];
  const multiply = operation === 0;
  const expression = displayNumber(a) + (multiply ? ' × ' : ' ÷ ') + grouped(displayNumber(b));
  const defined = multiply || b !== 0;
  const result = defined ? (multiply ? a * b : a / b) : 0;
  const explanation = !defined ? 'Division by zero is undefined.'
    : result === 0 ? (multiply ? 'A factor is zero.' : 'The dividend is zero and the divisor is nonzero.')
    : result > 0 ? 'Matching signs give a positive result.' : 'Opposite signs give a negative result.';
  return (
    <figure className={panel}>
      <figcaption className={caption}>Test matching signs, opposite signs, and zero. Compare what happens when zero is a factor or a divisor.</figcaption>
      <Choices showLabel label="First number" labels={firstValues.map(displayNumber)} value={first} select={setFirst} />
      <Choices showLabel label="Second number" labels={secondValues.map(displayNumber)} value={second} select={setSecond} />
      <Choices label="Operation" labels={['Multiply', 'Divide']} value={operation} select={setOperation} />
      <output className={output}>
        <span className="block">{defined ? expression + ' = ' + displayNumber(result) : expression + ' is undefined.'}</span>
        <span className="block">{explanation}</span>
      </output>
    </figure>
  );
}

const reduceCases: Rational[] = [[18, 24], [-21, 35], [9, -12], [0, 6]];

function ReduceExample() {
  const [choice, setChoice] = useState(0);
  const [step, setStep] = useState(0);
  const [top, bottom] = reduceCases[choice];
  const denominator = Math.abs(bottom);
  const numerator = top * Math.sign(bottom);
  const simplified = reduceRational(numerator, denominator);
  const factor = denominator / simplified[1];
  return (
    <figure className={panel}>
      <figcaption className={caption}>Normalize the sign so the denominator is positive, then divide both parts by their greatest common factor.</figcaption>
      <Choices label="Fraction" labels={reduceCases.map(([n, d]) => displayNumber(n) + '/' + grouped(displayNumber(d)))}
        value={choice} select={index => { setChoice(index); setStep(0); }} />
      <Choices label="Reduction step" labels={['Normalize sign', 'Reduce']} value={step} select={setStep} />
      <output className={output}>
        {step === 0 ? 'With a positive denominator: ' + rationalText([numerator, denominator]) + '.'
          : 'Divide both parts by ' + factor + '. Lowest terms: ' + rationalText(simplified) + '.'}
      </output>
    </figure>
  );
}

const fractionPairs: [Rational, Rational][] = [
  [[-3, 4], [5, 6]], [[5, 12], [-1, 8]], [[-2, 3], [-1, 6]], [[2, 5], [0, 1]],
];

function FractionOperationExample({ product }: { product: boolean }) {
  const [choice, setChoice] = useState(0);
  const [operation, setOperation] = useState(0);
  const [left, right] = fractionPairs[choice];
  const [a, b] = left, [c, d] = right;
  const secondOperation = operation === 1;
  const symbol = product ? (secondOperation ? ' ÷ ' : ' × ') : (secondOperation ? ' − ' : ' + ');
  const original = rationalText(left) + symbol + grouped(rationalText(right));
  let steps: string;
  let result: string;
  if (product) {
    if (secondOperation && c === 0) {
      steps = 'The divisor is zero and has no reciprocal.';
      result = 'Undefined.';
    } else {
      const factor = secondOperation ? reduceRational(d, c) : right;
      steps = secondOperation ? 'Multiply by the reciprocal ' + rationalText(factor) + '.'
        : 'Multiply the numerators and multiply the denominators.';
      result = 'Result = ' + rationalText(reduceRational(a * factor[0], b * factor[1])) + '.';
    }
  } else {
    const [leftScale] = reduceRational(b, d);
    const lcd = leftScale * d;
    const leftNumerator = a * (lcd / b), rightNumerator = c * (lcd / d);
    steps = 'LCD = ' + lcd + ' · ' + rationalText([leftNumerator, lcd]) + symbol + grouped(rationalText([rightNumerator, lcd]));
    result = 'Result = ' + rationalText(reduceRational(leftNumerator + (secondOperation ? -rightNumerator : rightNumerator), lcd)) + '.';
  }
  return (
    <figure className={panel}>
      <figcaption className={caption}>{product ? 'Choose two fractions, then multiply or divide. In division, only the second fraction is inverted.'
        : 'Choose two fractions and an operation. Rewrite them over the least common denominator before combining the numerators.'}</figcaption>
      <Choices label="Fraction pair" labels={fractionPairs.map(([left, right]) => rationalText(left) + ' and ' + rationalText(right))}
        value={choice} select={setChoice} />
      <Choices label="Operation" labels={product ? ['Multiply', 'Divide'] : ['Add', 'Subtract']} value={operation} select={setOperation} />
      <p className={equation}>{original}</p>
      <output className={output}><span className="block">{steps}</span><span className="block">{result}</span></output>
    </figure>
  );
}

// Store the coefficient and decimal place count so all arithmetic uses integers.
type Decimal = readonly [units: number, places: number];

function decimalText([units, places]: Decimal) {
  if (places === 0) return displayNumber(units);
  const digits = String(Math.abs(units)).padStart(places + 1, '0');
  return (units < 0 ? '−' : '') + digits.slice(0, -places) + '.' + digits.slice(-places);
}

const decimalSums: [Decimal, Decimal][] = [
  [[54, 1], [-275, 2]], [[-48, 1], [235, 2]], [[9, 2], [7, 1]],
];

function DecimalSumExample() {
  const [choice, setChoice] = useState(0);
  const [operation, setOperation] = useState(0);
  const [left, right] = decimalSums[choice];
  const places = Math.max(left[1], right[1]);
  const leftUnits = left[0] * 10 ** (places - left[1]), rightUnits = right[0] * 10 ** (places - right[1]);
  const result = leftUnits + (operation === 0 ? rightUnits : -rightUnits);
  const symbol = operation === 0 ? '+' : '−';
  return (
    <figure className={panel}>
      <figcaption className={caption}>Align the decimal points by writing both numbers to the same place. The zeros added to the right leave the values unchanged.</figcaption>
      <Choices label="Decimal pair" labels={decimalSums.map(([a, b]) => decimalText(a) + ' and ' + decimalText(b))}
        value={choice} select={setChoice} />
      <Choices label="Operation" labels={['Add', 'Subtract']} value={operation} select={setOperation} />
      <div role="group" aria-label="Aligned decimal places" className="mx-auto w-fit rounded-lg bg-blue-50 px-4 py-3 font-mono text-base text-blue-950">
        <div className="grid grid-cols-[1.5rem_1fr]">
          <span aria-hidden="true" /><span className="text-right">{decimalText([leftUnits, places])}</span>
          <span>{symbol}</span><span className="text-right">{decimalText([rightUnits, places])}</span>
        </div>
      </div>
      <output className={output}>
        {decimalText(left) + ' ' + symbol + ' ' + grouped(decimalText(right)) + ' = ' + decimalText([result, places])}
      </output>
    </figure>
  );
}

const decimalProducts: [Decimal, Decimal][] = [
  [[-126, 2], [3, 1]], [[24, 2], [5, 1]], [[2, 1], [-4, 2]], [[135, 2], [0, 1]],
];

function DecimalProductExample() {
  const [choice, setChoice] = useState(0);
  const [operation, setOperation] = useState(0);
  const [left, right] = decimalProducts[choice];
  const multiply = operation === 0;
  const [a, aPlaces] = left, [b, bPlaces] = right;
  const expression = decimalText(left) + (multiply ? ' × ' : ' ÷ ') + grouped(decimalText(right));
  let calculation: string;
  let result: string;
  if (multiply) {
    const places = aPlaces + bPlaces;
    calculation = 'Integer product: ' + displayNumber(a * b) + ' · Decimal places: ' + aPlaces + ' + ' + bPlaces + ' = ' + places + '.';
    result = 'Place the decimal point: ' + decimalText([a * b, places]) + '.';
  } else if (b === 0) {
    calculation = 'The divisor is zero. Scaling it would still give zero.';
    result = 'Undefined.';
  } else {
    const remainingPlaces = Math.max(0, aPlaces - bPlaces);
    const scaledDividend = a * 10 ** Math.max(0, bPlaces - aPlaces);
    calculation = 'Multiply both operands by ' + 10 ** bPlaces + ': ' +
      decimalText([scaledDividend, remainingPlaces]) + ' ÷ ' + grouped(displayNumber(b)) + '.';
    result = 'Result = ' + decimalExpansion(...reduceRational(scaledDividend, 10 ** remainingPlaces * b)).text + '.';
  }
  return (
    <figure className={panel}>
      <figcaption className={caption}>Compare how place value works in multiplication and division. In division, scale both operands by the same amount.</figcaption>
      <Choices label="Decimal pair" labels={decimalProducts.map(([a, b]) => decimalText(a) + ' and ' + decimalText(b))}
        value={choice} select={setChoice} />
      <Choices label="Operation" labels={['Multiply', 'Divide']} value={operation} select={setOperation} />
      <p className={equation}>{expression}</p>
      <output className={output}><span className="block">{calculation}</span><span className="block">{result}</span></output>
    </figure>
  );
}

const toFractionValues: Decimal[] = [[-375, 3], [125, 2], [40, 2]];
const toDecimalValues: Rational[] = [[-7, 8], [3, 20], [-9, 40]];

function ConvertExample() {
  const [direction, setDirection] = useState(0);
  const [choice, setChoice] = useState(0);
  const toFraction = direction === 0;
  const [units, places] = toFractionValues[choice];
  const fraction = toDecimalValues[choice];
  const conversion = toFraction
    ? decimalText([units, places]) + ' = ' + rationalText([units, 10 ** places]) + ' = ' + rationalText(reduceRational(units, 10 ** places))
    : rationalText(fraction) + ' = ' + decimalExpansion(...fraction).text;
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose a conversion direction. The fraction and decimal are exact representations of the same number.</figcaption>
      <Choices label="Conversion direction" labels={['Decimal to fraction', 'Fraction to decimal']} value={direction}
        select={index => { setDirection(index); setChoice(0); }} />
      <Choices label="Value" labels={toFraction ? toFractionValues.map(decimalText) : toDecimalValues.map(rationalText)}
        value={choice} select={setChoice} />
      <output className={output}>{conversion}</output>
    </figure>
  );
}

export function SignedNumberExample({ example }: { example: SignedNumberExampleName }) {
  switch (example) {
    case 'sign-add': return <SignSumExample />;
    case 'sign-product': return <SignProductExample />;
    case 'reduce': return <ReduceExample />;
    case 'fraction-sum': return <FractionOperationExample key={example} product={false} />;
    case 'fraction-product': return <FractionOperationExample key={example} product />;
    case 'decimal-sum': return <DecimalSumExample />;
    case 'decimal-product': return <DecimalProductExample />;
    case 'convert': return <ConvertExample />;
  }
}

