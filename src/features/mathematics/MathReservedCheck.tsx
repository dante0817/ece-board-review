import { useEffect, useId, useState } from 'react';
import { useReview } from '../../context/ReviewContext';
import { FormattedMathText } from '../../components/MathFormula';
import { orderedChoices } from '../../domain/assessment/optionOrder';
import { gradeMathReservedCheck, startMathReservedCheck, mathReservedCheck, type MathReservedBank } from './mathReservedChecks';

interface Props {
  bank: MathReservedBank;
  topicId: string;
  scopeLabel?: 'topic' | 'lesson';
  title: string;
  initiallyOpen?: boolean;
}

const panel = 'my-3 space-y-3 rounded-xl border bg-white p-3';
const action = 'rounded-lg border px-3 py-2 text-sm font-semibold text-indigo-800';
const primary = 'rounded-lg bg-indigo-700 px-3 py-2 text-sm font-semibold text-white';

export function MathCheckFamilies({families}:{
  families: readonly { id: string; label: string; remaining: number; outcome?: string }[];
}) {
  return <ul aria-label="Assessment families" className="divide-y rounded-lg border text-sm">
    {families.map(family => <li key={family.id} className="flex flex-wrap justify-between gap-2 p-2">
      <span className="capitalize">{family.label}</span>
      <span>{family.outcome ?? 'Not assessed'} · {family.remaining} unused</span>
    </li>)}
  </ul>;
}

export function MathReservedCheck({ bank, topicId, title, scopeLabel = 'topic', initiallyOpen }: Props) {
  const { testRecords, addTestRecord, currentDateStr } = useReview();
  const [clock, setClock] = useState(Date.now);
  const check = mathReservedCheck(bank, topicId, testRecords, new Date(clock));
  const recheckTime = check?.recheckAt?.getTime();
  useEffect(() => {
    if (!recheckTime) return;
    const timer = window.setTimeout(() => setClock(Date.now()), Math.max(1, recheckTime - Date.now()));
    return () => window.clearTimeout(timer);
  }, [recheckTime]);
  const [attested, setAttested] = useState(false);
  const [attempt, setAttempt] = useState<ReturnType<typeof startMathReservedCheck> | null>(null);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [cursor, setCursor] = useState(0);
  const groupId = useId();
  if (!check) return <details open={initiallyOpen} className={panel}>
    <summary className="cursor-pointer font-semibold">Independent {scopeLabel} check</summary>
    <p className="mt-2 text-sm">No reserved check is available for this {scopeLabel}.</p>
  </details>;

  const saved = attempt ? testRecords.find(record => record.attemptId === attempt.attemptId) : undefined;
  const current = attempt?.items[cursor];
  const question = attempt?.questions[cursor];
  const clear = () => {
    setClock(Date.now());
    setAttempt(null);
    setAttested(false);
    setResponses({});
    setCursor(0);
  };

  return (
    <details open={initiallyOpen} className={panel}>
      <summary className="cursor-pointer font-semibold">Independent {scopeLabel} check &amp; skill progress</summary>
      <div className="mt-3 space-y-3">
        <div className="space-y-1 text-sm">
          <h3 className="font-semibold">{check.subskill}</h3>
          <p aria-live="polite">{check.evidence.status} · {check.evidence.correctFamilyCount}/{check.familyCount} families correct on their latest attempt · {check.evidence.attemptedFamilyCount} attempted</p>
          <p className="text-sm text-slate-600">Consistency requires correct results in all three families and a correct recheck in one family with a different question at least 24 hours later.</p>
        </div>
        <MathCheckFamilies families={check.families}/>
        {!attempt && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">{check.unusedCount} unused questions. Each check uses one question from each of three problem families. These self-attested results track this skill for study.</p>
            {check.questions.length > 0 ? <>
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="mt-1" checked={attested} onChange={event => setAttested(event.target.checked)} />
                I’ll answer without notes, hints, or outside help.
              </label>
              <button type="button" className={primary + ' disabled:opacity-50'} disabled={!attested}
                onClick={() => setAttempt(startMathReservedCheck(bank, check.questions, new Date().toISOString()))}>
                Start independent check
              </button>
            </> : <p className="text-sm">{check.recheckAt
              ? `The recheck opens ${check.recheckAt.toLocaleString()}.`
              : check.unusedCount ? 'There are too few families with unused variants for another check.'
              : 'You’ve used the available variants for this skill.'}</p>}
          </div>
        )}
        {attempt && current && question && !saved && (
          <div className="space-y-3">
            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-semibold">Question {cursor + 1} of {attempt.questions.length}</legend>
              <p className="text-sm"><FormattedMathText text={question.prompt}/></p>
              {orderedChoices(current.options, attempt.optionOrders[current.questionId]).map(option => (
                <label key={option.id} className="flex items-start gap-2 rounded-lg border p-2 text-sm">
                  <input type="radio" name={groupId} className="mt-1" value={option.id}
                    checked={responses[current.questionId] === option.id}
                    onChange={() => setResponses(previous => ({ ...previous, [current.questionId]: option.id }))} />
                  <FormattedMathText text={option.text}/>
                </label>
              ))}
            </fieldset>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={action} onClick={clear}>Leave check</button>
              <button type="button" className={action + ' disabled:opacity-50'} disabled={cursor === 0} onClick={() => setCursor(cursor - 1)}>Previous</button>
              {cursor + 1 < attempt.questions.length
                ? <button type="button" className={primary} onClick={() => setCursor(cursor + 1)}>Next</button>
                : <button type="button" className={primary}
                    onClick={() => {
                      const now = new Date();
                      addTestRecord(gradeMathReservedCheck(bank, attempt, responses, title, currentDateStr, now));
                      setClock(now.getTime());
                    }}>Submit check</button>}
            </div>
          </div>
        )}
        {attempt && saved && (
          <div className="space-y-3">
            <h4 className="font-semibold" role="status">Saved check · {saved.correct}/{saved.questions} correct · {saved.unanswered} unanswered</h4>
            {attempt.questions.map(item => {
              const result = saved.itemResults?.find(answer => answer.questionId === item.id);
              const outcome = result?.selectedOptionId == null ? 'Unanswered'
                : result.selectedOptionId === result.correctOptionId ? 'Correct' : 'Incorrect';
              return <div className="space-y-1 rounded-lg border p-3 text-sm" key={item.id}>
                <p><FormattedMathText text={item.prompt}/></p>
                <p><strong>{outcome} · </strong><FormattedMathText text={item.options[item.correctIndex]}/></p>
                <p><FormattedMathText text={item.explanation}/></p>
              </div>;
            })}
            <button type="button" className={action} onClick={clear}>Back to skill progress</button>
          </div>
        )}
      </div>
    </details>
  );
}
