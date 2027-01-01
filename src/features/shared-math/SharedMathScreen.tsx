import {MathModuleStudyTools} from '../mathematics/MathModuleStudyTools';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, ChevronRight, ClipboardList, Search } from 'lucide-react';
import { LearnReaderLayout } from '../../components/learn-reader/LearnReaderLayout';
import { TreeMenuHeader } from '../../components/TreeMenuHeader';
import { useMathLessonLaunch, useReview } from '../../context/ReviewContext';
import { useMathLessonCatalogProgress } from '../../hooks/useMathLessonCatalogProgress';
import { MathLessonCatalog } from '../mathematics/MathLessonCatalog';
import { hasExtendedStudyTools } from '../mathematics/mathStudyRollout';
import { requestMathLessonDrill } from '../mathematics/mathStudyTracks';
import { SHARED_MATH_LEVELS, SHARED_MATH_SOURCE, SHARED_MATH_TRACKS, type SharedMathCompetency, type SharedMathTrack } from './sharedMathBlueprint';
import { SHARED_MATH_LESSONS, sharedMathTrackingId } from './sharedMathContent';
import { SHARED_MATH_QUESTIONS } from './sharedMathPractice';
import { SharedMathPracticePanel } from './SharedMathPracticePanel';

const tabs = [
  { id: 'lessons', label: 'Lessons' },
  { id: 'practice', label: 'Practice' },
  { id: 'blueprint', label: 'PRC blueprint' },
] as const;

function SharedMathLessonCatalog({ track, title, lessons, active, today, onOpenLesson, onReviewDue }: {
  track: SharedMathTrack;
  title: string;
  lessons: typeof SHARED_MATH_LESSONS;
  active: boolean;
  today: string;
  onOpenLesson: (id: string) => void;
  onReviewDue: (unitId: string, lessonId: string) => void;
}) {
  const [query, setQuery] = useState('');
  const entries = useMemo(() => lessons.map(({ competency, lesson }) => ({
    topic_id: lesson.id, unit_id: competency.id, title: lesson.title,
    reference: competency.id, summary: lesson.summary, concept: `${competency.id} ${lesson.summary}`,
  })), [lessons]);
  const catalog = useMathLessonCatalogProgress(track, entries, sharedMathTrackingId, today);
  return (
    <div className="space-y-3" hidden={!active}>
      <label className="block rounded-xl border border-slate-200 bg-white p-4 text-sm font-semibold dark:border-slate-700 dark:bg-slate-900">
        Find a lesson
        <span className="relative mt-1 block">
          <Search className="absolute left-3 top-3 text-slate-400" size={17} />
          <input type="search" value={query} onChange={event => setQuery(event.target.value)}
            placeholder="Search topics or competency numbers" className="w-full rounded-lg border py-2.5 pl-10 pr-3 dark:border-slate-700 dark:bg-slate-950" />
        </span>
      </label>
      <MathLessonCatalog active={active} subject={title} idPrefix={track} catalog={catalog} search={query}
        onClearSearch={() => setQuery('')} onOpenLesson={onOpenLesson} onReviewDue={onReviewDue} />
    </div>
  );
}

export function SharedMathScreen({ track }: { track: SharedMathTrack }) {
  const { setCurrentScreen, setIsLearnReaderActive, currentDateStr, openChat } = useReview();
  const [tab, setTab] = useState<typeof tabs[number]['id']>('lessons');
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [practiceTopic, setPracticeTopic] = useState<SharedMathCompetency | ''>('');
  const [failedReview, setFailedReview] = useState<SharedMathTrack>();
  const { title, items } = SHARED_MATH_TRACKS[track];
  const lessons = useMemo(() => SHARED_MATH_LESSONS.filter(entry => entry.competency.track === track), [track]);
  const extended = hasExtendedStudyTools(track);
  const competencies = lessons.map(entry => entry.competency);
  const questions = SHARED_MATH_QUESTIONS.filter(question => competencies.some(row => row.id === question.competency));
  const opened = lessons.find(entry => entry.lesson.id === lessonId);
  const practiceLesson = lessons.find(entry => entry.competency.id === practiceTopic);
  const activeCompetency = practiceLesson?.competency.id ?? '';
  const studyTopic = opened?.lesson.id ?? (tab === 'practice' ? practiceLesson?.lesson.id : undefined);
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
  const reviewDue = (unitId: string, id: string) => {
    if (!requestMathLessonDrill(track, 'review', unitId, id)) {
      setFailedReview(track);
      return;
    }
    setFailedReview(undefined);
    setIsLearnReaderActive(false);
    setCurrentScreen('practice');
  };

  return (
    <div id={`${track}-app-screen`} className="flex min-h-0 flex-1 flex-col overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <TreeMenuHeader items={[{ label: 'Mathematics', onClick: backToMath }, { label: title, isActive: true }]} backButton={{ label: 'Back to Mathematics', onClick: backToMath }} />
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl space-y-4 p-4 pb-12 sm:p-6">
          <MathModuleStudyTools track={track} topicId={studyTopic}/>
          {extended && <button type="button" onClick={() => openChat(opened
            ? `Help me study ${opened.lesson.title} in ${title}. Walk me through the method, then give me a practice exercise.`
            : `Help me study ${title} for the ECE board exam. Ask which topic I want to review, then walk me through a method or quiz me.`)}
            className="min-h-11 rounded-lg border border-indigo-200 bg-white px-3 text-sm font-semibold text-indigo-800 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-200">Ask AI Math Tutor</button>}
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
                    onClick={() => setTab(activity.id)}
                    className={`min-h-11 rounded-lg border px-4 text-sm font-semibold ${tab === activity.id ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'}`}
                  >{activity.label}</button>
                ))}
              </nav>
              {tab === 'lessons' && !extended && (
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
          <div hidden={tab !== 'practice' || Boolean(opened)}>
            <SharedMathPracticePanel key={track} questions={questions} competencies={competencies} scopeKey={activeCompetency}
              competencyFilter={{ value: activeCompetency, onChange: value => setPracticeTopic(competencies.find(row => row.id === value)?.id ?? '') }} />
          </div>
          {failedReview === track && tab === 'lessons' && !opened && (
            <p role="alert" className="text-sm text-red-700 dark:text-red-300">Could not open scheduled review. Select Review due practice to try again.</p>
          )}
          {extended && <SharedMathLessonCatalog track={track} title={title} lessons={lessons} active={tab === 'lessons' && !opened}
            today={currentDateStr} onOpenLesson={openLesson} onReviewDue={reviewDue} />}
        </div>
      </div>
    </div>
  );
}
