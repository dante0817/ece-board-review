import type { CatalogQuestion } from '../../domain/practice/catalog';
import { isPracticeExpired, type PracticeStore } from '../../domain/practice/practiceStorage';
import type { AEMPracticeHistory } from '../advanced-engineering-math/aemPracticeHistory';
import trigCurriculum from '../trigonometry/curriculum.json';
import { FULL_PRACTICE_CATALOG, mathStudyLesson } from './mathModulePractice';
import type { MathPracticeTrack } from './mathStudyTracks';
import { getLocalDateKey } from '../../utils/date';
import { addDays, computeNextQuestionInterval } from '../../utils/questionSpacedRepetition';
import { CURATED_MATH_CHALLENGES, studyMisconception } from './mathStudyRollout';

export const MATH_DRILL_LABELS = {
  weak: 'Practice weak skills',
  mistakes: 'Mistake drill',
  challenge: '5-question timed challenge',
  family: 'Subskill practice',
  trap: 'Practice this trap',
  review: 'Scheduled review',
  quiz: 'Scored practice quiz',
  mixed: 'Mixed Drill',
} as const;

export type MathDrill = keyof typeof MATH_DRILL_LABELS;
export const MATH_CHALLENGE_LENGTH = 5;
export const MATH_CHALLENGE_TIMES = [90, 150, 240] as const;
export const MATH_CHALLENGE_ID_PREFIX = 'math-challenge-';
export const MATH_CHALLENGE_VERSION = 'math-timed-practice-v1';
export const MATH_SCORED_ID_PREFIX = 'math-scored-practice-';
export const MATH_CHALLENGE_AUTO_PREFIX = MATH_CHALLENGE_ID_PREFIX + 'auto-';
export const MATH_SCORED_VERSION = 'math-scored-practice-v1';
export const MATH_CHALLENGE_SETS = [
  { id: 'foundations', title: 'Foundations', seconds: 90, description: 'Prioritizes basic questions.' },
  { id: 'mixed', title: 'Mixed review', seconds: 150, description: 'Samples topics across the subject.' },
  { id: 'advanced', title: 'Advanced practice', seconds: 240, description: 'Prioritizes advanced and applied questions.' },
] as const;

export function mathChallengeSet(questions: readonly CatalogQuestion[], setId: string) {
  const authored=CURATED_MATH_CHALLENGES.find(set=>set.id===setId);
  if(authored){
    const byKey=new Map(questions.map(question=>[question.key,question]));
    return authored.items.flatMap(({key})=>{
      const question=byKey.get(key);
      return question?[question]:[];
    });
  }
  const pool=shuffled(questions);
  const rank=(question:CatalogQuestion)=>{
    if(setId==='foundations')return question.difficulty==='Basic'?0:question.difficulty==='Intermediate'?1:2;
    if(setId==='advanced')return question.difficulty==='Advanced'||question.difficulty==='Board-level'?0:question.problemType==='Application'?1:2;
    return 0;
  };
  pool.sort((a,b)=>rank(a)-rank(b));
  const distinct = new Set<string>();
  const spread = pool.filter(question=>{
    const group=mathPracticeGroupForTopic(question.topicId) ?? question.topicId;
    if(distinct.has(group))return false;
    distinct.add(group);
    return true;
  });
  return [...new Set([...spread,...pool])].sort((a,b)=>rank(a)-rank(b)).slice(0,MATH_CHALLENGE_LENGTH);
}

const trigGroupByLesson = new Map(trigCurriculum.topics.flatMap(topic =>
  topic.subtopics.map(lesson => [lesson.id, topic.id] as const)));

export function mathPracticeTrackForTopic(topicId: string | undefined): MathPracticeTrack | '' {
  if (!topicId) return '';
  return trigGroupByLesson.has(topicId) ? 'trigonometry' : mathStudyLesson(topicId)?.track ?? '';
}

export function mathPracticeGroupForTopic(topicId: string | undefined) {
  if (!topicId) return undefined;
  return trigGroupByLesson.get(topicId) ?? mathStudyLesson(topicId)?.unit;
}

export function mathPracticePool(track: MathPracticeTrack, groupId?: string): CatalogQuestion[] {
  return FULL_PRACTICE_CATALOG.filter(question =>
    mathPracticeTrackForTopic(question.topicId) === track &&
    (!groupId || mathPracticeGroupForTopic(question.topicId) === groupId));
}

type Outcome = { correct: boolean; at: number; choice?: string; dueAt?: number; trapCounts?: ReadonlyMap<string,number> };

export function mathTrapName(question: CatalogQuestion, choice?: string): string {
  const trap=studyMisconception(question);
  if(trap)return trap.title;
  const tidy = (text: string) => text.trim().replaceAll('−','-').replaceAll(' ','');
  const selected=tidy(question.options.find(option=>option.id===choice)?.text??'');
  const expected=tidy(question.options.find(option=>option.id===question.correctOptionId)?.text??'');
  const numeric=(value:string)=>{
    const match=value.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))(?:\/([+-]?(?:\d+(?:\.\d*)?|\.\d+)))?$/);
    return match?Number(match[1])/Number(match[2]??1):NaN;
  };
  const a=numeric(selected);
  const b=numeric(expected);
  const nearly=(x:number,y:number)=>Math.abs(x-y)<=1e-10*Math.max(Math.abs(x),Math.abs(y));
  if(Number.isFinite(a)&&Number.isFinite(b)&&a!==b&&a!==0&&b!==0){
    if(nearly(a,-b))return 'Opposite sign';
    if(nearly(a*b,1))return 'Reciprocal of the answer';
    const factor=Math.log10(a/b);
    if(Number.isFinite(factor)&&Math.abs(factor)>=1&&nearly(factor,Math.round(factor)))return 'Power-of-ten difference';
  }
  const parts=(value:string)=>/^\([^,]+,[^,]+\)$/.test(value)?value.slice(1,-1).split(','):[];
  const pair=parts(selected);
  const answerPair=parts(expected);
  if(pair.length===2&&answerPair.length===2&&pair[0]!==pair[1]&&pair[0]===answerPair[1]&&pair[1]===answerPair[0])return 'Reversed coordinates';
  return 'Other incorrect choices';
}

export function mathTrapTarget(familyId:string,name:string) {
  return JSON.stringify([familyId,name]);
}

export function mathPracticeFamilyId(question: CatalogQuestion) {
  return JSON.stringify([question.topicId, question.familyId || question.subskill]);
}

/** Latest submitted result on the current revision, including preexisting library and AEM attempts. */
export function latestMathPracticeAnswers(
  questions: readonly CatalogQuestion[], store: PracticeStore, legacyAem?: AEMPracticeHistory, now = Date.now(),
) {
  const catalog = new Map(questions.map(question => [question.key, question]));
  const histories = new Map<string, Map<string, Outcome>>();
  const activeTimed = new Set(store.sessions.filter(session =>
    (session.mode === 'timed' || session.id.startsWith(MATH_SCORED_ID_PREFIX)) &&
    !session.endedAt && !isPracticeExpired(session, now)).map(session => session.id));
  const remember = (key: string, correct: boolean, date: string, choice: string, attempt: string) => {
    const at = Date.parse(date);
    if (!Number.isFinite(at)) return;
    const history = histories.get(key) ?? new Map<string,Outcome>();
    history.set(attempt,{ correct, at, choice });
    histories.set(key,history);
  };
  for (const question of questions) {
    const first = store.firstAttempts[question.key];
    if (first?.revision === question.revision && !activeTimed.has(first.sessionId)) remember(question.key, first.correct, first.at, first.chosenOptionId,
      first.sessionId.startsWith('native-') ? first.at : first.sessionId);
    const native = store.nativeAttempts?.[question.key];
    if (native?.revision === question.revision) remember(question.key, native.correct, native.at, native.chosenOptionId,native.at);
    if (mathPracticeTrackForTopic(question.topicId) !== 'advanced-engineering-math') continue;
    const legacy = legacyAem?.questions[question.legacyId];
    if (legacy) remember(question.key, legacy.lastCorrect, legacy.lastAt, String(legacy.lastSelected),'aem');
  }
  for (const session of store.sessions) {
    if (activeTimed.has(session.id)) continue;
    for (const [key, answer] of Object.entries(session.answers)) {
      const question = catalog.get(key);
      if (!question || session.revisions[key] !== question.revision) continue;
      if (!question.options.some(option => option.id === answer)) continue;
      const first = store.firstAttempts[key];
      const date = session.answeredAt?.[key] ??
        (first?.sessionId === session.id ? first.at : session.endedAt ?? session.createdAt);
      remember(key, answer === question.correctOptionId, date, answer,session.id);
    }
  }
  const outcomes = new Map<string,Outcome>();
  for(const [key,history] of histories){
    const level=catalog.get(key)?.difficulty;
    const difficulty=level==='Basic'?'Easy':level==='Intermediate'?'Medium':'Hard';
    let interval=0;
    let ease=2.5;
    let repetitions=0;
    let lastDay='';
    let lastCorrect=false;
    const attempts=[...history.values()].sort((a,b)=>a.at-b.at);
    const trapCounts=new Map<string,number>();
    for(const attempt of attempts){
      if(!attempt.correct){
        const name=mathTrapName(catalog.get(key)!,attempt.choice);
        trapCounts.set(name,(trapCounts.get(name)??0)+1);
      }
      const day=getLocalDateKey(new Date(attempt.at));
      // Repeating a correct answer on the same day doesn't show retention over another interval.
      if(day===lastDay&&lastCorrect&&attempt.correct)continue;
      const next=computeNextQuestionInterval(difficulty,interval,ease,repetitions,attempt.correct?'Good':'Again');
      ({nextInterval:interval,nextEaseFactor:ease,nextRepetitions:repetitions}=next);
      lastDay=day;
      lastCorrect=attempt.correct;
    }
    const dueAt=Date.parse(addDays(lastDay,interval)+'T00:00:00');
    outcomes.set(key,{...attempts[attempts.length-1],dueAt,trapCounts});
  }
  return outcomes;
}

export function mathPracticeProgress(questions: readonly CatalogQuestion[], outcomes: ReadonlyMap<string, Outcome>, now = Date.now()) {
  const families = new Map<string, {
    id: string; name: string; topic: string; questions: CatalogQuestion[]; attempted: number; correct: number;
  }>();
  for (const question of questions) {
    const name = question.familyId || question.subskill;
    const id = mathPracticeFamilyId(question);
    const label = name === question.topicId ? question.subskill : name;
    const family = families.get(id) ?? { id, name: label, topic: question.topic, questions: [], attempted: 0, correct: 0 };
    const result = outcomes.get(question.key);
    family.questions.push(question);
    if (result) family.attempted += 1;
    if (result?.correct) family.correct += 1;
    families.set(id, family);
  }
  const attempted = questions.filter(question => outcomes.has(question.key)).length;
  const missed = questions.filter(question => outcomes.get(question.key)?.correct === false);
  const count = families.size;
  const practiced = [...families.values()].filter(family => family.attempted > 0);
  const coverage = questions.length ? Math.round(attempted / questions.length * 100) : 0;
  const accuracy = attempted ? Math.round((attempted - missed.length) / attempted * 100) : null;
  const ready = attempted > 0 && attempted / questions.length >= .6 &&
    (attempted - missed.length) / attempted >= .75 && practiced.length / count >= .7 &&
    practiced.every(family => family.correct / family.attempted >= .5);
  const broad = ready && attempted / questions.length >= .9 && (attempted - missed.length) / attempted >= .85 &&
    practiced.length === count && practiced.every(family =>
      family.attempted >= Math.min(2, family.questions.length) && family.correct / family.attempted >= .75);
  const due = questions.filter(question => {
    const answer = outcomes.get(question.key);
    return answer?.dueAt !== undefined && now >= answer.dueAt;
  });
  const weakest = practiced.sort((a, b) => a.correct / a.attempted - b.correct / b.attempted ||
    a.attempted / a.questions.length - b.attempted / b.questions.length)[0];
  const nextDueAt=Math.min(...questions.flatMap(question=>{
    const dueAt=outcomes.get(question.key)?.dueAt;
    return dueAt!==undefined?[dueAt]:[];
  }));
  return { attempted, missed, count, practiced: practiced.length, coverage, accuracy, ready, broad, due, nextDueAt,
    families: [...families.values()],
    weakest: weakest && weakest.correct < weakest.attempted ? weakest : undefined };
}

function shuffled<T>(values: readonly T[]) {
  const pool = [...values];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

export function selectMathDrill(
  purpose: MathDrill, questions: readonly CatalogQuestion[], outcomes: ReadonlyMap<string, Outcome>,
  target?: string, now = Date.now(),
): CatalogQuestion[] {
  if (purpose === 'challenge') {
    return mathChallengeSet(questions,target??'mixed');
  }
  if (purpose === 'mixed') return mathChallengeSet(questions, 'mixed');
  if (purpose === 'quiz') return shuffled(questions).slice(0, 10);
  const progress = mathPracticeProgress(questions, outcomes, now);
  if (purpose === 'review') return progress.due.sort((a,b)=>outcomes.get(a.key)!.at - outcomes.get(b.key)!.at).slice(0, 10);
  if (purpose === 'trap') {
    for(const family of progress.families){
      if(family.id===target)return progress.missed.filter(question=>mathPracticeFamilyId(question)===target).slice(0,10);
      const authored=family.questions.find(question=>studyMisconception(question)&&
        mathTrapTarget(family.id,mathTrapName(question))===target);
      if(authored){
        return [...family.questions].sort((a,b)=>Number(outcomes.get(a.key)?.correct??false)-Number(outcomes.get(b.key)?.correct??false)).slice(0,10);
      }
      const name=family.questions.flatMap(question=>[...(outcomes.get(question.key)?.trapCounts?.keys()??[])])
        .find(value=>mathTrapTarget(family.id,value)===target);
      if(name){
        const named=family.questions.filter(question=>outcomes.get(question.key)?.trapCounts?.has(name));
        const unresolved=named.filter(question=>{
          const outcome=outcomes.get(question.key);
          return outcome?.correct===false&&mathTrapName(question,outcome.choice)===name;
        });
        const fresh=name==='Other incorrect choices'?[]:family.questions.filter(question=>
          !outcomes.has(question.key)&&question.options.some(option=>option.id!==question.correctOptionId&&mathTrapName(question,option.id)===name));
        return [...new Set([...unresolved,...fresh,...named])].slice(0,10);
      }
    }
    return [];
  }
  if (purpose === 'family') return questions.filter(question => mathPracticeFamilyId(question) === target)
    .sort((a,b)=>Number(outcomes.has(a.key))-Number(outcomes.has(b.key))).slice(0, 5);
  if (purpose === 'mistakes') {
    return progress.missed.sort((a, b) => outcomes.get(b.key)!.at - outcomes.get(a.key)!.at).slice(0, 10);
  }
  const weakest = progress.weakest;
  if (!weakest) return [];
  return weakest.questions.filter(question => !outcomes.get(question.key)?.correct)
    .sort((a, b) => Number(outcomes.has(a.key)) - Number(outcomes.has(b.key))).slice(0, 5);
}
