import React, { useState } from 'react';
import { formatCell, matrixExamples, type MatrixDisplay } from '../../data/lessons/matrixExamples';
import type { MatrixExampleName } from '../../domain/learn/lessonTypes';

function MatrixTable({ label, entries, row, column, augmented }: MatrixDisplay) {
  return (
    <div className="text-center">
      <div className="mb-1 text-sm font-semibold text-slate-800">{label}</div>
      <div className="inline-block rounded-sm border-x-2 border-slate-500 px-1">
        <table className="border-separate border-spacing-1 text-center font-mono text-sm tabular-nums" aria-label={label}>
          <tbody>
            {entries.map((values, r) => (
              <tr key={r}>
                {values.map((entry, c) => {
                  const highlighted = (row !== undefined || column !== undefined)
                    && (row === undefined || row === r) && (column === undefined || column === c);
                  const separator = augmented && c === values.length - 1 ? 'border-l border-slate-400' : '';
                  return (
                    <td key={c} data-highlighted={highlighted}
                      className={`min-w-8 px-1 py-1 ${separator} ${highlighted ? 'bg-blue-100 font-bold text-blue-900' : 'text-slate-800'}`}>
                      {formatCell(entry)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function MatrixExample({ example }: { example: MatrixExampleName }) {
  const [choice, setChoice] = useState(0);
  const { caption, cases } = matrixExamples[example];
  const { matrices, result } = cases[choice];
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
      <div className="my-4 flex flex-wrap items-start justify-center gap-4 sm:gap-6">
        {matrices.map(matrix => <MatrixTable key={matrix.label} {...matrix} />)}
      </div>
      <output className="block rounded-lg bg-slate-50 p-3 text-center text-sm font-semibold text-slate-800">
        {result}
      </output>
    </figure>
  );
}
