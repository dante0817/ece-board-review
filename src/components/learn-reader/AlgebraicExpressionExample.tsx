import React, { useState } from 'react';
import type { AlgebraicExpressionExampleName } from '../../domain/learn/lessonTypes';
import { displayNumber } from '../../data/lessons/polynomialExamples';

type Term = readonly [coefficient: number, xPower?: number, yPower?: number];
const panel = 'rounded-xl border border-slate-200 bg-white p-3 sm:p-5';
const math = 'text-center text-sm font-semibold text-blue-900';
const result = 'mt-3 block rounded-lg bg-slate-50 p-3 text-center text-sm font-semibold text-slate-800';

function Choices({ label, items, selected, choose }: {
  label: string; items: readonly string[]; selected: number; choose: (index: number) => void;
}) {
  return (
    <div className="my-3 flex flex-wrap justify-center gap-2" role="group" aria-label={label}>
      <p className="w-full text-center text-sm font-semibold text-slate-700">{label}</p>
      {items.map((item, index) => (
        <button key={index} type="button" aria-pressed={selected === index} onClick={() => choose(index)}
          className="min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white">
          {item}
        </button>
      ))}
    </div>
  );
}

function literal([, x = 0, y = 0]: Term) {
  const superscripts = ['', '', '²', '³'];
  return (x ? 'x' + superscripts[x] : '') + (y ? 'y' + superscripts[y] : '');
}

function expression(terms: readonly Term[]) {
  return terms.map((term, index) => {
    const [coefficient] = term;
    const part = literal(term);
    const sign = index === 0 ? (coefficient < 0 ? '−' : '') : (coefficient < 0 ? ' − ' : ' + ');
    return sign + (Math.abs(coefficient) === 1 && part ? '' : Math.abs(coefficient)) + part;
  }).join('') || '0';
}

function simplify(terms: readonly Term[]) {
  const groups = new Map<string, Term>();
  for (const term of terms) {
    const key = literal(term);
    groups.set(key, [term[0] + (groups.get(key)?.[0] ?? 0), term[1], term[2]]);
  }
  return [...groups.values()].filter(([coefficient]) => coefficient !== 0);
}

const anatomyCases: readonly Term[][] = [
  [[4, 2, 1], [-1, 0, 1], [7]],
  [[-1, 1], [6, 1, 2], [-3]],
  [[1, 3], [-2, 2, 1], [1, 0, 2]],
];
const combineCases: readonly Term[][] = [
  [[3, 1], [-5, 1], [2, 1], [7]],
  [[-4, 2], [2, 1], [7, 2], [-6, 1], [-3]],
  [[5, 1, 1], [-3, 0, 1], [-2, 1, 1], [8, 0, 1]],
];
const likePairs = [
  [{ text: '4xy', term: [4, 1, 1] }, { text: '−3yx', term: [-3, 1, 1] }],
  [{ text: '5x²y', term: [5, 2, 1] }, { text: '2xy²', term: [2, 1, 2] }],
  [{ text: 'x', term: [1, 1, 0] }, { text: 'x²', term: [1, 2, 0] }],
  [{ text: '8', term: [8, 0, 0] }, { text: '−2', term: [-2, 0, 0] }],
] as const;
const distributions: { original: string; groups: { factor: number; terms: Term[] }[] }[] = [
  { original: '−2(3x − 4) + 5x', groups: [{ factor: -2, terms: [[3, 1], [-4]] }, { factor: 1, terms: [[5, 1]] }] },
  { original: '3(2xy − y) − 7xy', groups: [{ factor: 3, terms: [[2, 1, 1], [-1, 0, 1]] }, { factor: 1, terms: [[-7, 1, 1]] }] },
  { original: '2(x + 3) − (2x − 4)', groups: [{ factor: 2, terms: [[1, 1], [3]] }, { factor: -1, terms: [[2, 1], [-4]] }] },
];

function TermExample({ example }: { example: 'anatomy' | 'like' | 'combine' | 'distribute' }) {
  const [choice, setChoice] = useState(0);
  const [selection, setSelection] = useState(0);
  const chooseCase = (index: number) => { setChoice(index); setSelection(0); };

  if (example === 'like') {
    const [left, right] = likePairs[choice];
    const matches = literal(left.term) === literal(right.term);
    return (
      <figure className={panel}>
        <figcaption>Choose a pair and compare each variable’s exponent. An absent variable has exponent 0 in this comparison.</figcaption>
        <Choices label="Term pair" items={likePairs.map(pair => pair.map(item => item.text).join(' and '))}
          selected={choice} choose={chooseCase} />
        <output className={result}>
          <span className="block">{left.text} has x power {left.term[1]} and y power {left.term[2]}.</span>
          <span className="block">{right.text} has x power {right.term[1]} and y power {right.term[2]}.</span>
          <strong className="mt-2 block">{matches ? 'Like terms. Both powers match.' : 'Unlike terms. At least one power differs.'}</strong>
        </output>
      </figure>
    );
  }

  if (example === 'distribute') {
    const { original, groups } = distributions[choice];
    const expanded = groups.flatMap(({ factor, terms }) =>
      terms.map(([coefficient, x, y]): Term => [factor * coefficient, x, y]));
    return (
      <figure className={panel}>
        <figcaption>Choose an expression and step through distribution and collection.</figcaption>
        <Choices label="Expression" items={distributions.map(item => item.original)} selected={choice} choose={chooseCase} />
        <Choices label="Step" items={['Original', 'Distribute', 'Combine']} selected={selection} choose={setSelection} />
        <output className={result}>
          {selection === 0 && original}
          {selection === 1 && 'Expanded = ' + expression(expanded)}
          {selection === 2 && 'Simplified = ' + expression(simplify(expanded))}
        </output>
        {selection === 1 && <p className={'mt-2 ' + math}>Every outside factor multiplies each term in its group.</p>}
      </figure>
    );
  }

  const combining = example === 'combine';
  const cases = combining ? combineCases : anatomyCases;
  const terms = cases[choice];
  const labels = combining ? [...new Set(terms.map(literal))] : terms.map(term => expression([term]));
  const selectedTerm = terms[selection];
  const group = terms.filter(term => literal(term) === labels[selection]);
  const total = group.reduce((sum, term) => sum + term[0], 0);
  return (
    <figure className={panel}>
      <figcaption>{combining ? 'Choose an expression and a variable part. Add the signed coefficients and track which groups cancel.'
        : 'Choose an expression and select a term to see how its sign and variable powers determine its parts.'}</figcaption>
      <Choices label="Expression" items={cases.map(expression)} selected={choice} choose={chooseCase} />
      <Choices label={combining ? 'Like-term group' : 'Term'} items={labels.map(label => label || 'Constants')}
        selected={selection} choose={setSelection} />
      {combining ? <output className={result}>
        <span className="block">{expression(group)} gives {expression(total ? [[total, group[0][1], group[0][2]]] : [])}.</span>
        <span className="block">Coefficient sum = {group.map(([coefficient]) => '(' + displayNumber(coefficient) + ')').join(' + ')} = {displayNumber(total)}</span>
        {total === 0 && <span className="block">This group cancels.</span>}
        <strong className="mt-2 block">Simplified = {expression(simplify(terms))}</strong>
      </output> : <output className={result}>
        <span className="block">Coefficient = {displayNumber(selectedTerm[0])}</span>
        <span className="block">Variable part = {literal(selectedTerm) || 'none (constant)'}</span>
        <span className="block">Degree = {(selectedTerm[1] ?? 0) + (selectedTerm[2] ?? 0)}</span>
      </output>}
    </figure>
  );
}

const singleInput = [
  { text: '−x²', substitute: (x: string) => '−' + x + '²', evaluate: (x: number) => -(x ** 2) },
  { text: '(−x)²', substitute: (x: string) => '(−' + x + ')²', evaluate: (x: number) => (-x) ** 2 },
  { text: 'x² − 3x', substitute: (x: string) => x + '² − 3' + x, evaluate: (x: number) => x ** 2 - 3 * x },
];
const twoInputs = [
  { text: '2x²y − 3y', substitute: (x: string, y: string) => '2' + x + '²' + y + ' − 3' + y,
    evaluate: (x: number, y: number) => 2 * x ** 2 * y - 3 * y },
  { text: 'x(y − 2) + y²', substitute: (x: string, y: string) => x + '(' + y + ' − 2) + ' + y + '²',
    evaluate: (x: number, y: number) => x * (y - 2) + y ** 2 },
  { text: '3x − 2y', substitute: (x: string, y: string) => '3' + x + ' − 2' + y,
    evaluate: (x: number, y: number) => 3 * x - 2 * y },
];
const xValues = [-3, -2, 0, 2];
const yValues = [-2, 0, 3];
const parenthesize = (value: number) => '(' + displayNumber(value) + ')';

function SubstitutionExample({ twoVariables }: { twoVariables: boolean }) {
  const [choice, setChoice] = useState(0);
  const [xIndex, setXIndex] = useState(0);
  const [yIndex, setYIndex] = useState(0);
  const cases = twoVariables ? twoInputs : singleInput;
  const { substitute, evaluate } = cases[choice];
  const x = xValues[xIndex];
  const y = yValues[yIndex];
  return (
    <figure className={panel}>
      <figcaption>Choose an expression and input values. Watch where the parentheses go when each variable is replaced.</figcaption>
      <Choices label="Expression" items={cases.map(item => item.text)} selected={choice} choose={setChoice} />
      <Choices label="Value of x" items={xValues.map(displayNumber)} selected={xIndex} choose={setXIndex} />
      {twoVariables && <Choices label="Value of y" items={yValues.map(displayNumber)} selected={yIndex} choose={setYIndex} />}
      <output className={result}>
        <span className="block">{cases[choice].text} → {substitute(parenthesize(x), parenthesize(y))}</span>
        <strong className="mt-2 block">Value = {displayNumber(evaluate(x, y))}</strong>
      </output>
    </figure>
  );
}

const phrases = [
  { text: 'Five less than twice x', options: ['5 − 2x', '2x − 5'], correct: 1,
    explanation: 'Start with twice x and subtract 5.' },
  { text: 'Three times the sum of x and 4', options: ['3(x + 4)', '3x + 4'], correct: 0,
    explanation: 'Multiply the whole sum by 3.' },
  { text: 'x subtracted from 9', options: ['x − 9', '9 − x'], correct: 1,
    explanation: 'Start with 9 and subtract x.' },
];

function VerbalExample() {
  const [choice, setChoice] = useState(0);
  const [answer, setAnswer] = useState(-1);
  const phrase = phrases[choice];
  return (
    <figure className={panel}>
      <figcaption>Choose a phrase, then select the expression that represents it.</figcaption>
      <Choices label="Phrase" items={phrases.map(item => item.text)} selected={choice}
        choose={index => { setChoice(index); setAnswer(-1); }} />
      <Choices label="Translation" items={phrase.options} selected={answer} choose={setAnswer} />
      <output className={result}>{answer < 0 ? 'Choose a translation.' :
        (answer === phrase.correct ? 'Correct. ' : 'Try again. ') + phrase.explanation}</output>
    </figure>
  );
}

const comparisons = [
  { left: 'x + x²', right: '2x²', evaluateLeft: (x: number) => x + x ** 2, evaluateRight: (x: number) => 2 * x ** 2,
    rewrite: 'The terms x and x² have different powers.' },
  { left: '2(x − 4) + x', right: '3x − 8', evaluateLeft: (x: number) => 2 * (x - 4) + x,
    evaluateRight: (x: number) => 3 * x - 8, rewrite: 'Distribution and collection give 2x − 8 + x = 3x − 8 for all real x.' },
];
const testValues = [0, 1, 2, -2];

function EquivalenceExample() {
  const [choice, setChoice] = useState(0);
  const [input, setInput] = useState(0);
  const { left, right, evaluateLeft, evaluateRight, rewrite } = comparisons[choice];
  const x = testValues[input];
  const first = evaluateLeft(x);
  const second = evaluateRight(x);
  return (
    <figure className={panel}>
      <figcaption>Choose two expressions and test an input. Then compare what the numerical test and the algebraic rewrite tell you.</figcaption>
      <Choices label="Expression pair" items={comparisons.map(pair => pair.left + ' and ' + pair.right)}
        selected={choice} choose={index => { setChoice(index); setInput(0); }} />
      <Choices label="Test value of x" items={testValues.map(displayNumber)} selected={input} choose={setInput} />
      <output className={result}>
        <span className="block">At x = {displayNumber(x)}, the values are {displayNumber(first)} and {displayNumber(second)}.</span>
        <strong className="mt-2 block">{first === second ? 'They agree at this input.' : 'Counterexample. The expressions give different values.'}</strong>
        <span className="mt-2 block">{rewrite}</span>
      </output>
    </figure>
  );
}

export function AlgebraicExpressionExample({ example }: { example: AlgebraicExpressionExampleName }) {
  switch (example) {
    case 'substitute':
    case 'multi-sub':
      return <SubstitutionExample twoVariables={example === 'multi-sub'} />;
    case 'verbal':
      return <VerbalExample />;
    case 'equivalence':
      return <EquivalenceExample />;
    default:
      return <TermExample example={example} />;
  }
}

