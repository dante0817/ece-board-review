import { useState } from 'react';
import { SharedMathPracticePanel } from '../shared-math/SharedMathPracticePanel';
import { coreMathQuestions, type CoreMathTrack } from './coreMathPractice';

export function CoreMathPracticePanel({ track, topicId }: { track: CoreMathTrack; topicId?: string }) {
  const [opened, setOpened] = useState(false);
  const { questions, competencies } = coreMathQuestions(track);
  const initialCompetency = questions.find(question => question.topicId === topicId)?.competency ?? '';
  return (
    <details
      className="rounded-xl border border-indigo-200 bg-indigo-50 p-3 dark:border-indigo-800 dark:bg-indigo-950"
      onToggle={event => { if (event.currentTarget.open) setOpened(true); }}
    >
      <summary className="cursor-pointer px-2 py-2 text-sm font-bold text-indigo-950 dark:text-indigo-100">
        PRC-aligned practice · {questions.length} new questions with worked solutions
      </summary>
      {opened && <div className="mt-2">
        <SharedMathPracticePanel questions={questions} competencies={competencies} initialCompetency={initialCompetency} />
      </div>}
    </details>
  );
}
