import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { FormattedMathText } from '../../components/MathFormula';
import { shuffledOptionIds } from '../../domain/assessment/optionOrder';
import { type SharedMathQuestion, type SharedMathSet } from './sharedMathPractice';

interface Props {
  questions: (Omit<SharedMathQuestion, 'competency' | 'set'> & { competency: string; set?: SharedMathSet })[];
  competencies: readonly { id: string; title: string }[];
  initialCompetency: string;
}

const pagerClass = 'inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 px-4 text-sm font-semibold disabled:opacity-40 dark:border-slate-600';

export function SharedMathPracticePanel({ questions, competencies, initialCompetency }: Props) {
  const [set, setSet] = useState<SharedMathSet>('A');
  const [competency, setCompetency] = useState<string>(initialCompetency);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [orders] = useState(() => Object.fromEntries(questions.map(question => [
    question.id,
    shuffledOptionIds(question.options.map((text, option) => ({ id: String(option), text }))).map(Number),
  ])));

  const hasSets = questions.some(question => question.set !== undefined);
  const filtered = questions.filter(question => (!hasSets || question.set === set) && (!competency || question.competency === competency));
  const current = filtered[index];
  const answered = filtered.filter(question => answers[question.id] !== undefined).length;
  const correct = filtered.filter(question => answers[question.id] === question.correctIndex).length;
  const revealed = current && answers[current.id] !== undefined;

  const move = (position: number) => {
    setIndex(position);
    setSelected(null);
  };

  return (
    <section aria-labelledby="shared-math-practice-title" className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 dark:border-slate-700 dark:bg-slate-900">
        <h2 id="shared-math-practice-title" className="text-lg font-bold">Independent practice</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">{hasSets ? 'Each set follows this track’s PRC topic and difficulty allocation. ' : ''}Questions are separate from the worked examples. Answers are kept for this practice session.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {hasSets && <label className="text-sm font-semibold">Practice set
            <select value={set} onChange={event => { setSet(event.target.value === 'B' ? 'B' : 'A'); move(0); }} className="mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 dark:border-slate-600 dark:bg-slate-900">
              <option value="A">Set A</option>
              <option value="B">Set B</option>
            </select>
          </label>}
          <label className="text-sm font-semibold">Competency
            <select value={competency} onChange={event => { setCompetency(event.target.value); move(0); }} className="mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 dark:border-slate-600 dark:bg-slate-900">
              <option value="">All competencies</option>
              {competencies.map(row => <option key={row.id} value={row.id}>{row.id} · {row.title}</option>)}
            </select>
          </label>
        </div>
        <p role="status" className="text-sm font-medium text-slate-700 dark:text-slate-200">{answered}/{filtered.length} answered · {correct} correct</p>
      </div>
      {current && (
        <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6 space-y-4 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex flex-wrap justify-between gap-2 text-sm text-slate-600 dark:text-slate-300">
            <span className="capitalize">{current.competency} · {current.level}</span>
            <span>Question {index + 1} of {filtered.length}</span>
          </div>
          <h3 className="text-base font-semibold leading-relaxed"><FormattedMathText text={current.prompt} /></h3>
          <fieldset disabled={revealed} className="min-w-0 space-y-2">
            <legend className="sr-only">Select one answer</legend>
            {orders[current.id].map(option => (
              <label key={option} className="flex min-h-11 items-start gap-3 rounded-lg border border-slate-300 p-3 dark:border-slate-600">
                <input
                  className="mt-1 accent-indigo-600"
                  type="radio"
                  name={current.id}
                  checked={(revealed ? answers[current.id] : selected) === option}
                  onChange={() => setSelected(option)}
                />
                <span className="min-w-0 break-words"><FormattedMathText text={current.options[option]} /></span>
              </label>
            ))}
          </fieldset>
          {revealed ? (
            <div role="status" className="space-y-2 rounded-lg bg-indigo-50 p-4 text-sm leading-relaxed text-indigo-950 dark:bg-indigo-950 dark:text-indigo-100">
              <p className="font-semibold">{answers[current.id] === current.correctIndex ? 'Correct' : 'Correct answer'} · <FormattedMathText text={current.options[current.correctIndex]} /></p>
              <ol className="list-decimal space-y-1 pl-5">
                {current.work.map(step => <li key={step}><FormattedMathText text={step} /></li>)}
              </ol>
            </div>
          ) : (
            <button
              type="button"
              disabled={selected === null}
              onClick={() => { if (selected !== null) setAnswers(previous => ({ ...previous, [current.id]: selected })); }}
              className="min-h-11 rounded-lg bg-indigo-700 px-4 text-sm font-semibold text-white disabled:opacity-50"
            >Check answer</button>
          )}
          <div className="flex justify-between gap-2">
            <button type="button" disabled={index === 0} onClick={() => move(index - 1)} className={pagerClass}><ArrowLeft size={16} />Previous</button>
            <button type="button" disabled={index === filtered.length - 1} onClick={() => move(index + 1)} className={pagerClass}>Next<ArrowRight size={16} /></button>
          </div>
        </article>
      )}
    </section>
  );
}
