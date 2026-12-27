import { useState } from 'react';
import type { MathMockActivation } from '../domain/exam/mathTosPracticePolicy';
import { loadMathMockReviewQuestion } from '../features/mathematics/mathMockQuestionReview';
import { requestMathMockRelease } from '../services/mathMockReleaseClient';
import { FormattedMathText } from './MathFormula';

interface Revision {
  revision: string;
  number: number;
  baseRevision: string | null;
  approval: { by: string; at: string } | null;
  hasSnapshot: boolean;
  changes: { previous: string; current: string }[];
}

interface History {
  activeRevision: string;
  revisions: Revision[];
  activations: MathMockActivation[];
}

type Question = Awaited<ReturnType<typeof loadMathMockReviewQuestion>>;
const button = 'rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold disabled:opacity-50';
const dateLabel = (date: string) => new Date(date).toLocaleString();

function QuestionVersion({ label, question }: { label: string; question: Question }) {
  return (
    <div className="min-w-0 space-y-2 overflow-x-auto whitespace-pre-wrap rounded border border-stone-200 p-2 text-xs">
      <h4 className="font-bold">{label}</h4>
      {question ? (
        <>
          <FormattedMathText text={question.prompt} />
          <ul className="space-y-1">
            {question.choices.map((choice, index) => <li key={index}>
              <FormattedMathText text={choice.text} />{choice.correct && <strong> · Correct answer</strong>}
            </li>)}
          </ul>
          <FormattedMathText text={question.explanation} />
        </>
      ) : <p>Question content is unavailable in this copy of the app. Reload to check for the latest archive.</p>}
    </div>
  );
}

function QuestionChange({ revision, change }: { revision: Revision; change: Revision['changes'][number] }) {
  const [versions, setVersions] = useState<[Question, Question] | null>(null);
  const [loading, setLoading] = useState(false);
  return (
    <details className="border-t border-stone-200 py-2" onToggle={event => {
      if (!event.currentTarget.open || loading || versions || !revision.baseRevision) return;
      setLoading(true);
      void Promise.all([
        loadMathMockReviewQuestion(revision.baseRevision, change.previous).catch(() => null),
        loadMathMockReviewQuestion(revision.revision, change.current).catch(() => null),
      ]).then(setVersions).finally(() => setLoading(false));
    }}>
      <summary className="cursor-pointer break-words text-xs font-semibold">{change.previous} → {change.current}</summary>
      {loading && <p role="status" className="mt-2 text-xs">Loading both question versions…</p>}
      {versions && <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <QuestionVersion label="Previous question" question={versions[0]} />
        <QuestionVersion label="Replacement" question={versions[1]} />
      </div>}
    </details>
  );
}

export function MathMockReleaseHistory({ scope, onReactivated }: {
  scope: string;
  onReactivated: (revision: string) => void;
}) {
  const [history, setHistory] = useState<History | null>(null);
  const [target, setTarget] = useState<Revision | null>(null);
  const [approver, setApprover] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function perform(action: () => Promise<void>) {
    setBusy(true);
    setMessage('');
    try { await action(); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to complete the history action.'); }
    finally { setBusy(false); }
  }

  function refresh() {
    setTarget(null);
    setConfirmed(false);
    void perform(async () => setHistory(await requestMathMockRelease<History>('history', { scope })));
  }

  return (
    <details className="rounded-lg border border-stone-300 bg-stone-50"
      onToggle={event => { if (event.currentTarget.open && !history && !busy) refresh(); }}>
      <summary className="cursor-pointer px-4 py-3 text-sm font-bold">Release history</summary>
      <div className="space-y-3 border-t border-stone-200 p-3">
        <button type="button" className={button} disabled={busy} onClick={refresh}>Refresh history</button>
        {busy && <p role="status" className="text-xs">Checking release history…</p>}
        {message && <p role="alert" className="break-words text-xs text-stone-800">{message}</p>}
        {history && history.revisions.map(revision => {
          const isActive = revision.revision === history.activeRevision;
          return (
            <article key={revision.revision} className="space-y-2 rounded-lg border border-stone-200 bg-white p-3">
              <h3 className="text-sm font-bold">Revision {revision.number} · {revision.revision}{isActive ? ' · Active for scoring' : ''}</h3>
              <p className="text-xs text-stone-700">
                {revision.baseRevision ? 'Based on ' + revision.baseRevision : 'Initial form'}
                {revision.approval && ' · Approved by ' + revision.approval.by + ' · ' + dateLabel(revision.approval.at)}
              </p>
              {revision.baseRevision && <p className="text-xs">{revision.changes.length} {revision.changes.length === 1 ? 'question changed' : 'questions changed'}</p>}
              {revision.changes.map(change => <QuestionChange key={change.current} revision={revision} change={change} />)}
              {!revision.hasSnapshot && <p className="text-xs text-stone-700">Review only · The complete approved scoring snapshot is unavailable.</p>}
              {!isActive && revision.hasSnapshot && <button type="button" className={button} disabled={busy}
                onClick={() => { setTarget(revision); setConfirmed(false); setMessage(''); }}>
                Reactivate revision {revision.number}
              </button>}
              {target?.revision === revision.revision && (
                <form className="space-y-2 rounded-lg bg-stone-100 p-3" aria-label="Confirm reactivation"
                  onSubmit={event => {
                    event.preventDefault();
                    if (!confirmed || !approver.trim()) return;
                    void perform(async () => {
                      const result = await requestMathMockRelease<{ revision: string }>('reactivate', {
                        scope, revision: target.revision, expected: history.activeRevision, approver: approver.trim(), confirmed,
                      });
                      onReactivated(result.revision);
                    });
                  }}>
                  <p className="text-xs">New attempts will score against {target.revision}. Past results remain tied to the revision taken.</p>
                  <label className="block space-y-1 text-xs font-bold">
                    <span>Reactivation approver</span>
                    <input className="block w-full max-w-xs rounded border border-stone-300 bg-white p-2"
                      maxLength={120} value={approver} required disabled={busy} onChange={event => setApprover(event.target.value)} />
                  </label>
                  <label className="flex items-start gap-2 text-xs">
                    <input type="checkbox" checked={confirmed} disabled={busy} onChange={event => setConfirmed(event.target.checked)} />
                    <span>I approve revision {target.number} for new scored attempts.</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button type="submit" className={button} disabled={busy || !confirmed || !approver.trim()}>Confirm reactivation</button>
                    <button type="button" className={button} disabled={busy} onClick={() => setTarget(null)}>Cancel</button>
                  </div>
                </form>
              )}
            </article>
          );
        })}
        {!!history?.activations.length && (
          <section className="space-y-1 text-xs" aria-label="Scoring activity">
            <h3 className="font-bold">Scoring activity</h3>
            <ul className="space-y-1">
              {history.activations.map((event, index) => (
                <li key={index}>
                  {event.kind === 'reactivation' ? 'Reactivation' : 'Release'} · {event.previousRevision} → {event.revision} · {event.by} · {dateLabel(event.at)}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </details>
  );
}
