import { useMemo, useRef, useState } from 'react';
import type { TestRecord } from '../types';
import { exportReviewerJson } from '../mobile/nativeBoundary';
import {
  decodeMathMockReport, encodeMathMockReport, mathMockAttemptsFromHistory, mergeMathMockAttempts,
  summarizeMathMockAttempts, type MathMockItemSummary, type MathMockReportedAttempt,
} from '../domain/exam/mathMockItemAnalysis';
import { getHeldOutRevision, MATH_TOS_HELD_OUT_MOCK_ID, MATH_TOS_HELD_OUT_FORM_2_ID } from '../domain/exam/mathTosPracticePolicy';
import { MathMockItemReview } from './MathMockItemReview';

const percent = (part: number, whole: number) => `${Math.round(100 * part / whole)}%`;
const averageTime = (ms: number, count: number) => `${(ms / count / 1000).toFixed(1)} s`;

function ItemMetrics({ item }: { item?: MathMockItemSummary }) {
  if (!item) return <span className="text-stone-500">No attempts</span>;
  const delivered = item.answered + item.skipped;
  return (
    <div className="space-y-1">
      <div className="font-semibold">{item.questionId.replace(/^math-mock-holdout-/, '')} · Topic {item.topicId}</div>
      <div>{item.answered ? `${percent(item.correct, item.answered)} correct (${item.correct}/${item.answered})` : 'No answers yet'}</div>
      <div>{item.timed ? `${averageTime(item.totalMs, item.timed)} avg. view time (${item.timed} timed)` : 'No view time recorded'}</div>
      <div>{item.skipped}/{delivered} skipped{item.observed > 0 && ` · ${item.unopened}/${item.observed} unopened`}</div>
    </div>
  );
}

export function MathMockItemComparison({ records }: { records: readonly TestRecord[] }) {
  const local = useMemo(() => mathMockAttemptsFromHistory(records), [records]);
  const [imported, setImported] = useState<MathMockReportedAttempt[]>([]);
  const [leftRevision, setLeftRevision] = useState(() => getHeldOutRevision(MATH_TOS_HELD_OUT_MOCK_ID)!);
  const [rightRevision, setRightRevision] = useState(() => getHeldOutRevision(MATH_TOS_HELD_OUT_FORM_2_ID)!);
  const [view, setView] = useState<'comparison' | 'review'>('comparison');
  const [reviewRevision, setReviewRevision] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const attempts = useMemo(() => mergeMathMockAttempts(local, imported), [local, imported]);
  const revisions = useMemo(() => summarizeMathMockAttempts(attempts), [attempts]);
  const left = revisions.find(r => r.revision === leftRevision)!;
  const right = revisions.find(r => r.revision === rightRevision)!;
  const slots = [...new Set([...left.items.keys(), ...right.items.keys()])].sort((a, b) => a - b);

  async function importFiles(files: File[]) {
    if (!files.length) return;
    setBusy(true);
    const reports: MathMockReportedAttempt[][] = [];
    const failures: string[] = [];
    try {
      for (const file of files) {
        try {
          if (file.size > 8_000_000) throw new Error('Report exceeds 8 MB.');
          reports.push(decodeMathMockReport(await file.text()));
        } catch (error) {
          failures.push(`${file.name} — ${error instanceof SyntaxError ? 'Invalid JSON.' :
            error instanceof Error ? error.message : 'Could not read report.'}`);
        }
      }
      setImported(previous => mergeMathMockAttempts(previous, ...reports));
      setMessage([`Loaded ${reports.length} of ${files.length} reports.`, ...failures].join(' '));
    } finally {
      setBusy(false);
    }
  }

  async function exportLocal() {
    setBusy(true);
    try {
      const result = await exportReviewerJson('BSECE-Mathematics-Item-Report.json', encodeMathMockReport(mergeMathMockAttempts(local)));
      setMessage(result === 'shared' ? 'Share sheet closed.' : 'Item report download started.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not export the item report.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="rounded-xl border border-stone-300 bg-white">
      <summary className="cursor-pointer px-4 py-3 text-sm font-bold">PRC Mathematics item comparison</summary>
      <div className="space-y-4 border-t border-stone-200 p-4 text-sm">
        <p className="text-xs text-stone-700">
          Accuracy is correct answers divided by answered questions. Skipped means blank at submission.
          View time counts only while a question is visible, including revisits. Older attempts can contribute answers and skips.
        </p>
        <div className="flex flex-wrap gap-2">
          <input ref={fileInput} type="file" multiple accept=".json,application/json" hidden
            onChange={event => {
              const files = Array.from(event.currentTarget.files ?? []);
              event.currentTarget.value = '';
              void importFiles(files);
            }} />
          <button type="button" onClick={() => fileInput.current?.click()} disabled={busy}
            className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold disabled:opacity-50">Load item reports</button>
          <button type="button" onClick={exportLocal} disabled={busy || !local.length}
            className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold disabled:opacity-50">Export local item report</button>
          {imported.length > 0 && (
            <button type="button" disabled={busy} onClick={() => { setImported([]); setMessage('Loaded reports cleared.'); }}
              className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold disabled:opacity-50">Clear loaded reports</button>
          )}
        </div>
        <p className="text-xs text-stone-600">
          Reports contain item outcomes and times by attempt without learner names. Loaded reports are used in this view only.
        </p>
        {message && <p role="status" className="break-words text-xs text-stone-700">{message}</p>}
        <div role="group" aria-label="Item report views" className="flex flex-wrap gap-2">
          {[
            { id: 'comparison', label: 'Compare questions' },
            { id: 'review', label: 'Review flags' },
          ].map(tab => (
            <button key={tab.id} type="button" aria-pressed={view === tab.id}
              onClick={() => setView(tab.id === 'review' ? 'review' : 'comparison')}
              className={`rounded-lg border px-3 py-2 text-xs font-bold ${view === tab.id
                ? 'border-stone-900 bg-stone-900 text-white'
                : 'border-stone-300 bg-white text-stone-800'}`}>
              {tab.label}
            </button>
          ))}
        </div>
        {attempts.length === 0 ? (
          <p>Save a scored Mathematics mock to Test History or load an item report to see results.</p>
        ) : (
          <>
            <div className="grid gap-2 sm:grid-cols-3">
              {revisions.map(revision => {
                const { total } = revision;
                return (
                  <div key={revision.revision} className="space-y-1 rounded-lg border border-stone-200 bg-stone-50 p-3 text-xs">
                    <div className="font-bold">{revision.label}</div>
                    <div>{revision.attemptCount} saved {revision.attemptCount === 1 ? 'attempt' : 'attempts'}</div>
                    <div>{total.answered ? `${percent(total.correct, total.answered)} accuracy` : 'No answers yet'}</div>
                    {revision.attemptCount > 0 && <div>
                      {percent(total.skipped, total.answered + total.skipped)} skipped ({total.skipped}/{total.answered + total.skipped})
                    </div>}
                    <div>{total.timed ? `${averageTime(total.totalMs, total.timed)} avg. view time (${total.timed} timed)` : 'No view time recorded'}</div>
                  </div>
                );
              })}
            </div>
            {view === 'comparison' && <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                { label: 'Left revision', value: leftRevision, other: rightRevision, change: setLeftRevision },
                { label: 'Right revision', value: rightRevision, other: leftRevision, change: setRightRevision },
              ].map(side => (
                <label key={side.label} className="space-y-1 text-xs font-bold">
                  <span>{side.label}</span>
                  <select value={side.value} onChange={event => side.change(event.target.value)}
                    className="w-full rounded-lg border border-stone-300 bg-white p-2 text-sm">
                    {revisions.map(r => <option key={r.revision} value={r.revision} disabled={r.revision === side.other}>{r.label}</option>)}
                  </select>
                </label>
              ))}
            </div>}
            {view === 'comparison' && <p className="text-xs text-stone-600">Rows align by authored slot. The question IDs identify the individual items.</p>}
            {view === 'comparison' && (slots.length > 0 ? (
              <div className="max-h-[36rem] overflow-auto rounded-lg border border-stone-200">
                <table className="w-full min-w-[30rem] border-collapse text-left text-xs">
                  <caption className="sr-only">Accuracy, view time and skipped questions by item</caption>
                  <thead className="sticky top-0 bg-stone-100">
                    <tr>
                      <th scope="col" className="px-3 py-2">Slot</th>
                      <th scope="col" className="px-3 py-2">{left.label}</th>
                      <th scope="col" className="px-3 py-2">{right.label}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {slots.map(slot => (
                      <tr key={slot} className="border-t border-stone-200 align-top even:bg-stone-50">
                        <th scope="row" className="px-3 py-2 tabular-nums">{String(slot).padStart(3, '0')}</th>
                        <td className="px-3 py-2"><ItemMetrics item={left.items.get(slot)} /></td>
                        <td className="px-3 py-2"><ItemMetrics item={right.items.get(slot)} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p>No saved attempts for the selected revisions.</p>)}
          </>
        )}
        {view === 'review' && (
          <MathMockItemReview revisions={revisions} selectedRevision={reviewRevision} onRevisionChange={setReviewRevision} />
        )}
      </div>
    </details>
  );
}
