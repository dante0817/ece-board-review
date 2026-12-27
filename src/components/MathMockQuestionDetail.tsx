import { useEffect, useId, useState } from 'react';
import { getMathMockChoiceCounts, type MathMockItemSummary } from '../domain/exam/mathMockItemAnalysis';
import { loadMathMockReviewQuestion } from '../features/mathematics/mathMockQuestionReview';
import {
  isMathMockReviewStatus, MAX_REVIEW_NOTE_LENGTH, reviewDecisionLabels,
  type MathMockReviewDecision, type MathMockReviewStatus,
} from '../domain/exam/mathMockReviewDecisions';
import { FormattedMathText } from './MathFormula';
import { ModalDialog } from './common/ModalDialog';
import { MathMockReplacementEditor } from './MathMockReplacementEditor';

interface Props {
  revision: string;
  label: string;
  item: MathMockItemSummary;
  decision?: MathMockReviewDecision;
  onSaveDecision: (status: MathMockReviewStatus, notes: string) => boolean;
  onClose: () => void;
}

export function MathMockQuestionDetail({ revision, label, item, decision, onSaveDecision, onClose }: Props) {
  const title = useId();
  const [question, setQuestion] = useState<Awaited<ReturnType<typeof loadMathMockReviewQuestion>> | undefined>(undefined);
  const delivered = item.answered + item.skipped;
  const incorrect = item.answered - item.correct;
  const [status, setStatus] = useState<MathMockReviewStatus>(decision?.status ?? 'pending');
  const [notes, setNotes] = useState(decision?.notes ?? '');
  const [saveMessage, setSaveMessage] = useState('');
  const changed = status !== (decision?.status ?? 'pending') || notes !== (decision?.notes ?? '');

  useEffect(() => {
    let open = true;
    void loadMathMockReviewQuestion(revision, item.questionId)
      .then(result => { if (open) setQuestion(result); })
      .catch(() => { if (open) setQuestion(null); });
    return () => { open = false; };
  }, [revision, item.questionId]);

  const breakdown = question ? getMathMockChoiceCounts(item, question.choices) : null;
  const countLabel = (n: number) => delivered ? `${n} · ${(100 * n / delivered).toFixed(1)}%` : String(n);
  return (
    <ModalDialog labelledBy={title} onClose={onClose} closeOnBackdrop
      className="m-auto max-h-[90dvh] w-[94vw] max-w-3xl overflow-auto rounded-xl bg-white p-4 text-stone-950 shadow-xl backdrop:bg-stone-900/60 sm:p-6">
      <header className="flex items-start justify-between gap-3 border-b border-stone-200 pb-3">
        <div>
          <p className="text-xs font-semibold text-stone-700">{label} · Topic {item.topicId}</p>
          <h2 id={title} className="text-lg font-bold">Item {item.questionId.replace(/^math-mock-holdout-/, '')}</h2>
        </div>
        <button type="button" onClick={onClose}
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-bold">Close</button>
      </header>

      <div className="space-y-4 pt-4 text-sm">
        <section aria-label="Response totals" className="grid grid-cols-2 gap-2 rounded-lg bg-stone-100 p-3 text-xs sm:grid-cols-4">
          {[
            { label: 'Delivered', value: delivered },
            { label: 'Correct', value: item.correct },
            { label: 'Incorrect', value: incorrect },
            { label: 'Skipped', value: item.skipped },
          ].map(result => <div key={result.label}><strong className="block text-base">{result.value}</strong>{result.label}</div>)}
        </section>

        {question === undefined && <p role="status">Loading question…</p>}
        {question === null && <p role="status">Question content is unavailable for this revision.</p>}
        {question && breakdown && (
          <>
            <div className="overflow-x-auto whitespace-pre-wrap font-semibold">
              <FormattedMathText text={question.prompt} />
            </div>
            <section className="space-y-2" aria-label="Answer choices and response counts">
              <div className="flex justify-between gap-3 text-xs font-semibold text-stone-700">
                <span>Answer choice</span><span>Share of deliveries</span>
              </div>
              <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200">
                {breakdown.options.map((choice, index) => (
                  <li key={index} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 px-3 py-2">
                    <div className="overflow-x-auto">
                      <FormattedMathText text={choice.text} />
                      {choice.correct && <span className="ml-2 inline-block rounded bg-emerald-100 px-1.5 text-xs font-bold text-emerald-950">Correct answer</span>}
                    </div>
                    <span className="text-right tabular-nums">
                      {choice.correct || choice.id ? countLabel(choice.count) : '—'}
                    </span>
                  </li>
                ))}
                {breakdown.unmatchedIncorrect > 0 && (
                  <li className="flex justify-between gap-3 px-3 py-2">
                    <span>Incorrect · choice unavailable</span><span className="text-right tabular-nums">{countLabel(breakdown.unmatchedIncorrect)}</span>
                  </li>
                )}
                <li className="flex justify-between gap-3 px-3 py-2">
                  <span>Skipped</span><span className="text-right tabular-nums">{countLabel(item.skipped)}</span>
                </li>
              </ul>
              {breakdown.options.some(choice => choice.id === undefined) ? (
                <p className="text-xs text-stone-700">The retired question retains its wording, but its original choice identifiers are unavailable.</p>
              ) : breakdown.unmatchedIncorrect > 0 && (
                <p className="text-xs text-stone-700">Older reports may record an incorrect answer without identifying the chosen option.</p>
              )}
            </section>
            <section className="space-y-2">
              <h3 className="font-bold">Worked solution</h3>
              <div className="overflow-x-auto whitespace-pre-wrap rounded-lg bg-stone-50 p-3">
                <FormattedMathText text={question.explanation} />
              </div>
            </section>
          </>
        )}
        <form className="space-y-3 border-t border-stone-200 pt-4" aria-label="Editorial review"
          onSubmit={event => {
            event.preventDefault();
            if (changed) setSaveMessage(onSaveDecision(status, notes)
              ? 'Review decision saved.'
              : 'Could not save the decision to this browser. Your edits are still here.');
          }}>
          <h3 className="font-bold">Editorial review</h3>
          <label className="block space-y-1 text-xs font-bold">
            <span>Review decision</span>
            <select value={status} onChange={event => {
              if (isMathMockReviewStatus(event.target.value)) setStatus(event.target.value);
              setSaveMessage('');
            }} className="w-full rounded-lg border border-stone-300 bg-white p-2 text-sm">
              {Object.entries(reviewDecisionLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="block space-y-1 text-xs font-bold">
            <span>Review notes</span>
            <textarea value={notes} maxLength={MAX_REVIEW_NOTE_LENGTH} rows={4}
              onChange={event => { setNotes(event.target.value); setSaveMessage(''); }}
              className="w-full rounded-lg border border-stone-300 p-2 text-sm font-normal"
              placeholder="Record what you checked or what needs to change." />
          </label>
          {status === 'revise' && <p className="text-xs text-stone-700">
            An independent answer check is required before a replacement can be scored in a new form revision.
          </p>}
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={!changed}
              className="rounded-lg bg-stone-900 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
              Save review
            </button>
            {saveMessage && <p role="status" className="text-xs text-stone-700">{saveMessage}</p>}
          </div>
        </form>
        {decision?.status === 'revise' && <MathMockReplacementEditor revision={revision} questionId={item.questionId} />}
      </div>
    </ModalDialog>
  );
}
