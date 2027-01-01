import { useEffect, useMemo, useState } from 'react';
import { useReview } from '../../context/ReviewContext';
import { FormattedMathText } from '../../components/MathFormula';
import { getManualLearnCardSummary, MANUAL_LEARN_CHANGED_EVENT, MANUAL_LEARN_STORAGE_KEY, readManualLearnStore } from '../../domain/learn/manualLearnTracking';
import { loadPracticeStore, PRACTICE_ENGINE_KEY } from '../../domain/practice/practiceStorage';
import { aemTrackingId } from '../advanced-engineering-math/aemContent';
import { AEM_PRACTICE_HISTORY_CHANGED, AEM_PRACTICE_STORAGE_KEY, readAemPracticeHistory } from '../advanced-engineering-math/aemPracticeHistory';
import { analyticTrackingId } from '../analytic-geometry/analyticGeometryContent';
import { calculusTrackingId } from '../calculus/calculusContent';
import { DC_CANONICAL_GROUPS } from '../calculus/differentialStudyGuide';
import { deTrackingId } from '../differential-equations/deContent';
import { planeTrackingId } from '../plane-geometry/planeGeometryContent';
import { psTrackingId } from '../probability-statistics/psContent';
import { sharedMathTrackingId } from '../shared-math/sharedMathContent';
import { lessonIdToTrackingId } from '../solid-mensuration/solidMensurationContent';
import { trigonometryCheck } from '../trigonometry/assessment';
import trigCurriculum from '../trigonometry/curriculum.json';
import { MATH_STUDY_LESSONS } from './mathModulePractice';
import { MATH_NATIVE_PRACTICE_CHANGED } from './mathNativePractice';
import { latestMathPracticeAnswers, mathPracticeGroupForTopic, mathPracticePool, mathPracticeProgress, mathTrapName, mathTrapTarget, type MathDrill } from './mathPracticeDrills';
import { MATH_MODULE_SKILLS, mathSkillCheckState } from './mathSkillChecks';
import type { MathPracticeTrack } from './mathStudyTracks';
import { recommendNextForPath } from '../../domain/learning/learningPaths';
import { formatShortReviewDate, getLocalDateKey } from '../../utils/date';
import { hasStudyRollout, studyMisconception } from './mathStudyRollout';
import { practiceMastery as getPracticeMastery } from './mathPracticeQueue';

const trackingId = {
  'plane-geometry': planeTrackingId,
  'solid-mensuration': lessonIdToTrackingId,
  'analytic-geometry': analyticTrackingId,
  'probability-statistics': psTrackingId,
  'differential-calculus': calculusTrackingId,
  'integral-calculus': calculusTrackingId,
  'differential-equations': deTrackingId,
  'advanced-engineering-math': aemTrackingId,
  'electromagnetic-math': sharedMathTrackingId,
  'signal-processing-math': sharedMathTrackingId,
  'control-systems-math': sharedMathTrackingId,
};

const filters = ['All', 'Not started', 'Needs work', 'Due', 'Ready for check', 'Recheck due', 'Assessed', 'My review flags', 'Self-mastered'] as const;
type ProgressFilter = typeof filters[number];
const buttonStyle = 'min-h-11 rounded-lg border border-indigo-200 px-3 text-sm font-semibold text-indigo-800 disabled:opacity-50';
const canonicalGroups: Record<string, string> = {
  'top-trig-identities': 'trig-basic-identities',
  'top-spherical-trig': 'trig-advanced',
  ...DC_CANONICAL_GROUPS,
};

function readProgress() {
  return { practice: loadPracticeStore(), manual: readManualLearnStore(), aem: readAemPracticeHistory() };
}

interface Props {
  track: MathPracticeTrack;
  initialGroupId?: string;
  onDrill: (purpose: MathDrill, groupId?: string, target?: string) => void;
  onOpenCheck?: (groupId: string) => void;
}

export default function MathPracticeProgressPanel({ track, initialGroupId, onDrill, onOpenCheck }: Props) {
  const { testRecords, subjects, allTopics, errors, learningPath, dailyStudyQueue, navigateToReferenceTopic, startReview } = useReview();
  const [snapshot, setSnapshot] = useState(readProgress);
  const storageKey = 'ece_math_progress_view:' + track;
  const [previous] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(storageKey) ?? '{}') ?? {}; }
    catch { return {}; }
  });
  const [filter, setFilter] = useState<ProgressFilter>(filters.includes(previous.filter) ? previous.filter : 'All');
  const [selectedId, setSelectedId] = useState(initialGroupId ?? previous.selectedId ?? '');
  const [search, setSearch] = useState(typeof previous.search === 'string' ? previous.search : '');
  const [expanded, setExpanded] = useState<string>(typeof previous.expanded === 'string' ? previous.expanded : '');
  useEffect(() => {
    try { sessionStorage.setItem(storageKey, JSON.stringify({ filter, selectedId, search, expanded })); }
    catch { /* Filters remain usable in memory. */ }
  }, [filter, selectedId, search, expanded, storageKey]);
  const [clock, setClock] = useState(Date.now);
  useEffect(() => {
    const refresh = () => setSnapshot(readProgress());
    const onStorage = (event: StorageEvent) => {
      if (!event.key || [PRACTICE_ENGINE_KEY, MANUAL_LEARN_STORAGE_KEY, AEM_PRACTICE_STORAGE_KEY].includes(event.key)) refresh();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(MANUAL_LEARN_CHANGED_EVENT, refresh);
    window.addEventListener(AEM_PRACTICE_HISTORY_CHANGED, refresh);
    window.addEventListener(MATH_NATIVE_PRACTICE_CHANGED, refresh);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(MANUAL_LEARN_CHANGED_EVENT, refresh);
      window.removeEventListener(AEM_PRACTICE_HISTORY_CHANGED, refresh);
      window.removeEventListener(MATH_NATIVE_PRACTICE_CHANGED, refresh);
    };
  }, []);

  const rows = useMemo(() => {
    const now = new Date(Math.max(clock,Date.now()));
    const outcomes = latestMathPracticeAnswers(mathPracticePool(track), snapshot.practice, snapshot.aem, now.getTime());
    const groups = track === 'trigonometry'
      ? trigCurriculum.topics.map(topic => ({
        id: topic.id, title: topic.title, lessonIds: topic.subtopics.map(lesson => lesson.id), ids: topic.subtopics.map(lesson => lesson.id),
        check: trigonometryCheck(topic.id, testRecords, now),
      }))
      : MATH_MODULE_SKILLS.filter(skill => skill.track === track).map(skill => ({
        id: skill.unit, title: skill.name,
        lessonIds: MATH_STUDY_LESSONS.filter(lesson => lesson.track === track && lesson.unit === skill.unit).map(lesson => lesson.id),
        ids: MATH_STUDY_LESSONS.filter(lesson => lesson.track === track && lesson.unit === skill.unit)
          .map(lesson => trackingId[track](lesson.id)),
        check: mathSkillCheckState(skill, testRecords, now),
      }));
    return groups.map(group => {
      const practice = mathPracticeProgress(mathPracticePool(track, group.id), outcomes, now.getTime());
      const learning = group.ids.map(id => getManualLearnCardSummary(snapshot.manual, id));
      const assessed = Boolean(group.check?.evidence.independentAttempts);
      const flagged = learning.some(status => status.hasReviewFlag);
      const selfMastered = learning.some(status => status.hasSelfMastered);
      const started = practice.attempted > 0 || assessed || flagged || selfMastered ||
        learning.some(status => status.parent.reviewCount > 0 || status.reviewedCards > 0 || status.parent.selfStatus !== 'unrated');
      const belongs = (id: string) => group.lessonIds.includes(id) || canonicalGroups[id]===group.id;
      const canonical = allTopics.find(topic=>belongs(topic.id));
      const reservedId=track==='trigonometry'?group.id:MATH_MODULE_SKILLS.find(skill=>skill.track===track&&skill.unit===group.id)?.topicId;
      const results=testRecords.flatMap(record=>{
        if(canonical&&record.topicIds.includes(canonical.id)||reservedId&&record.topicIds.includes(reservedId))return [{record,score:record.scorePercent}];
        const items=record.itemResults?.filter(item=>belongs(item.topicId));
        return items?.length?[{record,score:Math.round(100*items.filter(item=>item.correctOptionId===item.selectedOptionId).length/items.length)}]:
          record.topicIds.length&&record.topicIds.every(belongs)?[{record,score:record.scorePercent}]:[];
      }).sort((a,b)=>(b.record.startedAt??b.record.date).localeCompare(a.record.startedAt??a.record.date));
      const nextPractice=Number.isFinite(practice.nextDueAt)?getLocalDateKey(new Date(practice.nextDueAt)):undefined;
      const nextReview=[canonical?.nextReviewDate,nextPractice].filter((date):date is string=>Boolean(date)).sort()[0];
      return { ...group, practice, assessed, flagged, selfMastered, started, outcomes, canonical, results, nextReview };
    });
  }, [allTopics, clock, snapshot, testRecords, track]);

  const nextRecheck = Math.min(new Date(clock).setHours(24,0,0,0),...rows.flatMap(row => row.check?.recheckAt ? [+row.check.recheckAt] : []));
  useEffect(() => {
    if (!Number.isFinite(nextRecheck)) return;
    const timer = window.setTimeout(() => setClock(Date.now()), Math.max(1, nextRecheck - Date.now()));
    return () => window.clearTimeout(timer);
  }, [nextRecheck]);

  const filtered = rows.filter(row => {
    const query = search.trim().toLowerCase();
    if (query && ![row.title, ...row.practice.families.map(family => family.topic)].some(title => title.toLowerCase().includes(query))) return false;
    switch (filter) {
      case 'Not started': return !row.started;
      case 'Needs work': return row.flagged || row.practice.missed.length > 0 ||
        (row.practice.attempted > 0 && !row.practice.ready) || (row.assessed && row.check?.evidence.correctFamilyCount !== 3);
      case 'Ready for check': return row.practice.ready && Boolean(row.check?.questions.length);
      case 'Due': return row.practice.due.length > 0 || Boolean(row.nextReview&&row.nextReview<=getLocalDateKey(new Date(clock)));
      case 'Recheck due': return row.assessed && Boolean(row.check?.questions.length);
      case 'Assessed': return row.assessed;
      case 'My review flags': return row.flagged;
      case 'Self-mastered': return row.selfMastered;
      default: return true;
    }
  });
  const row = filtered.find(group => group.id === selectedId) ?? filtered[0];
  const showsPracticeMastery = hasStudyRollout(track)&&!row?.canonical;
  const practiceMastery = showsPracticeMastery&&row?getPracticeMastery(row.practice,row.check):null;
  const linkedIds = new Set(rows.flatMap(group=>group.canonical?[group.canonical.id]:[]));
  const path = linkedIds.size ? recommendNextForPath(learningPath,subjects.map(subject=>({
    ...subject,groups:subject.groups.map(group=>({...group,topics:group.topics.filter(topic=>linkedIds.has(topic.id))})),
  })),testRecords,errors,dailyStudyQueue) : undefined;
  const pathRow = rows.find(group=>group.canonical&&group.canonical.id===path?.topic?.id);
  const queueRow = dailyStudyQueue.map(item=>rows.find(group=>group.canonical?.id===item.topic.id||group.lessonIds.includes(item.topic.id)||
    hasStudyRollout(track)&&group.id===item.topic.id)).find(Boolean);
  const guidedRow = learningPath==='guided' ? rows.find(group=>!group.started&&group.lessonIds.length) : undefined;
  const recommended = pathRow ?? guidedRow ?? queueRow ?? rows.find(group => group.practice.due.length) ??
    rows.find(group => group.practice.weakest) ??
    rows.find(group => group.check?.questions.length && (group.practice.ready || group.assessed)) ??
    rows.find(group => group.practice.families.length && !group.started) ?? rows.find(group => group.practice.families.length);
  const isGuidedRecommendation = Boolean(pathRow&&path?.action==='lesson' || guidedRow&&recommended===guidedRow);
  const isQueueRecommendation = Boolean(pathRow&&path?.action==='review' || queueRow&&recommended===queueRow);
  const recommendation = isGuidedRecommendation ? 'lesson'
    : isQueueRecommendation ? 'queued review'
    : recommended?.practice.due.length ? 'review'
    : recommended?.practice.weakest ? 'weak'
    : recommended?.check?.questions.length && (recommended.practice.ready || recommended.assessed) ? 'check' : 'family';
  return <section aria-label="Practice and progress" className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
    <h3 className="font-bold">Practice and progress</h3>
    {recommended && <div className="flex flex-wrap items-center gap-2 text-sm">
      <button type="button" className={buttonStyle} onClick={() => {
        if (recommendation === 'lesson') navigateToReferenceTopic(track,{topicId:recommended.lessonIds[0],view:'learn',source:'reader'});
        else if (recommendation === 'queued review'&&recommended.canonical) startReview(recommended.canonical,'Practice Problems');
        else if (recommendation === 'queued review') onDrill('review',recommended.id);
        else if (recommendation === 'check') onOpenCheck?.(recommended.id);
        else onDrill(recommendation, recommended.id, recommendation === 'family' ? recommended.practice.families[0]?.id : undefined);
      }}>Start recommended</button>
      <span>{recommended.title} · {recommendation === 'review' ? 'Practice due' : recommendation === 'check' ? 'Skill check' :
        recommendation === 'lesson' ? 'Continue learning' : recommendation === 'queued review' ? 'Daily study queue' : 'Practice'}</span>
    </div>}
    <div className="flex flex-wrap gap-3">
      <label className="grid gap-1 text-sm font-semibold">Search skills
        <input type="search" className="min-h-11 rounded-lg border px-2" value={search} onChange={event => setSearch(event.target.value)}/>
      </label>
      <label className="grid gap-1 text-sm font-semibold">Progress filter
        <select className="min-h-11 rounded-lg border bg-white px-2" value={filter} onChange={event => setFilter(event.target.value as ProgressFilter)}>
          {filters.map(option => <option key={option}>{option}</option>)}
        </select>
      </label>
      {row && <label className="grid min-w-0 max-w-full gap-1 text-sm font-semibold">Skill to review
        <select className="min-h-11 max-w-full rounded-lg border bg-white px-2" value={row.id} onChange={event => setSelectedId(event.target.value)}>
          {filtered.map(option => <option key={option.id} value={option.id}>{option.title}</option>)}
        </select>
      </label>}
    </div>
    {!row ? <p role="status" className="text-sm text-slate-600">No skills match this filter.</p> : <>
      <p className="text-sm text-slate-700">
        {row.practice.coverage}% practice coverage · {row.practice.accuracy === null ? 'No answers yet' : row.practice.accuracy + '% latest accuracy'} · {row.practice.practiced}/{row.practice.count} problem types practiced
      </p>
      <dl className="grid grid-cols-2 gap-3 rounded-lg border p-3 text-sm sm:grid-cols-4" aria-label="Skill progress summary">
        <div><dt className="font-semibold">{showsPracticeMastery?'Practice mastery':'Mastery'}</dt>
          <dd>{row.canonical?.mastery?row.canonical.mastery+'/5':showsPracticeMastery
            ? practiceMastery===null?'Not rated':practiceMastery+'/5'
            :row.check?.evidence.status??'Not rated'}</dd></div>
        <div><dt className="font-semibold">Latest score</dt><dd>{row.results[0]?.score!==undefined?row.results[0].score+'%':row.canonical?.latestScore!=null?row.canonical.latestScore+'%':'No score yet'}</dd></div>
        <div><dt className="font-semibold">Reviews</dt><dd>{row.canonical?.reviewCount??row.results.length} {row.canonical?'topic reviews':'scored sessions'}</dd></div>
        <div><dt className="font-semibold">Next review</dt><dd>{row.nextReview&&row.nextReview<=getLocalDateKey(new Date(clock))?'Due · ':''}{formatShortReviewDate(row.nextReview)}</dd></div>
      </dl>
      {row.canonical?.recommendationNote&&<p className="text-sm">{row.canonical.recommendationNote}</p>}
      <div className="space-y-1 text-sm" aria-live="polite">
        <p><strong>Assessment readiness</strong> · {row.practice.broad ? 'Broad practice' : row.practice.ready ? 'Ready for a skill check' : row.practice.attempted ? 'Practice first' : 'No practice evidence yet'}</p>
        <p className="text-slate-600">Based on saved practice. Skill checks remain open whenever a reserved set is available.</p>
        {row.check && <p className="text-slate-700">{row.check.evidence.status} · {row.check.recheckAt
          ? 'Recheck opens ' + row.check.recheckAt.toLocaleString()
          : row.check.questions.length ? 'Skill check available' : 'Both reserved sets used'}</p>}
      </div>
      <p className="text-sm text-slate-700">{row.practice.weakest
        ? 'Weakest practiced skill · ' + row.practice.weakest.topic + ' / ' + row.practice.weakest.name.replaceAll('-', ' ')
        : 'No weak skill identified from the latest answers.'}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={buttonStyle} disabled={!row.practice.weakest} onClick={() => onDrill('weak', row.id)}>Practice weak skills</button>
        <button type="button" className={buttonStyle} disabled={!row.practice.missed.length} onClick={() => onDrill('mistakes', row.id)}>Mistake drill ({row.practice.missed.length})</button>
        <button type="button" className={buttonStyle} disabled={!row.practice.due.length} onClick={() => onDrill('review', row.id)}>Review due ({row.practice.due.length})</button>
        {row.canonical&&<button type="button" className={buttonStyle} onClick={()=>startReview(row.canonical!,'Practice Problems')}>Open topic review</button>}
        <button type="button" className={buttonStyle} disabled={!row.practice.families.length} onClick={() => onDrill('quiz', row.id)}>Start scored practice</button>
        {onOpenCheck && <button type="button" className={buttonStyle} onClick={() => onOpenCheck(row.id)}>Open skill check</button>}
      </div>
      <details open={expanded === row.id} onToggle={event => {
        if (event.currentTarget.open) setExpanded(row.id);
        else setExpanded(value => value === row.id ? '' : value);
      }}>
        <summary className="cursor-pointer py-2 text-sm font-semibold">Subskill breakdown and common errors</summary>
        <ul className="space-y-2">{row.practice.families.map(family => {
          const misses = row.practice.missed.filter(question => family.questions.includes(question));
          const traps = new Map<string,number>();
          const authored = studyMisconception(family.questions[0]);
          if(authored)traps.set(authored.title,0);
          for(const question of family.questions)for(const [name,count] of row.outcomes.get(question.key)?.trapCounts??[]){
            traps.set(name,(traps.get(name)??0)+count);
          }
          return <li key={family.id} className="space-y-2 rounded-lg border p-3 text-sm">
            <p className="font-semibold">{family.topic} · {family.name.replaceAll('-', ' ')}</p>
            <p>{family.attempted}/{family.questions.length} practiced · {family.attempted ? Math.round(100 * family.correct / family.attempted) + '% accuracy' : 'No answers yet'}</p>
            <button type="button" className={buttonStyle} onClick={() => onDrill('family', row.id, family.id)}>Practice this subskill</button>
            {[...traps].map(([name,count])=><details key={name} className="space-y-2">
              <summary className="cursor-pointer font-medium">{name} · {count} recorded {count===1?'miss':'misses'}</summary>
              {name===authored?.title&&<p className="text-sm"><FormattedMathText text={authored.correction}/></p>}
              {misses.filter(question=>mathTrapName(question,row.outcomes.get(question.key)?.choice)===name).map(question => <div key={question.key} className="space-y-1 border-t pt-2">
                <p><FormattedMathText text={question.prompt}/></p>
                <p>Your answer <FormattedMathText text={question.options.find(option => option.id === row.outcomes.get(question.key)?.choice)?.text ?? 'Choice unavailable'}/></p>
                <p><FormattedMathText text={question.explanation}/></p>
              </div>)}
              <button type="button" className={buttonStyle} onClick={() => onDrill('trap', row.id, mathTrapTarget(family.id,name))}>Practice this trap</button>
            </details>)}
          </li>;
        })}</ul>
      </details>
    </>}
  </section>;
}
