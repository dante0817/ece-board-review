import { useEffect, useState } from 'react';
import {
  emptyMathMockItemSummary, flagMathMockItems, MATH_MOCK_REVIEW_RULES,
  type MathMockItemSummary, type summarizeMathMockAttempts,
} from '../domain/exam/mathMockItemAnalysis';
import {
  MATH_MOCK_REVIEW_CHANGED, MATH_MOCK_REVIEW_STORAGE_KEY, readMathMockReviewDecisions,
  reviewDecisionLabels, updateMathMockReviewDecision, type MathMockReviewStatus,
} from '../domain/exam/mathMockReviewDecisions';
import { saveLearnerStorage } from '../utils/mobileStorageHealth';
import { MathMockQuestionDetail } from './MathMockQuestionDetail';

type Revisions = ReturnType<typeof summarizeMathMockAttempts>;

interface Props {
  revisions: Revisions;
  selectedRevision: string;
  onRevisionChange: (revision: string) => void;
}

function Metric({ value, sample, size, flag }: { value: string; sample: string; size: number; flag?: string }) {
  return (
    <div className="space-y-1">
      {flag && <span className="inline-block rounded-md bg-amber-100 px-2 py-0.5 font-bold text-amber-950">{flag}</span>}
      <div className="font-semibold tabular-nums">{value}</div>
      <div className="text-stone-700">{sample}</div>
      {size < MATH_MOCK_REVIEW_RULES.minimumSample && <div className="text-stone-600">Below minimum sample</div>}
    </div>
  );
}

function loadSavedReviews() {
  try {
    return readMathMockReviewDecisions(localStorage.getItem(MATH_MOCK_REVIEW_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function MathMockItemReview({ revisions, selectedRevision, onRevisionChange }: Props) {
  const [openItem, setOpenItem] = useState<{ revision: string; label: string; item: MathMockItemSummary } | null>(null);
  const [decisions, setDecisions] = useState(loadSavedReviews);
  const revision = revisions.find(r => r.revision === selectedRevision)
    ?? revisions.find(r => r.attemptCount > 0)
    ?? revisions.find(r => decisions.some(d => d.revision === r.revision)) ?? revisions[0];
  const flagged = flagMathMockItems(revision.items);
  const { minimumSample, lowAccuracyPercent, longViewSeconds, highSkipPercent } = MATH_MOCK_REVIEW_RULES;
  const revisionDecisions = new Map(decisions.filter(d => d.revision === revision.revision).map(d => [d.questionId, d]));
  const flaggedIds = new Set(flagged.map(row => row.item.questionId));
  const otherDecisions = [...revisionDecisions.values()]
    .filter(d => !flaggedIds.has(d.questionId)).sort((a, b) => a.questionId.localeCompare(b.questionId));
  const revisionItems = new Map([...revision.items.values()].map(item => [item.questionId, item]));

  useEffect(() => {
    const refresh = () => setDecisions(loadSavedReviews());
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === MATH_MOCK_REVIEW_STORAGE_KEY) refresh();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(MATH_MOCK_REVIEW_CHANGED, refresh);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(MATH_MOCK_REVIEW_CHANGED, refresh);
    };
  }, []);

  function saveDecision(status: MathMockReviewStatus, notes: string) {
    if (!openItem) return false;
    try {
      const current = readMathMockReviewDecisions(localStorage.getItem(MATH_MOCK_REVIEW_STORAGE_KEY));
      const next = updateMathMockReviewDecision(current, {
        revision: openItem.revision,
        questionId: openItem.item.questionId,
        topicId: openItem.item.topicId,
        status,
        notes,
        updatedAt: new Date().toISOString(),
      });
      if (!saveLearnerStorage(MATH_MOCK_REVIEW_STORAGE_KEY, JSON.stringify(next))) return false;
      setDecisions(next);
      return true;
    } catch {
      return false;
    }
  }

  return (
    <section className="space-y-3" aria-label="Flagged question review">
      <label className="block max-w-sm space-y-1 text-xs font-bold">
        <span>Review revision</span>
        <select value={revision.revision} onChange={event => onRevisionChange(event.target.value)}
          className="w-full rounded-lg border border-stone-300 bg-white p-2 text-sm">
          {revisions.map(r => (
            <option key={r.revision} value={r.revision}>{r.label} ({r.attemptCount} attempts)</option>
          ))}
        </select>
      </label>
      <p className="text-xs text-stone-700">
        Flags require at least {minimumSample} observations for each metric.
        Thresholds are below {lowAccuracyPercent}% correct among answers, over {longViewSeconds} seconds
        of average view time, or at least {highSkipPercent}% skipped among delivered questions.
      </p>
      <p role="status" className="text-xs font-semibold text-stone-800">
        {revision.attemptCount < minimumSample
          ? `This revision has ${revision.attemptCount} of the ${minimumSample} attempts needed to start flagging items.`
          : flagged.length === 0
            ? 'No questions met a flag threshold with the available samples.'
            : `${flagged.length} of ${revision.items.size} questions flagged from ${revision.attemptCount} attempts.`}
      </p>
      {flagged.length > 0 && (
        <div className="max-h-[36rem] overflow-auto rounded-lg border border-stone-200">
          <table className="w-full min-w-[34rem] border-collapse text-left text-xs">
            <caption className="sr-only">Flagged questions for {revision.label}</caption>
            <thead className="sticky top-0 bg-stone-100">
              <tr>
                <th scope="col" className="px-3 py-2">Question</th>
                <th scope="col" className="px-3 py-2">Accuracy</th>
                <th scope="col" className="px-3 py-2">Average view time</th>
                <th scope="col" className="px-3 py-2">Skip rate</th>
              </tr>
            </thead>
            <tbody>
              {flagged.map(row => (
                <tr key={row.item.questionId} className="border-t border-stone-200 align-top even:bg-stone-50">
                  <th scope="row" className="px-3 py-2">
                    <button type="button"
                      onClick={() => setOpenItem({ revision: revision.revision, label: revision.label, item: row.item })}
                      className="rounded text-left font-bold text-blue-800 underline underline-offset-2 hover:text-blue-950">
                      Open item {row.item.questionId.replace(/^math-mock-holdout-/, '')}
                    </button>
                    <div className="font-normal text-stone-700">Topic {row.item.topicId}</div>
                    <div className="mt-1 font-semibold text-stone-800">
                      {reviewDecisionLabels[revisionDecisions.get(row.item.questionId)?.status ?? 'pending']}
                    </div>
                  </th>
                  <td className="px-3 py-2"><Metric
                    value={row.accuracy === null ? 'No answers' : `${row.accuracy.toFixed(1)}%`}
                    sample={`${row.item.correct}/${row.item.answered} correct · n=${row.item.answered} answered`}
                    size={row.item.answered} flag={row.lowAccuracy ? 'Low accuracy' : undefined}
                  /></td>
                  <td className="px-3 py-2"><Metric
                    value={row.meanSeconds === null ? 'No view times' : `${row.meanSeconds.toFixed(1)} s`}
                    sample={`n=${row.item.timed} timed views`}
                    size={row.item.timed} flag={row.longTime ? 'Long view time' : undefined}
                  /></td>
                  <td className="px-3 py-2"><Metric
                    value={row.skipRate === null ? 'No deliveries' : `${row.skipRate.toFixed(1)}%`}
                    sample={`${row.item.skipped}/${row.delivered} skipped · n=${row.delivered} delivered`}
                    size={row.delivered} flag={row.highSkip ? 'High skip rate' : undefined}
                  /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {otherDecisions.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-sm font-bold">Other saved decisions</h3>
          <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200">
            {otherDecisions.map(decision => (
              <li key={decision.questionId} className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs">
                <button type="button" className="font-bold text-blue-800 underline underline-offset-2"
                  onClick={() => setOpenItem({
                    revision: revision.revision, label: revision.label,
                    item: revisionItems.get(decision.questionId) ?? emptyMathMockItemSummary(decision.questionId, decision.topicId),
                  })}>
                  Open item {decision.questionId.replace(/^math-mock-holdout-/, '')}
                </button>
                <span>{reviewDecisionLabels[decision.status]}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {openItem && <MathMockQuestionDetail
        key={openItem.revision + ':' + openItem.item.questionId}
        {...openItem}
        decision={decisions.find(d => d.revision === openItem.revision && d.questionId === openItem.item.questionId)}
        onSaveDecision={saveDecision}
        onClose={() => setOpenItem(null)}
      />}
    </section>
  );
}
