import React, { useId, useState } from 'react';
import type { ExponentialLogExampleName } from '../../domain/learn/lessonTypes';

const blue = '#1d4ed8';
const teal = '#0f766e';
const orange = '#b45309';
const panel = 'rounded-xl border border-slate-200 bg-white p-3 sm:p-5';
const result = 'mt-3 block rounded-lg bg-slate-50 p-3 text-center text-sm font-semibold text-slate-800';
const button = 'min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white';

const fmt = (value: number) => String(Number(value.toFixed(3))).replace('-', '−');
const log = (value: number, base: number) => Math.log(value) / Math.log(base);

function Choices({ label, labels, value, select }: { label: string; labels: string[]; value: number; select: (index: number) => void }) {
  return (
    <div className="my-3 flex flex-wrap justify-center gap-2" role="group" aria-label={label}>
      {labels.map((text, index) => (
        <button type="button" key={text} className={button} aria-pressed={index === value} onClick={() => select(index)}>{text}</button>
      ))}
    </div>
  );
}

type Curve = { evaluate: (x: number) => number; start?: number; color?: string; dashed?: boolean };
type Point = [x: number, y: number, color?: string];
interface GraphProps {
  label: string;
  xTicks: number[];
  yTicks: number[];
  curves: Curve[];
  points: Point[];
  boundary?: number;
  rejected?: number;
  square?: boolean;
  xLabel?: string;
  yLabel?: string;
}

function Graph({ label, xTicks, yTicks, curves, points, boundary, rejected, square, xLabel = 'x', yLabel = 'y' }: GraphProps) {
  const clip = useId();
  const xMin = xTicks[0], xMax = xTicks[xTicks.length - 1];
  const yMin = yTicks[0], yMax = yTicks[yTicks.length - 1];
  const left = 32, right = 332, top = 20, bottom = square ? 320 : 214;
  const xPixel = (x: number) => left + (x - xMin) / (xMax - xMin) * (right - left);
  const yPixel = (y: number) => bottom - (y - yMin) / (yMax - yMin) * (bottom - top);
  const curvePoints = (curve: Curve) => Array.from({ length: 241 }, (_, i) => {
    const start = curve.start ?? xMin;
    const x = start + (xMax - start) * i / 240;
    const y = Math.max(yMin - 4 * (yMax - yMin), Math.min(yMax + 4 * (yMax - yMin), curve.evaluate(x)));
    return xPixel(x).toFixed(2) + ',' + yPixel(y).toFixed(2);
  }).join(' ');
  return (
    <svg viewBox={`0 0 360 ${bottom + 27}`} className="mx-auto my-2 block w-full max-w-[420px]" role="img" aria-label={label}>
      <defs><clipPath id={clip}><rect x={left} y={top} width={right - left} height={bottom - top} /></clipPath></defs>
      {boundary !== undefined && <rect x={xPixel(boundary)} y={top} width={right - xPixel(boundary)} height={bottom - top} fill="#f0fdf4" />}
      {xTicks.map(tick => <g key={tick} fill="#475569" fontSize="12" textAnchor="middle">
        <line x1={xPixel(tick)} x2={xPixel(tick)} y1={top} y2={bottom} stroke={tick === 0 ? '#64748b' : '#e2e8f0'} />
        <text x={xPixel(tick)} y={bottom + 17}>{fmt(tick)}</text>
      </g>)}
      {yTicks.map(tick => <g key={tick} fill="#475569" fontSize="12" textAnchor="end">
        <line x1={left} x2={right} y1={yPixel(tick)} y2={yPixel(tick)} stroke={tick === 0 ? '#64748b' : '#e2e8f0'} />
        <text x={left - 6} y={yPixel(tick) + 4}>{fmt(tick)}</text>
      </g>)}
      <g clipPath={`url(#${clip})`}>
        {boundary !== undefined && <line x1={xPixel(boundary)} x2={xPixel(boundary)} y1={top} y2={bottom} stroke={orange} strokeDasharray="5 4" />}
        {curves.map((curve, index) => <polyline key={index} points={curvePoints(curve)}
          fill="none" stroke={curve.color ?? blue} strokeWidth={curve.dashed ? 2 : 3} strokeDasharray={curve.dashed ? '5 4' : undefined} />)}
        {points.map(([x, y, color], index) => <circle key={index} cx={xPixel(x)} cy={yPixel(y)} r="5" fill={color ?? orange} stroke="white" strokeWidth="1.5" />)}
        {rejected !== undefined && <path transform={`translate(${xPixel(rejected)}, ${yPixel(0)})`}
          d="M-5 -5 L5 5 M5 -5 L-5 5" stroke={orange} strokeWidth="2.5" />}
      </g>
      <text x="344" y={bottom + 16} fontSize="13" fill="#334155">{xLabel}</text>
      <text x={left} y="13" fontSize="13" fill="#334155">{yLabel}</text>
    </svg>
  );
}

const growthCases = [
  { label: 'Growth ×2', start: 1, base: 2, period: 1 },
  { label: 'Decay ×½', start: 1, base: 0.5, period: 1 },
  { label: 'Growth ×1.25', start: 4, base: 1.25, period: 1 },
];
const modelCases = [
  { label: 'Half-life 2 h', start: 16, base: 0.5, period: 2 },
  { label: 'Half-life 4 h', start: 16, base: 0.5, period: 4 },
  { label: 'Doubling time 4 h', start: 8, base: 2, period: 4 },
];

function GrowthExample({ models }: { models: boolean }) {
  const cases = models ? modelCases : growthCases;
  const [choice, setChoice] = useState(0);
  const [time, setTime] = useState(models ? 6 : 2);
  const { label, start, base, period } = cases[choice];
  const evaluate = (t: number) => start * base ** (t / period);
  const exponent = models ? 't/' + period : 'x';
  return (
    <figure className={panel}>
      <figcaption className="text-sm text-slate-700">
        {models ? 'Change the half-life or doubling time, then move the elapsed time.' : 'Compare starting values and multipliers. Slide the input to read the output.'}
      </figcaption>
      <Choices label="Exponential model" labels={cases.map(item => item.label)} value={choice} select={setChoice} />
      <p className="text-center text-sm font-semibold text-blue-800">f({models ? 't' : 'x'}) = {start} × {fmt(base)}^({exponent})</p>
      <Graph label={label + ' curve'} xTicks={models ? [0, 2, 4, 6, 8] : [0, 1, 2, 3]}
        yTicks={models ? [0, 8, 16, 24, 32] : [0, 2, 4, 6, 8]} curves={[{ evaluate }]}
        points={[[time, evaluate(time)]]} xLabel={models ? 'h' : 'x'} />
      <label className="mx-auto block max-w-xs text-center text-sm font-semibold text-slate-700">
        {models ? 'Time = ' + time + ' h' : 'Input x = ' + time}
        <input type="range" className="block h-11 w-full accent-blue-700" aria-label={models ? 'Elapsed time' : 'Exponential input'}
          min="0" max={models ? 8 : 3} step="0.5" value={time} onChange={event => setTime(Number(event.target.value))} />
      </label>
      <output className={result}>{models ? 'Amount' : 'Output'} = {fmt(evaluate(time))}{models && ' units'}</output>
    </figure>
  );
}

function InverseExample() {
  const [choice, setChoice] = useState(0);
  const [exponent, setExponent] = useState(2);
  const base = [2, 3, 0.5][choice];
  const x = base ** exponent;
  const ticks = [-2, 0, 2, 4, 6, 8, 10];
  return (
    <figure className={panel}>
      <figcaption className="text-sm text-slate-700">Blue shows the exponential. Teal shows its logarithmic inverse. The selected points reflect across the gray diagonal y = x.</figcaption>
      <Choices label="Logarithm base" labels={['Base 2', 'Base 3', 'Base ½']} value={choice} select={setChoice} />
      <Graph label={'Exponential and inverse logarithm with base ' + base} xTicks={ticks} yTicks={ticks} square
        curves={[{ evaluate: value => value, dashed: true, color: '#64748b' },
          { evaluate: value => base ** value },
          { evaluate: value => log(value, base), start: 0.004, color: teal }]}
        points={[[exponent, x, blue], [x, exponent, teal]]} />
      <label className="mx-auto block max-w-xs text-center text-sm font-semibold text-slate-700">
        Exponent = {fmt(exponent)}
        <input type="range" aria-label="Selected exponent" className="block h-11 w-full accent-blue-700"
          min="-2" max="2" step="1" value={exponent} onChange={event => setExponent(Number(event.target.value))} />
      </label>
      <output className={result}>{fmt(base)}^({fmt(exponent)}) = {fmt(x)} · log base {fmt(base)} of {fmt(x)} = {fmt(exponent)}</output>
    </figure>
  );
}

const referenceCases = {
  'change-base': [
    ['log₂(7)', 'ln(7) ÷ ln(2) ≈ 2.807. The argument goes on top.'],
    ['log₅(25)', 'ln(25) ÷ ln(5) = 2. Check that 5² = 25.'],
    ['Power ratio 0.1', '10 log₁₀(0.1) = −10 dB. A positive ratio below 1 yields a negative change.'],
    ['Power ratio 1000', '10 log₁₀(1000) = 30 dB. The logarithm returns the exponent 3.'],
  ],
  laws: [
    ['Product', 'log₂(8 × 4) = log₂(8) + log₂(4) = 3 + 2 = 5'],
    ['Quotient', 'log₂(8 ÷ 4) = log₂(8) − log₂(4) = 3 − 2 = 1'],
    ['Power', 'log₂(8²) = 2 log₂(8) = 2 × 3 = 6'],
    ['Sum inside', 'log₂(8 + 4) ≈ 3.585. The sum of the two logs is 5, so the product law does not apply.'],
  ],
};

function ReferenceExample({ example }: { example: 'change-base' | 'laws' }) {
  const [choice, setChoice] = useState(0);
  const cases = referenceCases[example];
  return (
    <figure className={panel}>
      <figcaption className="text-sm text-slate-700">
        {example === 'laws' ? 'Choose an operation and compare the argument with the separate logarithms.' : 'Compare change of base with evaluating a power ratio in decibels.'}
      </figcaption>
      <Choices label="Example" labels={cases.map(([label]) => label)} value={choice} select={setChoice} />
      <output className={result}>{cases[choice][1]}</output>
    </figure>
  );
}

function RewritingExample() {
  const [choice, setChoice] = useState(0);
  const [input, setInput] = useState(1);
  const x = [-2, 0, 2, 4, 6][input];
  const product = choice === 0;
  const original = product ? (x > 3 ? Math.log2(x - 1) + Math.log2(x - 3) : undefined)
    : (x > 0 ? 2 * Math.log2(x) : undefined);
  const argument = product ? (x - 1) * (x - 3) : x * x;
  const rewritten = argument > 0 ? Math.log2(argument) : undefined;
  return (
    <figure className={panel}>
      <figcaption className="text-sm text-slate-700">Test inputs in both forms. Keep the domain of the original expression when replacing it with a single logarithm.</figcaption>
      <Choices label="Rewrite" labels={['Combine a sum', 'Move a multiplier']} value={choice} select={setChoice} />
      <Choices label="Input" labels={[-2, 0, 2, 4, 6].map(value => 'x = ' + fmt(value))} value={input} select={setInput} />
      <div className="space-y-2 text-sm text-slate-700">
        <p><strong>Original:</strong> {product ? 'log₂(x − 1) + log₂(x − 3), x > 3' : '2 log₂(x), x > 0'}</p>
        <p><strong>Single log:</strong> {product ? 'log₂[(x − 1)(x − 3)]' : 'log₂(x²)'}</p>
      </div>
      <output className={result}>Original: {original === undefined ? 'undefined' : fmt(original)} · Single log: {rewritten === undefined ? 'undefined' : fmt(rewritten)}</output>
    </figure>
  );
}

const expEquations = [
  { label: '2^(x + 1) = 32', evaluate: (x: number) => 2 ** (x + 1), target: 32, solution: 4, detail: 'Match powers of 2. Then x + 1 = 5.' },
  { label: '3ˣ = 10', evaluate: (x: number) => 3 ** x, target: 10, solution: log(10, 3), detail: 'Take natural logs. Then x = ln(10)/ln(3).' },
  { label: '4e^(2x) = 12', evaluate: (x: number) => 4 * Math.exp(2 * x), target: 12, solution: Math.log(3) / 2, detail: 'Isolate e^(2x) = 3, then take natural logs. The exact answer is ln(3)/2.' },
];

function SolveExponentialExample() {
  const [choice, setChoice] = useState(0);
  const equation = expEquations[choice];
  return (
    <figure className={panel}>
      <figcaption className="text-sm text-slate-700">The blue curve is the left side. The dashed line is the target. Compare the algebraic solution with their intersection.</figcaption>
      <Choices label="Exponential equation" labels={expEquations.map(item => item.label)} value={choice} select={setChoice} />
      <Graph label={equation.label + ' intersection'} xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[0, 8, 16, 24, 32, 40]}
        curves={[{ evaluate: equation.evaluate }, { evaluate: () => equation.target, dashed: true, color: teal }]}
        points={[[equation.solution, equation.target]]} />
      <output className={result}>{equation.detail} {choice === 0 ? 'x = ' : 'x ≈ '}{fmt(equation.solution)}</output>
    </figure>
  );
}

const logEquations = [
  { label: '(x − 1)(x − 3)', shift1: 1, shift2: 3, roots: [-1, 5] },
  { label: '(x + 1)(x − 1)', shift1: -1, shift2: 1, roots: [-3, 3] },
  { label: 'x(x − 2)', shift1: 0, shift2: 2, roots: [-2, 4] },
];

function SolveLogarithmicExample() {
  const [choice, setChoice] = useState(0);
  const [candidate, setCandidate] = useState(1);
  const { label, shift1, shift2, roots } = logEquations[choice];
  const boundary = Math.max(shift1, shift2);
  const x = roots[candidate];
  const valid = x > boundary;
  const evaluate = (value: number) => Math.log2(value - shift1) + Math.log2(value - shift2);
  const argument = (shift: number) => shift === 0 ? 'x' : 'x ' + (shift > 0 ? '− ' : '+ ') + Math.abs(shift);
  return (
    <figure className={panel}>
      <figcaption className="text-sm text-slate-700">Clearing the logarithms gives a product equal to 8. Test each root. The shaded region is the original domain.</figcaption>
      <Choices label="Product after exponentiating" labels={logEquations.map(item => item.label)} value={choice}
        select={index => { setChoice(index); setCandidate(1); }} />
      <p className="text-center text-sm font-semibold">log₂({argument(shift1)}) + log₂({argument(shift2)}) = 3</p>
      <p className="mt-1 text-center text-sm text-slate-700">{label} = 8 · Original domain x &gt; {boundary}</p>
      <Graph label={'Logarithmic sum with domain x greater than ' + boundary + ' and target y = 3'}
        xTicks={[-4, -2, 0, 2, 4, 6, 8]} yTicks={[-6, -3, 0, 3, 6]}
        curves={[{ evaluate, start: boundary + 0.001 }, { evaluate: () => 3, dashed: true, color: teal }]}
        points={valid ? [[x, evaluate(x)]] : []} boundary={boundary} rejected={valid ? undefined : x} />
      <Choices label="Candidate" labels={roots.map(root => 'x = ' + fmt(root))} value={candidate} select={setCandidate} />
      <output className={result}>
        {valid ? 'Accepted: x = ' + fmt(x) + ' gives ' + fmt(evaluate(x)) + ' in the original logs.'
          : 'Rejected: x = ' + fmt(x) + ' is outside x > ' + boundary + '. At least one original log is undefined.'}
      </output>
    </figure>
  );
}

const stageRatios = [0.5, 1, 2, 5];
const gainInDecibels = (powerRatio: number) => 10 * Math.log10(powerRatio);
const formatDecibels = (value: number) => (value > 0 ? '+' : '') + value.toFixed(2).replace('-', '−') + ' dB';

function AppliedLogarithmsExample() {
  const [ratioType, setRatioType] = useState(0);
  const [first, setFirst] = useState(2);
  const [second, setSecond] = useState(1);
  const voltage = ratioType === 1;
  const stages = [
    { label: 'Stage 1 ratio', choice: first, select: setFirst },
    { label: 'Stage 2 ratio', choice: second, select: setSecond },
  ].map(stage => {
    const ratio = stageRatios[stage.choice];
    return { ...stage, ratio, powerRatio: voltage ? ratio ** 2 : ratio };
  });
  const totalPower = stages[0].powerRatio * stages[1].powerRatio;

  return (
    <figure className={panel} aria-label="Decibel cascade">
      <figcaption className="text-sm text-slate-700">
        Choose an output-to-input ratio for each stage. Switch between power and RMS voltage to compare the same numbers.
      </figcaption>
      <Choices label="Ratio type" labels={['Power ratio', 'Voltage ratio']} value={ratioType} select={setRatioType} />
      <p className="text-center text-sm text-slate-700">
        {voltage ? 'Across equal resistances, square each voltage ratio. G = 20 log₁₀(voltage ratio).'
          : 'Use each power ratio directly. G = 10 log₁₀(power ratio).'}
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {stages.map((stage, index) => (
          <div key={stage.label} className="min-w-0 rounded-lg border border-slate-200 p-3 text-center text-sm">
            <p className="font-semibold text-slate-900">Stage {index + 1}</p>
            <Choices label={stage.label} labels={stageRatios.map(ratio => '×' + ratio)} value={stage.choice} select={stage.select} />
            <p className="text-slate-700">Power ratio {stage.powerRatio} · {formatDecibels(gainInDecibels(stage.powerRatio))}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-center text-sm text-slate-700">Multiply power ratios or add the signed stage gains.</p>
      <output className={result}>
        {voltage && <>Overall voltage ratio {stages[0].ratio * stages[1].ratio} · </>}
        Overall power ratio {stages[0].powerRatio} × {stages[1].powerRatio} = {totalPower} · Net gain {formatDecibels(gainInDecibels(totalPower))}
      </output>
    </figure>
  );
}

export function ExponentialLogExample({ example }: { example: ExponentialLogExampleName }) {
  if (example === 'growth' || example === 'models') return <GrowthExample models={example === 'models'} />;
  if (example === 'inverse') return <InverseExample />;
  if (example === 'rewriting') return <RewritingExample />;
  if (example === 'solve-exp') return <SolveExponentialExample />;
  if (example === 'solve-log') return <SolveLogarithmicExample />;
  if (example === 'applied-logarithms') return <AppliedLogarithmsExample />;
  return <ReferenceExample example={example} />;
}
