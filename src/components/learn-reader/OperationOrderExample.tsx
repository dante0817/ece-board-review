import React, { useState } from 'react';
import type { OperationOrderExampleName } from '../../domain/learn/lessonTypes';
import { operationTraces } from '../../data/lessons/operationOrderTraces';
import { displayNumber, evaluatePolynomial, rationalText, reduceRational, type Rational } from '../../data/lessons/polynomialExamples';

const panel = 'rounded-xl border border-slate-200 bg-white p-3 sm:p-5';
const caption = 'text-sm leading-relaxed text-slate-700';
const output = 'mt-3 block rounded-lg bg-slate-50 p-3 text-center text-sm font-semibold text-slate-800';
const equation = 'mt-2 text-center text-sm font-semibold text-blue-900';
const choicesLayout = 'my-3 flex flex-wrap justify-center gap-2';
const choiceStyle = 'min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white';

function Choices({ label, labels, value, select, showLabel = false }: {
  label: string; labels: readonly string[]; value: number; select: (index: number) => void; showLabel?: boolean;
}) {
  return (
    <div className={choicesLayout} role="group" aria-label={label}>
      {showLabel && <p className="w-full text-center text-sm font-semibold text-slate-700">{label}</p>}
      {labels.map((text, index) => (
        <button type="button" key={text} className={choiceStyle} aria-pressed={index === value} onClick={() => select(index)}>{text}</button>
      ))}
    </div>
  );
}

type TraceName = keyof typeof operationTraces;

function EvaluationExample({ example }: { example: TraceName }) {
  const [choice, setChoice] = useState(0);
  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState('');
  const traces = operationTraces[example];
  const trace = traces[choice];
  const current = trace.steps[step];

  const reset = () => {
    setStep(0);
    setFeedback('');
  };

  const apply = (index: number) => {
    if (index === current.correctIndex) {
      setStep(step + 1);
      setFeedback(current.reason);
    } else {
      setFeedback('Try again. ' + current.reason);
    }
  };

  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose an expression, then select the next operation. The current expression updates after each correct step.</figcaption>
      <Choices label="Expression" labels={traces.map(item => item.original)} value={choice} select={index => { setChoice(index); reset(); }} />
      <p className={equation}>
        {current ? 'Current expression: ' + current.expression : trace.original + ' = ' + trace.result}
      </p>
      {current && <div className={choicesLayout} role="group" aria-label="Next operation">
        <p className="w-full text-center text-sm font-semibold text-slate-700">Next operation</p>
        {current.choices.map((text, index) => <button type="button" key={text}
          className={choiceStyle} onClick={() => apply(index)}>{text}</button>)}
      </div>}
      <output className={output}>
        {current ? feedback || 'Choose the next operation.' : 'Result = ' + trace.result + '. ' + feedback}
      </output>
      {(step > 0 || feedback) && <button type="button" onClick={reset}
        className="mx-auto mt-2 block min-h-11 rounded-lg px-3 text-sm font-semibold text-blue-700 hover:bg-blue-50">Restart steps</button>}
    </figure>
  );
}

const operations = [
  { name: 'Add', symbol: '+', preserves: true },
  { name: 'Subtract', symbol: '−', preserves: false },
  { name: 'Multiply', symbol: '×', preserves: true },
  { name: 'Divide', symbol: '÷', preserves: false },
] as const;
type ArithmeticSymbol = typeof operations[number]['symbol'];

function calculate([a, b]: Rational, [c, d]: Rational, symbol: ArithmeticSymbol): Rational {
  switch (symbol) {
    case '+': return reduceRational(a * d + c * b, b * d);
    case '−': return reduceRational(a * d - c * b, b * d);
    case '×': return reduceRational(a * c, b * d);
    case '÷': return reduceRational(a * d, b * c);
  }
}

const propertyInputs = [[12, 3, 2], [18, 2, 3]];

function SwapGroupExample() {
  const [choice, setChoice] = useState(0);
  const [operation, setOperation] = useState(0);
  const [mode, setMode] = useState(0);
  const [a, b, c] = propertyInputs[choice];
  const { symbol, preserves } = operations[operation];
  const regroup = mode === 1;
  const connector = ' ' + symbol + ' ';
  const ab = calculate([a, 1], [b, 1], symbol);
  const original = regroup ? '(' + a + connector + b + ')' + connector + c : a + connector + b;
  const rewrite = regroup ? a + connector + '(' + b + connector + c + ')' : b + connector + a;
  const left = regroup ? calculate(ab, [c, 1], symbol) : ab;
  const right = regroup ? calculate([a, 1], calculate([b, 1], [c, 1], symbol), symbol) : calculate([b, 1], [a, 1], symbol);
  const law = regroup ? 'associative' : 'commutative';

  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose an operation. Swap operands to test commutativity, or change parentheses to test associativity.</figcaption>
      <Choices label="Operation" labels={operations.map(item => item.name)} value={operation} select={setOperation} showLabel />
      <Choices label="Change" labels={['Swap operands', 'Regroup']} value={mode} select={setMode} showLabel />
      <Choices label="Inputs" labels={propertyInputs.map(inputs => inputs.slice(0, regroup ? 3 : 2).join(', '))}
        value={choice} select={setChoice} showLabel />
      <output className={output}>
        <span className="block">{original + ' = ' + rationalText(left)}</span>
        <span className="block">{rewrite + ' = ' + rationalText(right)}</span>
        <span className="block">{preserves ? 'The values agree. This operation is ' + law + '.'
          : 'The values differ. This operation is not ' + law + ' in general.'}</span>
      </output>
    </figure>
  );
}

interface RewriteCase {
  original: string;
  valid: string;
  alternative: string;
  numerator: number[];
  alternativeNumerator: number[];
  denominator?: number;
  alternativeDenominator?: number;
  reason: string;
}

const distributionCases: RewriteCase[] = [
  {
    original: '3(x + 4)', valid: '3x + 12', alternative: '3x + 4', numerator: [3, 12], alternativeNumerator: [3, 4],
    reason: 'Multiply both x and 4 by 3.',
  },
  {
    original: '−2(x − 5)', valid: '−2x + 10', alternative: '−2x − 10', numerator: [-2, 10], alternativeNumerator: [-2, -10],
    reason: 'The product of −2 and −5 is positive 10.',
  },
  {
    original: '6x + 9', valid: '3(2x + 3)', alternative: '3(2x + 9)', numerator: [6, 9], alternativeNumerator: [6, 27],
    reason: 'Factoring out 3 divides both terms inside the new group by 3.',
  },
];

const counterexampleCases: RewriteCase[] = [
  {
    original: '(x + 2)²', valid: 'x² + 4x + 4', alternative: 'x² + 4', numerator: [1, 4, 4], alternativeNumerator: [1, 0, 4],
    reason: 'Expanding (x + 2)(x + 2) gives the cross term 4x.',
  },
  {
    original: '(x + 6)/3', valid: 'x/3 + 2', alternative: 'x + 2',
    numerator: [1, 6], denominator: 3, alternativeNumerator: [1, 2],
    reason: 'Dividing a sum by 3 divides each term by 3.',
  },
  {
    original: '4 − (x − 2)', valid: '6 − x', alternative: '2 − x', numerator: [-1, 6], alternativeNumerator: [-1, 2],
    reason: 'The minus sign changes both signs inside the group.',
  },
];
const testInputs = [-1, 0, 1, 2, 3];

function RewriteExample({ distribution }: { distribution: boolean }) {
  const [choice, setChoice] = useState(0);
  const [candidate, setCandidate] = useState(-1);
  const [input, setInput] = useState(1);
  const cases = distribution ? distributionCases : counterexampleCases;
  const current = cases[choice];
  const x = testInputs[input];
  const left = reduceRational(evaluatePolynomial(current.numerator, x), current.denominator ?? 1);
  const right = candidate === 0 ? left
    : reduceRational(evaluatePolynomial(current.alternativeNumerator, x), current.alternativeDenominator ?? 1);
  const matches = left[0] === right[0] && left[1] === right[1];
  const explanation = candidate === 0 ? 'Equivalent. ' + current.reason
    : matches ? 'The values match at this input, but the rewrite fails in general. Try another x.'
      : 'Counterexample. The two values differ. ' + current.reason;
  return (
    <figure className={panel}>
      <figcaption className={caption}>{distribution ? 'Choose an expression, then compare two rewrites. Test a value of x and check which rewrite follows the distributive law.'
        : 'Choose a rewrite and test different inputs. A single mismatch disproves equivalence.'}</figcaption>
      <Choices label="Original expression" labels={cases.map(item => item.original)} value={choice}
        select={index => { setChoice(index); setCandidate(-1); }} showLabel />
      <Choices label="Proposed rewrite" labels={[current.valid, current.alternative]} value={candidate} select={setCandidate} showLabel />
      <Choices label="Test input" labels={testInputs.map(value => 'x = ' + displayNumber(value))} value={input} select={setInput} showLabel />
      <output className={output}>
        {candidate === -1 ? 'Select a proposed rewrite to compare the two values.' : <>
          <span className="block">{'At x = ' + displayNumber(x) + ' · Original = ' + rationalText(left) + ' · Rewrite = ' + rationalText(right)}</span>
          <span className="block">{explanation}</span>
        </>}
      </output>
    </figure>
  );
}

const identityInputs = [-5, 0, 4];
const identityOperations = ['Add 0', 'Multiply by 1', 'Add the opposite', 'Multiply by the reciprocal'];

function IdentityExample() {
  const [input, setInput] = useState(0);
  const [operation, setOperation] = useState(0);
  const x = identityInputs[input];
  const xText = displayNumber(x);
  const opposite = displayNumber(-x);
  const results = [
    xText + ' + 0 = ' + xText + '. Zero is the additive identity.',
    xText + ' × 1 = ' + xText + '. One is the multiplicative identity.',
    xText + ' + (' + opposite + ') = 0. The sum with the additive inverse is 0.',
    x === 0 ? 'Zero has no multiplicative inverse. No product with zero can equal 1.'
      : xText + ' × (' + rationalText(reduceRational(1, x)) + ') = 1. The product with the multiplicative inverse is 1.',
  ];
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose a number and an operation. Compare what leaves the number unchanged with what produces an identity.</figcaption>
      <Choices label="Starting number" labels={identityInputs.map(displayNumber)} value={input} select={setInput} showLabel />
      <Choices label="Identity or inverse" labels={identityOperations} value={operation} select={setOperation} />
      <output className={output}>{results[operation]}</output>
    </figure>
  );
}

export function OperationOrderExample({ example }: { example: OperationOrderExampleName }) {
  switch (example) {
    case 'swap-group': return <SwapGroupExample />;
    case 'distribute': return <RewriteExample key={example} distribution />;
    case 'check-rewrite': return <RewriteExample key={example} distribution={false} />;
    case 'identity-inverse': return <IdentityExample />;
    default: return <EvaluationExample key={example} example={example} />;
  }
}

