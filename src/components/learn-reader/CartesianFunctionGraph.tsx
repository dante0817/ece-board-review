import React, { useId } from 'react';
import { displayNumber } from '../../data/lessons/polynomialExamples';

interface GraphProps {
  evaluate: (x: number) => number;
  comparison?: (x: number) => number;
  label: string;
  points: [x: number, y: number][];
  xTicks?: number[];
  yTicks: number[];
  variable?: string;
  axisX?: number;
  highlight?: [x: number, y: number];
  curveSegments?: readonly (readonly [start: number, end: number])[];
  showComparisonGap?: boolean;
}

export function CartesianFunctionGraph({
  evaluate, comparison, label, points, xTicks = [-3, -2, -1, 0, 1, 2, 3], yTicks, variable = 'x', axisX,
  highlight, curveSegments, showComparisonGap,
}: GraphProps) {
  const clip = useId();
  const left = 34, right = 331, top = 18, bottom = 208;
  const xMin = xTicks[0], xMax = xTicks[xTicks.length - 1];
  const yMin = yTicks[0], yMax = yTicks[yTicks.length - 1];
  const xPixel = (x: number) => left + (x - xMin) / (xMax - xMin) * (right - left);
  const yPixel = (y: number) => bottom - (y - yMin) / (yMax - yMin) * (bottom - top);
  const curve = (fn: (x: number) => number, start = xMin, end = xMax) => Array.from({ length: 241 }, (_, index) => {
    const x = start + (end - start) * index / 240;
    return xPixel(x).toFixed(2) + ',' + yPixel(fn(x)).toFixed(2);
  }).join(' ');
  const segments = curveSegments ?? [[xMin, xMax]];
  const comparisonY = showComparisonGap && comparison && highlight ? comparison(highlight[0]) : undefined;
  return (
    <svg viewBox="0 0 360 235" className="mx-auto block w-full max-w-[420px]" role="img" aria-label={label}>
      <defs><clipPath id={clip}><rect x={left} y={top} width={right - left} height={bottom - top} /></clipPath></defs>
      {xTicks.map(tick => <g key={tick} fill="#475569" fontSize="13" textAnchor="middle">
        <line x1={xPixel(tick)} x2={xPixel(tick)} y1={top} y2={bottom} stroke={tick === 0 ? '#64748b' : '#e2e8f0'} />
        <text x={xPixel(tick)} y={bottom + 17}>{displayNumber(tick)}</text>
      </g>)}
      {yTicks.map(tick => <g key={tick} fill="#475569" fontSize="13" textAnchor="end">
        <line x1={left} x2={right} y1={yPixel(tick)} y2={yPixel(tick)} stroke={tick === 0 ? '#64748b' : '#e2e8f0'} />
        <text x={left - 5} y={yPixel(tick) + 4}>{displayNumber(tick)}</text>
      </g>)}
      <g clipPath={`url(#${clip})`}>
        {axisX !== undefined && <line x1={xPixel(axisX)} x2={xPixel(axisX)} y1={top} y2={bottom}
          stroke="#0f766e" strokeWidth="1.5" strokeDasharray="5 4" />}
        {comparison && <polyline points={curve(comparison)} fill="none" stroke="#0f766e" strokeWidth="2" strokeDasharray="7 4" />}
        {segments.map(([start, end]) => (
          <polyline key={start} points={curve(evaluate, start, end)} fill="none" stroke="#1d4ed8" strokeWidth="3" />
        ))}
        {highlight && comparisonY !== undefined && (
          <line x1={xPixel(highlight[0])} x2={xPixel(highlight[0])} y1={yPixel(highlight[1])} y2={yPixel(comparisonY)}
            stroke="#7c3aed" strokeWidth="3" />
        )}
      </g>
      {points.map(([x, y]) => <circle key={x} cx={xPixel(x)} cy={yPixel(y)} r="5" fill="#b45309" stroke="white" strokeWidth="1.5" />)}
      {highlight && <circle cx={xPixel(highlight[0])} cy={yPixel(highlight[1])} r={comparisonY === undefined ? 8 : 4}
        fill={comparisonY === undefined ? 'none' : 'white'} stroke="#7c3aed" strokeWidth="2" />}
      <text x="344" y={bottom + 16} fontSize="13" fill="#334155">{variable}</text>
      <text x={left} y="12" fontSize="13" fill="#334155">y</text>
    </svg>
  );
}

