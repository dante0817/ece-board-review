import React, { useState } from 'react';
import type { LinearEquationExampleName } from '../../domain/learn/lessonTypes';
import { linearEquationCases, rearrangementCases } from '../../data/lessons/linearEquationExamples';
import {
  displayNumber, evaluateRational, polynomialText, rationalText, reduceRational,
} from '../../data/lessons/polynomialExamples';

const panel = 'rounded-xl border border-slate-200 bg-white p-3 sm:p-5';
const caption = 'text-sm leading-relaxed text-slate-700';
const output = 'mt-3 block rounded-lg bg-slate-50 p-3 text-center text-sm font-semibold text-slate-800';
const equationStyle = 'mt-2 text-center text-sm font-semibold text-blue-900';
const choiceStyle = 'min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white';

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

const balanceCases = [
  { left: [5, -3], right: [2, 9] },
  { left: [2, 7], right: [5, 1] },
  { left: [4, 2], right: [1, 13] },
];

function equationText(left: readonly number[], right: readonly number[]) {
  return polynomialText(left) + ' = ' + polynomialText(right);
}

function BalanceExample() {
  const [example, setExample] = useState(0);
  const [step, setStep] = useState(0);
  const { left, right } = balanceCases[example];
  const [leftSlope, leftConstant] = left;
  const [rightSlope, rightConstant] = right;
  const coefficient = leftSlope - rightSlope;
  const constant = rightConstant - leftConstant;
  const solution = reduceRational(constant, coefficient);
  const original = equationText(left, right);
  const steps = [
    { operation: 'Start with the original equation.', equation: original },
    { operation: 'Subtract ' + polynomialText([rightSlope, 0]) + ' from both sides.',
      equation: equationText([coefficient, leftConstant], [rightConstant]) },
    { operation: (leftConstant < 0 ? 'Add ' : 'Subtract ') + Math.abs(leftConstant) + (leftConstant < 0 ? ' to both sides.' : ' from both sides.'),
      equation: equationText([coefficient, 0], [constant]) },
    { operation: 'Divide both sides by ' + displayNumber(coefficient) + '.',
      equation: 'x = ' + rationalText(solution) },
    { operation: 'Substitute x = ' + rationalText(solution) + ' in the original equation.',
      equation: 'Left side = ' + rationalText(evaluateRational(left, solution)) + ' · Right side = ' + rationalText(evaluateRational(right, solution)) },
  ];
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose an equation, then apply the same operation to both sides at each step.</figcaption>
      <Choices label="Equation" labels={balanceCases.map(caseData => equationText(caseData.left, caseData.right))}
        value={example} select={index => { setExample(index); setStep(0); }} />
      <Choices label="Balance step" labels={['Start', 'Collect x terms', 'Remove constant', 'Divide', 'Check']} value={step} select={setStep} />
      <output className={output}>
        <span className="block">{steps[step].operation}</span>
        <span className="block">{steps[step].equation}</span>
      </output>
    </figure>
  );
}

function FormulaExample() {
  const [formula, setFormula] = useState(0);
  const [target, setTarget] = useState(0);
  const selected = rearrangementCases[formula].targets[target];
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose a formula, then choose which variable to isolate. Compare the operation and its conditions for each target.</figcaption>
      <Choices label="Formula" labels={rearrangementCases.map(item => item.expression)}
        value={formula} select={index => { setFormula(index); setTarget(0); }} />
      <Choices label="Target variable" labels={rearrangementCases[formula].targets.map(item => item.variable)}
        value={target} select={setTarget} />
      <output className={output}>
        <span className="block">{selected.operation}</span>
        <span className="my-1 block text-blue-900">{selected.result}</span>
        <span className="block">{selected.check}</span>
      </output>
    </figure>
  );
}

const coefficients = [-2, 0, 3];
const constants = [0, 6];

function ParameterExample() {
  const [coefficient, setCoefficient] = useState(0);
  const [constant, setConstant] = useState(1);
  const k = coefficients[coefficient];
  const b = constants[constant];
  const equation = displayNumber(k) + ' · x = ' + b;
  let result: string;
  if (k === 0) {
    result = b === 0 ? 'Every real x is a solution. The equation reduces to 0 = 0.'
      : 'No solution. The equation reduces to the false statement 0 = ' + b + '.';
  } else {
    result = 'One solution: x = ' + rationalText(reduceRational(b, k)) + '. Divide both sides by ' + displayNumber(k) + '.';
  }
  return (
    <figure className={panel}>
      <figcaption className={caption}>Set the coefficient and the right side of kx = b. Try k = 0 with both possible right sides.</figcaption>
      <Choices label="Coefficient k" labels={coefficients.map(value => 'k = ' + displayNumber(value))} value={coefficient} select={setCoefficient} />
      <Choices label="Right side b" labels={constants.map(value => 'b = ' + value)} value={constant} select={setConstant} />
      <p className={equationStyle}>{equation}</p>
      <output className={output}>{result}</output>
    </figure>
  );
}

type GuidedName = keyof typeof linearEquationCases;

function GuidedExample({ example }: { example: GuidedName }) {
  const [choice, setChoice] = useState(0);
  const [step, setStep] = useState(0);
  const cases = linearEquationCases[example];
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose an example and step through the setup, rewrite, result, and check.</figcaption>
      <Choices label="Example" labels={cases.map(item => item.expression)}
        value={choice} select={index => { setChoice(index); setStep(0); }} />
      <Choices label="Solution step" labels={['1. Setup', '2. Rewrite', '3. Result', '4. Check']} value={step} select={setStep} />
      <output className={output}>{cases[choice].steps[step]}</output>
    </figure>
  );
}

export function LinearEquationExample({ example }: { example: LinearEquationExampleName }) {
  switch (example) {
    case 'balance': return <BalanceExample />;
    case 'isolate': return <FormulaExample />;
    case 'degenerate': return <ParameterExample />;
    default: return <GuidedExample key={example} example={example} />;
  }
}

