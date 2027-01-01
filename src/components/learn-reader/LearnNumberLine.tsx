import React from 'react';
import { displayNumber } from '../../data/lessons/polynomialExamples';

const numberLabel = (value: number) => displayNumber(Number(value.toFixed(3)));

type NumberPoint = { value: number; label: string; lane?: 'above' | 'below' };

export function LearnNumberLine({ ticks, points, label, segment }: {
  ticks: readonly number[]; points: NumberPoint[]; label: string; segment?: [number, number];
}) {
  const min = ticks[0], max = ticks[ticks.length - 1];
  const pixel = (value: number) => 40 + (value - min) / (max - min) * 280;
  return (
    <svg viewBox="0 0 360 108" className="mx-auto block w-full max-w-[460px]" role="img" aria-label={label}>
      <line x1="25" x2="335" y1="51" y2="51" stroke="#64748b" strokeWidth="2" />
      <path d="M32 45 L24 51 L32 57 M328 45 L336 51 L328 57" fill="none" stroke="#64748b" strokeWidth="2" />
      {segment && <line x1={pixel(segment[0])} x2={pixel(segment[1])} y1="51" y2="51" stroke="#7c3aed" strokeWidth="5" />}
      {ticks.map(tick => <g key={tick}>
        <line x1={pixel(tick)} x2={pixel(tick)} y1="46" y2="56" stroke="#475569" strokeWidth={tick === 0 ? 2 : 1} />
        <text x={pixel(tick)} y="101" textAnchor="middle" fontSize="15" fill="#334155">{numberLabel(tick)}</text>
      </g>)}
      {points.map(({ value, label: pointLabel, lane }) => {
        const x = pixel(value);
        const y = lane === 'above' ? 43 : lane === 'below' ? 59 : 51;
        const color = lane === 'below' ? '#0f766e' : '#1d4ed8';
        return <g key={pointLabel}>
          {lane && <line x1={x} x2={x} y1="51" y2={y} stroke={color} strokeWidth="2" />}
          <circle cx={x} cy={y} r="6" fill={color} stroke="white" strokeWidth="1.5" />
          <text x={x} y={lane === 'below' ? 80 : 27} textAnchor="middle" fontSize="15" fontWeight="600" fill={color}>{pointLabel}</text>
        </g>;
      })}
    </svg>
  );
}

