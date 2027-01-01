import React, { useState } from 'react';
import { equation, format, intersections, systemPlots, type Line, type SystemPlotName } from '../../data/lessons/systemPlots';

const ticks = Array.from({ length: 11 }, (_, i) => i - 5);
const px = (value: number) => 180 + 30 * value;
const py = (value: number) => 170 - 30 * value;

function linePath([a, b, c]: Line) {
  if (!b) return `M${px(c / a)} 20 V320`;
  return `M30 ${py((c + 5 * a) / b)} L330 ${py((c - 5 * a) / b)}`;
}

export function SystemPlot({ plot }: { plot: SystemPlotName }) {
  const [choice, setChoice] = useState(0);
  const { axes, caption, cases } = systemPlots[plot];
  const scenario = cases[choice];
  const { first, second } = scenario;
  const { summary, detail, points } = intersections(plot, scenario);
  const labels = [equation(first, axes), equation(second, axes)];
  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-3 sm:p-5">
      <figcaption className="mb-3 text-sm leading-relaxed text-slate-700">{caption}</figcaption>
      <div className="flex flex-wrap justify-center gap-2">
        {cases.map(({ label }, index) => (
          <button type="button" key={label} aria-pressed={index === choice} onClick={() => setChoice(index)}
            className="min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white">
            {label}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm font-semibold">
        <span className="flex items-center gap-2 text-blue-800"><span className="w-6 border-t-[3px] border-blue-700" />{labels[0]}</span>
        <span className="flex items-center gap-2 text-teal-800"><span className="w-6 border-t-[3px] border-dashed border-teal-700" />{labels[1]}</span>
      </div>
      <svg viewBox="0 0 360 350" className="mx-auto block w-full max-w-[380px]" role="img"
        aria-label={`${labels[0]} and ${labels[1]}. ${summary}`}>
        {ticks.map(t => (
          <g key={t} fill="#475569" fontSize="13" textAnchor="middle" stroke={t ? '#e2e8f0' : '#64748b'}>
            <path d={`M30 ${py(t)} H330 M${px(t)} 20 V320`} />
            <text x={px(t)} y="339" stroke="none">{format(t)}</text>
            <text x="14" y={py(t) + 4} stroke="none">{format(t)}</text>
          </g>
        ))}
        <g fill="#334155" fontWeight="bold" fontSize="15" textAnchor="middle">
          <text x="345" y="175">{axes[0]}</text>
          <text x="180" y="14">{axes[1]}</text>
        </g>
        <svg x="30" y="20" width="300" height="300" viewBox="30 20 300 300" overflow="hidden" fill="none">
          <path stroke="#1d4ed8" strokeWidth="3.5"
            d={first === 'parabola' ? `M${px(-3)} ${py(7)} Q${px(0)} ${py(-11)} ${px(3)} ${py(7)}` : linePath(first)} />
          <path stroke="#0f766e" strokeWidth="3.5" strokeDasharray="9 5" d={linePath(second)} />
        </svg>
        {points.map(([x, y]) => <circle key={x} cx={px(x)} cy={py(y)} r="6" fill="#b45309" stroke="white" strokeWidth="2" />)}
      </svg>
      <output className="block rounded-lg bg-slate-50 p-3 text-center text-sm text-slate-700">
        <strong className="block text-amber-900">{summary}</strong>
        {detail}
      </output>
    </figure>
  );
}
