import React, { useState } from 'react';
import { argandPlots, formatComponent } from '../../data/lessons/argandPlots';
import type { ArgandPlotName } from '../../domain/learn/lessonTypes';

const ticks = Array.from({ length: 11 }, (_, index) => index - 5);
const center = 170;
const scale = 27;
const x = (real: number) => center + real * scale;
const y = (imaginary: number) => center - imaginary * scale;
const colors = ['#1d4ed8', '#0f766e', '#a24705', '#7e22ce'];
const dashes = [undefined, '7 4', '3 3', '9 3 2 3'];

export function ArgandPlot({ plot }: { plot: ArgandPlotName }) {
  const [choice, setChoice] = useState(0);
  const { caption, cases } = argandPlots[plot];
  const { vectors, radius, projection, result } = cases[choice];
  const [, real, imaginary] = vectors[0];

  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-3 sm:p-5">
      <figcaption className="mb-3 text-sm leading-relaxed text-slate-700">{caption}</figcaption>
      <div className="flex flex-wrap justify-center gap-2">
        {cases.map(({ label }, index) => (
          <button type="button" key={label} aria-pressed={choice === index} onClick={() => setChoice(index)}
            className="min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white">
            {label}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 350 339" className="mx-auto mt-2 block w-full max-w-[380px]" role="img"
        aria-label="Argand diagram. Horizontal real axis and vertical imaginary axis. Vector coordinates are listed below.">
        {ticks.map(tick => (
          <g key={tick} fill="#475569" fontSize="13" textAnchor="middle">
            <path d={`M35 ${y(tick)} H305 M${x(tick)} 35 V305`} stroke={tick === 0 ? '#64748b' : '#e2e8f0'} />
            <text x={x(tick)} y="324">{formatComponent(tick)}</text>
            <text x="18" y={y(tick) + 4}>{formatComponent(tick)}</text>
          </g>
        ))}
        <g fill="#334155" fontSize="14" fontWeight="bold" textAnchor="middle">
          <text x="327" y="175">Re</text>
          <text x={center} y="23">Im</text>
        </g>
        {radius && <circle cx={center} cy={center} r={scale * radius} fill="none" stroke="#94a3b8" strokeDasharray="4 4" />}
        {projection && <path d={`M${x(real)} ${center} V${y(imaginary)} H${center}`} fill="none" stroke="#64748b" strokeDasharray="4 4" />}
        {vectors.map(([label, re, im], index) => (
          <line key={label} x1={center} y1={center} x2={x(re)} y2={y(im)}
            stroke={colors[index]} strokeWidth="3" strokeDasharray={dashes[index]} />
        ))}
        {vectors.map(([label, re, im], index) => (
          <circle key={label} cx={x(re)} cy={y(im)} r="5" fill={colors[index]} stroke="white" strokeWidth="1.5">
            <title>{label} ({formatComponent(re)}, {formatComponent(im)})</title>
          </circle>
        ))}
      </svg>
      <ul className="mb-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm font-semibold">
        {vectors.map(([label, re, im], index) => (
          <li key={label} className="flex items-center gap-2" style={{ color: colors[index] }}>
            <svg viewBox="0 0 24 4" className="h-1 w-6 shrink-0" aria-hidden="true">
              <line x1="0" y1="2" x2="24" y2="2" stroke="currentColor" strokeWidth="3" strokeDasharray={dashes[index]} />
            </svg>
            <span>{label} ({formatComponent(re)}, {formatComponent(im)})</span>
          </li>
        ))}
      </ul>
      <output className="block rounded-lg bg-slate-50 p-3 text-center text-sm font-semibold text-slate-800">
        {result}
      </output>
    </figure>
  );
}
