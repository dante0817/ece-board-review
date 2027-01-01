import { useState } from 'react';
import { SharedMathPracticePanel } from '../shared-math/SharedMathPracticePanel';
import { coreMathQuestions, type CoreMathTrack } from './coreMathPractice';
import { mathStudyLesson } from './mathModulePractice';

export function CoreMathPracticePanel({ track, topicId, moduleId }: { track: CoreMathTrack; topicId?: string; moduleId?: string }) {
  const [opened, setOpened] = useState(false);
  const { questions, competencies } = coreMathQuestions(track);
  const moduleQuestions = moduleId ? questions.filter(question => mathStudyLesson(question.topicId)?.unit === moduleId) : questions;
  const moduleCompetencies = moduleId
    ? competencies.filter(row => moduleQuestions.some(question => question.competency === row.id))
    : competencies;
  const initialCompetency = moduleQuestions.find(question => question.topicId === topicId)?.competency
    ?? (moduleId && moduleCompetencies.length === 1 ? moduleCompetencies[0].id : '');
  return (
    <details
      className="rounded-xl border border-indigo-200 bg-indigo-50 p-3 dark:border-indigo-800 dark:bg-indigo-950"
      onToggle={event => { if (event.currentTarget.open) setOpened(true); }}
    >
      <summary className="cursor-pointer px-2 py-2 text-sm font-bold text-indigo-950 dark:text-indigo-100">
        PRC-aligned practice · {moduleQuestions.length} new questions with worked solutions
      </summary>
      {opened && <div className="mt-2">
        <SharedMathPracticePanel questions={questions} competencies={moduleCompetencies} initialCompetency={initialCompetency}
          scopeKey={`${track}:${moduleId ?? ''}:${topicId ?? ''}`}
          scopedQuestionIds={moduleId ? new Set(moduleQuestions.map(question => question.id)) : undefined} />
      </div>}
    </details>
  );
}
