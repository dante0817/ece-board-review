import { useEffect, useId, useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { getFunctionPracticeWorkedExample } from '../../data/lessons/functions';
import { TRIGONOMETRY_CONNECTED_LESSONS } from '../../data/lessons/trigonometryLessons';
import type { WorkedExampleBlock } from '../../domain/learn/lessonTypes';
import { ModalDialog } from '../common/ModalDialog';
import { LearnWorkedExample } from '../learn-reader/LearnSectionRenderer';
import type { CatalogQuestion } from '../../domain/practice/catalog';
import type { MathStudyTrack } from '../../features/mathematics/mathStudyTracks';

interface Props {
  topicId: string;
  questionId: string;
  question?: CatalogQuestion;
  track?: MathStudyTrack;
}

export function PracticeWorkedExample({ topicId, questionId, question, track }: Props) {
  const [open, setOpen] = useState(false);
  const [related, setRelated] = useState<WorkedExampleBlock[]>([]);
  const titleId = useId();
  useEffect(()=>{
    if(!open || !track)return;
    let active=true;
    setRelated([]);
    void import('../../features/mathematics/mathPracticeExamples')
      .then(module=>module.getRelatedMathPracticeExamples(track,topicId))
      .then(examples=>{if(active)setRelated(examples)})
      .catch(()=>{ /* The saved question's own solution is already available. */ });
    return ()=>{active=false};
  },[open,track,topicId]);
  const example = getFunctionPracticeWorkedExample(topicId, questionId);
  const lesson = TRIGONOMETRY_CONNECTED_LESSONS[topicId];
  const exact: WorkedExampleBlock | undefined=question&&track ? {
    type:'worked-example', id:`${question.key}-solution`, title:'Solution to this question',
    problem:question.prompt, steps:question.explanation.split('\n').filter(Boolean),
    check:question.options.find(option=>option.id===question.correctOptionId)?.text ?? '',
  } : undefined;
  const examples = exact ? [exact,...related.filter(worked=>worked.problem.trim()!==exact.problem.trim())] : example ? [example] : (lesson?.sections.flatMap(section =>
    section.blocks.filter((block): block is WorkedExampleBlock => block.type === 'worked-example'),
  ) ?? []);
  if (!examples.length) return null;
  const dialogTitle = exact ? `Worked examples · ${question?.topic}` : lesson ? `Worked examples · ${lesson.title}` : 'Learn/Study worked example';

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="mt-3 inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm font-semibold text-indigo-800 hover:bg-indigo-50"
      >
        <BookOpen size={16} /> {exact?'View worked solution':lesson?'View related worked examples':'View worked example'}
      </button>
      {open && (
        <ModalDialog
          labelledBy={titleId}
          closeOnBackdrop
          onClose={() => setOpen(false)}
          className="m-auto max-h-[90dvh] w-[calc(100%_-_1.5rem)] max-w-3xl overflow-y-auto rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-slate-900/50"
        >
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2 sm:px-5">
            <h2 id={titleId} className="text-sm font-bold text-slate-900 sm:text-base">{dialogTitle}</h2>
            <button
              type="button"
              aria-label="Close worked example"
              onClick={() => setOpen(false)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            >
              <X size={20} />
            </button>
          </div>
          <div className="space-y-4 p-3 sm:p-5">
            {examples.map(worked => <LearnWorkedExample key={worked.id} {...worked} openAlternateMethod />)}
          </div>
        </ModalDialog>
      )}
    </>
  );
}
