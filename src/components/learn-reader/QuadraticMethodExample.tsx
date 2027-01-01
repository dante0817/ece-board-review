import React, { useState } from 'react';
import type { QuadraticMethodExampleName } from '../../domain/learn/lessonTypes';
import { expandFactors, productLabel } from '../../data/lessons/factoringExamples';
import { displayNumber, polynomialText, rationalText, reduceRational, type Polynomial, type Rational } from '../../data/lessons/polynomialExamples';
import { exactQuadraticRoots } from '../../data/lessons/quadraticRoots';

const panel = 'rounded-xl border border-slate-200 bg-white p-3 sm:p-5';
const caption = 'text-sm leading-relaxed text-slate-700';
const equation = 'mt-3 text-base font-semibold text-blue-900';
const output = 'mt-3 block space-y-1 rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-800';
const choiceStyle = 'min-h-11 max-w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white';

function Choices({ label, labels, value, select }: {
  label: string; labels: readonly string[]; value: number; select: (index: number) => void;
}) {
  return (
    <div className="my-3 flex flex-wrap gap-2" role="group" aria-label={label}>
      <p className="w-full text-sm font-semibold text-slate-700">{label}</p>
      {labels.map((text, index) => (
        <button key={text} type="button" className={choiceStyle} aria-pressed={value === index}
          onClick={() => select(index)}>{text}</button>
      ))}
    </div>
  );
}

const standardFormCases = [
  { left: [2, 0, 5], right: [0, 1, 5] },
  { left: [1, -4, 0], right: [3, -4, -6] },
  { left: [4, 2, 1], right: [4, -1, 7] },
  { left: [-2, 3, 4], right: [-2, 3, 1] },
] as const;

function coefficientText([a, b, c]: Polynomial) {
  return `a = ${displayNumber(a)}, b = ${displayNumber(b)}, c = ${displayNumber(c)}`;
}

function StandardForm() {
  const [caseIndex, setCaseIndex] = useState(0);
  const [rewriteChoice, setRewriteChoice] = useState(-1);
  const [coefficientChoice, setCoefficientChoice] = useState(-1);
  const { left, right } = standardFormCases[caseIndex];
  const difference = left.map((coefficient, index) => coefficient - right[index]);
  const [a, b, c] = difference;
  const rewriteIndex = caseIndex % 3;
  const rewriteOptions: Polynomial[] = [left, left.map((coefficient, index) => coefficient + right[index])];
  rewriteOptions.splice(rewriteIndex, 0, difference);
  const coefficientIndex = (caseIndex + 1) % 3;
  const coefficientOptions: Polynomial[] = [left, [a, -b, -c]];
  coefficientOptions.splice(coefficientIndex, 0, difference);
  const rewritten = rewriteChoice === rewriteIndex;
  const leadingSubtraction = `${displayNumber(left[0])} − (${displayNumber(right[0])}) = 0`;
  const classification = a !== 0 ? 'The squared term remains, so the equation is quadratic.'
    : b !== 0 ? 'The squared terms cancel, leaving a linear equation.'
    : 'The squared and linear terms cancel, leaving a constant equation.';

  return (
    <figure aria-label="Rewrite an equation in standard form" className={panel}>
      <figcaption className={caption}>Choose an equation. Subtract its entire right-hand side from both sides, then read the signed coefficients.</figcaption>
      <Choices label="Equation" labels={standardFormCases.map(({ left, right }) => `${polynomialText(left)} = ${polynomialText(right)}`)}
        value={caseIndex} select={index => { setCaseIndex(index); setRewriteChoice(-1); setCoefficientChoice(-1); }} />
      <Choices label="Simplified equation" labels={rewriteOptions.map(option => `${polynomialText(option)} = 0`)}
        value={rewriteChoice} select={index => { setRewriteChoice(index); setCoefficientChoice(-1); }} />
      {rewritten && <>
        <div className="space-y-1 rounded-lg bg-blue-50 p-3 text-sm leading-relaxed text-slate-800">
          <p>({polynomialText(left)}) − ({polynomialText(right)}) = 0</p>
          <p><strong>After combining terms</strong> {polynomialText(difference)} = 0</p>
          {a === 0 && <p>The x² coefficient is zero because {leadingSubtraction}.</p>}
          <p>{classification}</p>
        </div>
        <Choices label="Coefficients" labels={coefficientOptions.map(coefficientText)} value={coefficientChoice} select={setCoefficientChoice} />
      </>}
      <output className={output}>
        {rewriteChoice < 0 ? 'Choose the equation that results from subtracting the right-hand side.'
          : !rewritten ? 'Try again. Subtract each term on the right, keeping track of its sign.'
          : coefficientChoice < 0 ? 'Choose a, b and c. Use zero for any missing term.'
          : coefficientChoice !== coefficientIndex ? 'Check the signs. Read a from x², b from x, and c from the constant.'
          : `Correct. ${coefficientText(difference)}.`}
      </output>
    </figure>
  );
}

type LinearFactor = readonly [leading: number, constant: number];
type FactorPair = readonly [LinearFactor, LinearFactor];

const factoringCases: { coefficients: Polynomial; choices: FactorPair[] }[] = [
  { coefficients: [1, 1, -12], choices: [[[1, -4], [1, 3]], [[1, 4], [1, -3]], [[1, 3], [1, -2]]] },
  { coefficients: [2, -7, 3], choices: [[[2, -1], [1, -3]], [[2, -3], [1, -1]], [[2, 1], [1, -3]]] },
  { coefficients: [1, -8, 16], choices: [[[1, -2], [1, -6]], [[1, 4], [1, 4]], [[1, -4], [1, -4]]] },
];

function FactoringSolutions() {
  const [caseIndex, setCaseIndex] = useState(0);
  const [choice, setChoice] = useState(-1);
  const { coefficients, choices } = factoringCases[caseIndex];
  const factors = choices[choice];
  const expansion = factors && expandFactors(factors);
  const matches = expansion && expansion.every((coefficient, i) => coefficient === coefficients[i]);
  const roots = factors ? [...new Set(factors.map(([a, b]) => rationalText(reduceRational(-b, a))))] : [];

  return (
    <figure aria-label="Test a quadratic factorization" className={panel}>
      <figcaption className={caption}>Choose an equation and test a factorization. Once the product matches, set each factor equal to zero.</figcaption>
      <Choices label="Quadratic equation" labels={factoringCases.map(item => polynomialText(item.coefficients) + ' = 0')}
        value={caseIndex} select={index => { setCaseIndex(index); setChoice(-1); }} />
      <Choices label="Factorization" labels={choices.map(factor => productLabel(factor))} value={choice} select={setChoice} />
      <output className={output}>
        {!expansion ? 'Choose a factorization to check its expansion.' : <>
          <span className="block">Expansion: {polynomialText(expansion)}.</span>
          {matches ? <>
            <span className="block">Zero-product equations: {[...new Set(factors.map(factor => polynomialText(factor) + ' = 0'))].join(' or ')}.</span>
            <strong className="block">Solutions for x: {roots.join(' and ')}{roots.length === 1 ? ' (repeated)' : ''}.</strong>
          </> : <strong className="block">Try another product. All three coefficients must match.</strong>}
        </>}
      </output>
    </figure>
  );
}

const squareValues = [36, 18, 0, -16];

function SquareRootSolutions() {
  const [choice, setChoice] = useState(0);
  const k = squareValues[choice];
  const step = k === 0 ? '0' : k < 0 ? `±i√${-k}` : `±√${k}`;
  const reason = k === 0 ? 'Both signs give the same repeated root.'
    : k < 0 ? 'A real square cannot be negative. The two solutions are complex.'
    : 'Both signs give distinct real solutions.';

  return (
    <figure aria-label="Vary the isolated square" className={panel}>
      <figcaption className={caption}>Change the right side of the isolated square. Compare what happens to the square-root step and the solutions.</figcaption>
      <Choices label="Right-hand side" labels={squareValues.map(value => 'k = ' + displayNumber(value))}
        value={choice} select={setChoice} />
      <p className={equation}>(x − 2)² = {displayNumber(k)}</p>
      <output className={output}>
        <span className="block">Take square roots: x − 2 = {step}.</span>
        <strong className="block">Solutions for x: {exactQuadraticRoots(1, -4, 4 * k)}.</strong>
        <span className="block">{reason}</span>
      </output>
    </figure>
  );
}

const completingCases: { coefficients: readonly [number, number, number]; choices: Rational[] }[] = [
  { coefficients: [1, 8, 7], choices: [[4, 1], [16, 1], [8, 1]] },
  { coefficients: [2, -12, 10], choices: [[9, 1], [-3, 1], [6, 1]] },
  { coefficients: [1, 3, 1], choices: [[3, 2], [3, 1], [9, 4]] },
];

function CompleteSquare() {
  const [caseIndex, setCaseIndex] = useState(0);
  const [choice, setChoice] = useState(-1);
  const { coefficients: [a, b, c], choices } = completingCases[caseIndex];
  const half = reduceRational(b, 2 * a);
  const [numerator, denominator] = half;
  const squareTerm = reduceRational(numerator ** 2, denominator ** 2);
  const [added, divisor] = choices[choice] ?? [0, 1];
  const completes = added * squareTerm[1] === squareTerm[0] * divisor;
  const left = polynomialText([1, b / a, 0]);
  const right = rationalText(reduceRational(-c, a));
  const adjustedRight = rationalText(reduceRational(a * added - c * divisor, a * divisor));
  const addedText = (added < 0 ? ' − ' : ' + ') + rationalText([Math.abs(added), divisor]);
  const binomial = '(x' + (numerator < 0 ? ' − ' : ' + ') + rationalText([Math.abs(numerator), denominator]) + ')';

  return (
    <figure aria-label="Complete the square on both sides" className={panel}>
      <figcaption className={caption}>Choose an equation, then select the number to add to both sides to make a perfect square.</figcaption>
      <Choices label="Quadratic equation" labels={completingCases.map(item => polynomialText(item.coefficients) + ' = 0')}
        value={caseIndex} select={index => { setCaseIndex(index); setChoice(-1); }} />
      <p className={equation}>{a === 1 ? 'Isolate the variable terms' : `Divide by ${a} and isolate the variable terms`}.</p>
      <p className="text-sm font-semibold text-blue-900">{left} = {right}</p>
      <Choices label="Add to both sides" labels={choices.map(rationalText)} value={choice} select={setChoice} />
      <output className={output}>
        {choice < 0 ? 'Take half the coefficient of x, then square it.' : <>
          <span className="block">After adding: {left}{addedText} = {adjustedRight}.</span>
          {completes ? <>
            <span className="block">Perfect square: {binomial}² = {adjustedRight}.</span>
            <strong className="block">Solutions for x: {exactQuadraticRoots(a, b, b * b - 4 * a * c)}.</strong>
          </> : <strong className="block">Try again. Half the coefficient of x is {rationalText(half)}. Square that value.</strong>}
        </>}
      </output>
    </figure>
  );
}

const methodNames = ['Factoring', 'Square-root method', 'Completing the square', 'Quadratic formula'];
const methodCases = [
  {
    equation: 'x² − x − 20 = 0', method: 'Factoring', goal: 'Find both roots with the shortest algebraic setup.',
    reason: 'The numbers −5 and 4 add to −1 and multiply to −20.',
    solution: '(x − 5)(x + 4) = 0, so x = −4 or x = 5.',
  },
  {
    equation: '(2x + 3)² = 49', method: 'Square-root method', goal: 'Find both roots using the equation as written.',
    reason: 'The square is already isolated, so take both square roots immediately.',
    solution: '2x + 3 = ±7, so x = −5 or x = 2.',
  },
  {
    equation: 'x² − 10x + 11 = 0', method: 'Completing the square', goal: 'Find the parabola’s vertex and both roots.',
    reason: 'Half of −10 is −5. Add 25 to both sides after moving the constant.',
    solution: 'y = (x − 5)² − 14 gives vertex (5, −14). At y = 0, x = 5 ± √14.',
  },
  {
    equation: '3x² + x − 1 = 0', method: 'Quadratic formula', goal: 'Find both exact roots directly from standard form.',
    reason: 'The equation is in standard form and its discriminant is 13, so there are no rational roots.',
    solution: 'Substitute a = 3, b = 1, c = −1 to get x = (−1 ± √13)/6.',
  },
];

function ChooseMethod() {
  const [caseIndex, setCaseIndex] = useState(0);
  const [choice, setChoice] = useState(-1);
  const { method, goal, reason, solution } = methodCases[caseIndex];
  const isDirect = methodNames[choice] === method;

  return (
    <figure aria-label="Choose a quadratic solution method" className={panel}>
      <figcaption className={caption}>Pick an equation, read the goal, and choose the method that fits its form.</figcaption>
      <Choices label="Quadratic equation" labels={methodCases.map(item => item.equation)}
        value={caseIndex} select={index => { setCaseIndex(index); setChoice(-1); }} />
      <p className={equation}>{goal}</p>
      <Choices label="Solution method" labels={methodNames} value={choice} select={setChoice} />
      <output className={output}>
        {choice < 0 ? 'Choose a method to see how it fits the goal.' : <>
          <strong className="block">{isDirect ? 'Good fit' : 'More direct for this goal'}: {method}.</strong>
          <span className="block">{reason}</span>
          <span className="block">{solution}</span>
        </>}
      </output>
    </figure>
  );
}

export function QuadraticMethodExample({ example }: { example: QuadraticMethodExampleName }) {
  switch (example) {
    case 'standard-form': return <StandardForm />;
    case 'factoring': return <FactoringSolutions />;
    case 'square-root': return <SquareRootSolutions />;
    case 'completing-square': return <CompleteSquare />;
    case 'method-choice': return <ChooseMethod />;
  }
}
