import React, { useState } from 'react';
import type { LessonBlock } from '../../domain/learn/lessonTypes';

type PlotName = Extract<LessonBlock, { type: 'function-plot' }>['plot'];
interface Plot {
  rule: string;
  caption: string;
  inputs: number[];
  evaluate: (x: number) => number;
  curves: React.ReactNode;
}

const blue = '#1d4ed8';
const teal = '#0f766e';
// Sample the two visible branches separately so the plot never crosses the pole.
function reciprocalBranch(start: number, end: number) {
  return Array.from({ length: 101 }, (_, i) => {
    const x = start + (end - start) * i / 100;
    return `${x},${2 / (x + 1)}`;
  }).join(' ');
}

const plots: Record<PlotName, Plot> = {
  inverse: {
    rule: 'f(x) = x² for x ≥ 0,  f⁻¹(x) = √x',
    caption: 'The teal parabola and blue square root reflect across the dashed diagonal y = x. Select an input for the inverse.',
    inputs: [0, 1, 2.25, 4],
    evaluate: Math.sqrt,
    curves: <>
      <path d="M-3 -3 L4 4" stroke="#64748b" strokeDasharray=".15 .12" />
      <path d="M0 0 Q1.118034 0 2.236068 5" stroke={teal} />
      <path d="M0 0 Q0 1 4 2" />
    </>,
  },
  rational: {
    rule: 'r(x) = 2/(x + 1),  x ≠ −1, 1',
    caption: 'Dashed lines mark the asymptotes x = −1 and y = 0. The open circle at (1, 1) marks the excluded input from the canceled factor.',
    inputs: [-3, -2, 0, 3],
    evaluate: x => 2 / (x + 1),
    curves: <>
      <path d="M-1 -3 V5" stroke={teal} strokeDasharray=".15 .12" />
      <path d="M-4 0 H4" stroke={teal} strokeDasharray=".15 .12" />
      <polyline points={reciprocalBranch(-4, -1 - 2/3)} />
      <polyline points={reciprocalBranch(-0.6, 4)} />
      <circle cx={1} cy={1} r={0.15} fill="white" />
    </>,
  },
  line: {
    rule: 'y = (2/3)x + 1',
    caption: 'From (−3, −1) to (3, 3), the dashed triangle shows a run of 6 and a rise of 4.',
    inputs: [-3, 0, 3],
    evaluate: x => 2 * x / 3 + 1,
    curves: <>
      <path d="M-3 -1 H3 V3 Z" fill="#e0f2fe" stroke={teal} strokeDasharray=".14 .12" />
      <line x1={-4} y1={-5/3} x2={4} y2={11/3} />
    </>,
  },
  relation: {
    rule: 'y = |x|',
    caption: 'The dashed vertical line meets the V once at each input. Compare −2 and 2 to see the same height.',
    inputs: [-3, -2, 0, 2, 3],
    evaluate: Math.abs,
    curves: <path d="M-4 4 L0 0 L4 4" />,
  },
  range: {
    rule: 'y = (x − 1)² − 2,  −1 ≤ x < 2',
    caption: 'The curve starts at a filled point (−1, 2), reaches (1, −2) and ends at an open circle (2, −1).',
    inputs: [-1, 0, 1, 1.5],
    evaluate: x => (x - 1) ** 2 - 2,
    curves: <>
      <path d="M-1 2 Q0.5 -4 2 -1" />
      <circle cx={2} cy={-1} r={0.15} fill="white" />
    </>,
  },
  piecewise: {
    rule: 'y = x + 2 for x < 1,  y = 1 − x for x ≥ 1',
    caption: 'At x = 1, the rising branch excludes 3. The falling branch includes 0. The two branches have no connecting segment.',
    inputs: [-2, 0, 1, 2, 3],
    evaluate: x => x < 1 ? x + 2 : 1 - x,
    curves: <>
      <path d="M-4 -2 L1 3" />
      <circle cx={1} cy={3} r={0.15} fill="white" />
      <path d="M1 0 L4 -3" stroke={teal} />
    </>,
  },
  transform: {
    rule: 'g(x) = 3 − 2|x − 1|',
    caption: 'The dashed parent y = |x| has vertex (0, 0). The solid graph opens downward from (1, 3).',
    inputs: [-1, 0, 1, 2, 3],
    evaluate: x => 3 - 2 * Math.abs(x - 1),
    curves: <>
      <path d="M-4 4 L0 0 L4 4" stroke={teal} strokeDasharray=".2 .14" />
      <path d="M-2 -3 L1 3 L4 -3" />
    </>,
  },
};

const ticks = Array.from({ length: 9 }, (_, i) => i - 4);

export function FunctionPlot({ plot }: { plot: PlotName }) {
  const { rule, caption, inputs, evaluate, curves } = plots[plot];
  const [selected, setSelected] = useState(inputs[Math.floor(inputs.length / 2)]);
  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-3 sm:p-5">
      <div className="text-center font-semibold text-slate-800">{rule}</div>
      <svg viewBox="0 0 360 336" className="mx-auto block w-full max-w-[420px]" role="img" aria-label={rule + '. ' + caption}>
        <g transform="translate(180 202) scale(34 -34)" strokeWidth={0.03}>
          {ticks.map(x => <g key={x}>
            <line x1={x} x2={x} y1={-3} y2={5} stroke={x === 0 ? '#475569' : '#e2e8f0'} />
            <line x1={-4} x2={4} y1={x + 1} y2={x + 1} stroke={x === -1 ? '#475569' : '#e2e8f0'} />
          </g>)}
          <line x1={selected} x2={selected} y1={-3} y2={5} stroke="#b45309" strokeWidth={0.05} strokeDasharray=".12 .12" />
          <g fill="none" stroke={blue} strokeWidth={0.085} strokeLinejoin="round">{curves}</g>
          {inputs.map(x => <circle key={x} cx={x} cy={evaluate(x)} r={x === selected ? 0.19 : 0.12}
            fill={x === selected ? '#b45309' : blue} stroke="white" strokeWidth={0.04} />)}
        </g>
        <g fontSize="14" fill="#475569" textAnchor="middle">
          {ticks.map(x => <g key={x}>
            <text x={180 + 34 * x} y="325">{x}</text>
            <text x="25" y={207 - 34 * (x + 1)}>{x + 1}</text>
          </g>)}
          <text x="333" y="207">x</text><text x="180" y="20">y</text>
        </g>
      </svg>
      <div role="group" aria-label="Choose an input" className="flex flex-wrap items-center justify-center gap-2">
        <span className="text-sm text-slate-600">x =</span>
        {inputs.map(x => <button key={x} type="button" aria-pressed={x === selected} onClick={() => setSelected(x)}
          className="min-h-11 min-w-11 rounded-lg border border-slate-200 px-2 text-sm font-semibold text-slate-700 aria-pressed:bg-blue-700 aria-pressed:text-white">
          {x}
        </button>)}
      </div>
      <output className="mt-3 block text-center font-semibold text-amber-800" aria-label="Selected point">({selected}, {evaluate(selected)})</output>
      <figcaption className="mt-2 text-sm leading-relaxed text-slate-600">{caption}</figcaption>
    </figure>
  );
}
