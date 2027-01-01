import React, { useState } from 'react';
import type { QuadraticGraphName } from '../../domain/learn/lessonTypes';
import { displayNumber, evaluatePolynomial, polynomialText } from '../../data/lessons/polynomialExamples';
import { exactQuadraticRoots } from '../../data/lessons/quadraticRoots';
import { CartesianFunctionGraph } from './CartesianFunctionGraph';

type Coefficients = [a: number, b: number, c: number];

const panel = 'rounded-xl border border-slate-200 bg-white p-3 sm:p-5';
const caption = 'text-sm leading-relaxed text-slate-700';
const output = 'mt-3 block rounded-lg bg-slate-50 p-3 text-center text-sm font-semibold text-slate-800';
const equation = 'mt-2 text-center text-sm font-semibold text-blue-900';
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

function analyzeQuadratic([a, b, c]: Coefficients) {
  const discriminant = b * b - 4 * a * c;
  const vertex: [number, number] = [-b / (2 * a), -discriminant / (4 * a)];
  if (discriminant < 0) return { discriminant, vertex, roots: [] };
  if (discriminant === 0) return { discriminant, vertex, roots: [vertex[0]] };
  const offset = Math.sqrt(discriminant) / Math.abs(2 * a);
  return { discriminant, vertex, roots: [vertex[0] - offset, vertex[0] + offset] };
}

function rootDescription(discriminant: number) {
  if (discriminant > 0) return 'Two distinct real roots · two x-intercepts.';
  if (discriminant === 0) return 'One repeated real root · one x-intercept.';
  return 'Two nonreal complex roots · no x-intercepts.';
}

function QuadraticPlot({ coefficients, analysis, highlight }: {
  coefficients: Coefficients;
  analysis: ReturnType<typeof analyzeQuadratic>;
  highlight: [number, number];
}) {
  return (
    <>
      <CartesianFunctionGraph label={'Parabola y = ' + polynomialText(coefficients) + '. ' + rootDescription(analysis.discriminant)}
        evaluate={x => evaluatePolynomial(coefficients, x)} axisX={analysis.vertex[0]}
        xTicks={[-4, -3, -2, -1, 0, 1, 2, 3, 4]} yTicks={[-8, -4, 0, 4, 8]}
        points={analysis.roots.map(x => [x, 0])} highlight={highlight} />
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs font-semibold">
        <span className="text-amber-800">Dots show x-intercepts</span>
        <span className="text-teal-800">Dashed line shows symmetry</span>
        <span className="text-violet-800">Ring shows the selected point</span>
      </div>
    </>
  );
}

const leadingCases = [{ a: 1, b: -2 }, { a: -1, b: 2 }, { a: 2, b: 4 }];

function DiscriminantExample() {
  const [family, setFamily] = useState(0);
  const [choice, setChoice] = useState(0);
  const { a, b } = leadingCases[family];
  const repeatedC = b * b / (4 * a);
  const offsets = [-2, 0, 2];
  const constants = offsets.map(offset => repeatedC + offset);
  const coefficients: Coefficients = [a, b, constants[choice]];
  const analysis = analyzeQuadratic(coefficients);
  const { discriminant, vertex: [x, y] } = analysis;

  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose a and b, then vary c to move the parabola vertically. Follow the ring at the vertex and count the x-intercepts.</figcaption>
      <Choices label="Leading and linear coefficients" labels={leadingCases.map(({ a, b }) => 'a = ' + displayNumber(a) + ', b = ' + displayNumber(b))}
        value={family} select={setFamily} />
      <Choices label="Constant term" labels={constants.map(c => 'c = ' + displayNumber(c))}
        value={choice} select={setChoice} />
      <p className={equation}>{'y = ' + polynomialText(coefficients)}</p>
      <QuadraticPlot coefficients={coefficients} analysis={analysis} highlight={analysis.vertex} />
      <output className={output}>
        <span className="block">{'Δ = ' + displayNumber(discriminant) + ' · ' + rootDescription(discriminant)}</span>
        <span className="block">{'Vertex (' + numberLabel(x) + ', ' + numberLabel(y) + ') · Symmetry line x = ' + numberLabel(x)}</span>
      </output>
    </figure>
  );
}

const rootCases: Coefficients[] = [[2, -1, -3], [2, -4, -1], [-2, 4, -2], [1, 2, 5]];

function RootsExample() {
  const [example, setExample] = useState(0);
  const [probe, setProbe] = useState(0);
  const coefficients = rootCases[example];
  const [a, b] = coefficients;
  const analysis = analyzeQuadratic(coefficients);
  const { discriminant, roots, vertex } = analysis;
  const probes = roots.map((x, index) => ({
    x, y: 0, label: roots.length === 1 ? 'Repeated root' : index === 0 ? 'Left root' : 'Right root', root: true,
  }));
  if (discriminant !== 0) probes.push({ x: vertex[0], y: vertex[1], label: 'Vertex', root: false });
  probes.push({ x: 0, y: coefficients[2], label: 'x = 0', root: false });
  const point = probes[probe];
  const [xText, yText] = [numberLabel(point.x), numberLabel(point.y)];

  return (
    <figure className={panel}>
      <figcaption className={caption}>Select an equation and inspect its roots, vertex, or y-intercept. Each real root is an x-intercept where the parabola has height zero.</figcaption>
      <Choices label="Quadratic equation" labels={rootCases.map(coefficients => polynomialText(coefficients) + ' = 0')}
        value={example} select={index => { setExample(index); setProbe(0); }} />
      <Choices label="Inspect point" labels={probes.map(item => item.label)} value={probe} select={setProbe} />
      <QuadraticPlot coefficients={coefficients} analysis={analysis} highlight={[point.x, point.y]} />
      <output className={output}>
        <span className="block">{'Δ = ' + displayNumber(discriminant) + ' · ' + rootDescription(discriminant)}</span>
        <span className="block">{'Exact solutions for x: ' + exactQuadraticRoots(a, b, discriminant)}</span>
        <span className="block">{point.label + ' (' + xText + ', ' + yText + ')' +
          (point.root ? ' · The curve has height zero here.' : ' · The curve has height ' + yText + ' here.')}</span>
      </output>
    </figure>
  );
}

export function QuadraticGraphExample({ graph }: { graph: QuadraticGraphName }) {
  return graph === 'roots' ? <RootsExample /> : <DiscriminantExample />;
}

