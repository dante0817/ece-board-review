import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, ChevronRight, ClipboardList } from 'lucide-react';
import { LearnReaderLayout } from '../../components/learn-reader/LearnReaderLayout';
import { TreeMenuHeader } from '../../components/TreeMenuHeader';
import { useMathLessonLaunch, useReview } from '../../context/ReviewContext';
import { SHARED_MATH_LEVELS, SHARED_MATH_SOURCE, SHARED_MATH_TRACKS, type SharedMathCompetency, type SharedMathTrack } from './sharedMathBlueprint';
import { SHARED_MATH_LESSONS, sharedMathTrackingId } from './sharedMathContent';
import { SHARED_MATH_QUESTIONS } from './sharedMathPractice';
import { SharedMathPracticePanel } from './SharedMathPracticePanel';

const tabs = [
  { id: 'lessons', label: 'Lessons' },
  { id: 'practice', label: 'Practice' },
  { id: 'blueprint', label: 'PRC blueprint' },
] as const;

export function SharedMathScreen({ track }: { track: SharedMathTrack }) {
  const { setCurrentScreen, setIsLearnReaderActive } = useReview();
  const [tab, setTab] = useState<typeof tabs[number]['id']>('lessons');
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [practiceTopic, setPracticeTopic] = useState<SharedMathCompetency | ''>('');
  const { title, items } = SHARED_MATH_TRACKS[track];
  const lessons = SHARED_MATH_LESSONS.filter(entry => entry.competency.track === track);
  const competencies = lessons.map(entry => entry.competency);
  const questions = SHARED_MATH_QUESTIONS.filter(question => competencies.some(row => row.id === question.competency));
  const opened = lessons.find(entry => entry.lesson.id === lessonId);
  const exampleCount = lessons.reduce((sum, { lesson }) => sum + lesson.sections.flatMap(section => section.blocks).filter(block => block.type === 'worked-example').length, 0);
  const backToMath = () => setCurrentScreen('mathematics');

  useEffect(() => () => setIsLearnReaderActive(false), [setIsLearnReaderActive]);
  const closeLesson = () => {
    setLessonId(null);
    setIsLearnReaderActive(false);
  };
  const openLesson = (id: string) => {
    setTab('lessons');
    setLessonId(id);
    setIsLearnReaderActive(true);
  };
  useMathLessonLaunch(id => lessons.some(entry => entry.lesson.id === id), openLesson);

  const startPractice = (topic: SharedMathCompetency | '' = '') => {
    closeLesson();
    setPracticeTopic(topic);
    setTab('practice');
  };

  return (
    <div id={`${track}-app-screen`} className="flex min-h-0 flex-1 flex-col overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <TreeMenuHeader items={[{ label: 'Mathematics', onClick: backToMath }, { label: title, isActive: true }]} backButton={{ label: 'Back to Mathematics', onClick: backToMath }} />
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl space-y-4 p-4 pb-12 sm:p-6">
          {opened ? (
            <>
              <button type="button" onClick={closeLesson} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-indigo-700 dark:text-indigo-300"><ArrowLeft size={16} />All lessons</button>
              <LearnReaderLayout
                key={opened.lesson.id}
                lesson={opened.lesson}
                trackingId={sharedMathTrackingId(opened.lesson.id)}
                trackingScopeLabel={`${title} · ${opened.lesson.title}`}
                onPractice={() => startPractice(opened.competency.id)}
                onClose={closeLesson}
              />
            </>
          ) : (
            <>
              <header className="space-y-1">
                <h1 className="text-2xl font-extrabold">{title}</h1>
                <p className="text-sm text-slate-600 dark:text-slate-300">{items} of 100 PRC Mathematics items · {exampleCount} worked examples · {questions.length} practice questions</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">Developmental study material awaiting independent editorial review.</p>
              </header>
              <nav aria-label={`${title} activities`} className="flex flex-wrap gap-2">
                {tabs.map(activity => (
                  <button
                    type="button"
                    key={activity.id}
                    aria-current={tab === activity.id ? 'page' : undefined}
                    onClick={() => { setPracticeTopic(''); setTab(activity.id); }}
                    className={`min-h-11 rounded-lg border px-4 text-sm font-semibold ${tab === activity.id ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'}`}
                  >{activity.label}</button>
                ))}
              </nav>
              {tab === 'lessons' && (
                <section aria-label="Lessons" className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-900">
                  {lessons.map(({ competency, lesson }) => (
                    <button key={lesson.id} type="button" onClick={() => openLesson(lesson.id)} className="flex w-full items-center gap-3 p-4 text-left hover:bg-indigo-50 dark:hover:bg-slate-800">
                      <BookOpen size={19} className="shrink-0 text-indigo-700 dark:text-indigo-300" aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <strong className="block text-sm">{competency.id} · {lesson.title}</strong>
                        <span className="text-sm text-slate-600 dark:text-slate-300">{lesson.summary}</span>
                      </span>
                      <ChevronRight size={18} className="shrink-0 text-slate-500" aria-hidden="true" />
                    </button>
                  ))}
                </section>
              )}
              {tab === 'practice' && <SharedMathPracticePanel key={practiceTopic} questions={questions} competencies={competencies} initialCompetency={practiceTopic} />}
              {tab === 'blueprint' && (
                <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900" aria-labelledby="shared-math-blueprint-title">
                  <h2 id="shared-math-blueprint-title" className="flex items-center gap-2 text-lg font-bold"><ClipboardList size={20} aria-hidden="true" />Allocation per practice set</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[32rem] text-left text-sm">
                      <thead><tr className="border-b border-slate-300 dark:border-slate-600"><th scope="col" className="pr-4">Competency</th>{SHARED_MATH_LEVELS.map(level => <th key={level} scope="col" className="p-2 capitalize">{level}</th>)}</tr></thead>
                      <tbody>{competencies.map(row => (
                        <tr key={row.id} className="border-b border-slate-200 dark:border-slate-700">
                          <th scope="row" className="py-2 pr-4 font-medium">{row.id} · {row.title}</th>
                          {SHARED_MATH_LEVELS.map(level => <td key={level} className="p-2">{row[level]}</td>)}
                        </tr>
                      ))}</tbody>
                    </table>
                  </div>
                  <a className="inline-block py-2 text-sm font-semibold text-indigo-700 underline dark:text-indigo-300" href={`${SHARED_MATH_SOURCE.url}#page=${competencies[0].page}`} target="_blank" rel="noreferrer">PRC Enhanced Tables of Specifications, Annex A</a>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
