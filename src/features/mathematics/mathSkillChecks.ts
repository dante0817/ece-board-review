import type { TestRecord } from '../../types';
import { gradeResponses } from '../../domain/assessment/grading';
import { buildOptionOrders } from '../../domain/assessment/optionOrder';
import { mathCheckCompletionTime, RECHECK_DELAY_MS } from './mathCheckTiming';
import { canonicalSkillId, getIndependentSkillEvidence } from '../../domain/curriculum/skillCatalog';
import { MATH_SKILL_CHECK_VERSION, MATH_STUDY_TRACKS, mathSkillCheckSubjectId, type MathStudyTrack } from './mathStudyTracks';
import { geometrySkillBanks } from './skill-banks/geometry';
import { planeGeometryLessonBanks } from './skill-banks/planeGeometryLessons';
import { analyticGeometryLessonBanks } from './skill-banks/analyticGeometryLessons';
import { solidSkillBanks } from './skill-banks/solid';
import { solidGeometryFoundations } from './skill-banks/solidGeometryFoundations';
import { solidGeometryApplications } from './skill-banks/solidGeometryApplications';
import { calculusSkillBanks } from './skill-banks/calculus';
import { calculusLessonSkillBanks } from './skill-banks/calculusLessons';
import { differentialCalculusFoundations } from './skill-banks/differentialCalculusFoundations';
import { differentialCalculusApplications } from './skill-banks/differentialCalculusApplications';
import { integralCalculusFoundations } from './skill-banks/integralCalculusFoundations';
import { integralCalculusApplications } from './skill-banks/integralCalculusApplications';
import { statisticsSkillBanks } from './skill-banks/statistics';
import { statisticsDataAndCounting } from './skill-banks/statisticsDataAndCounting';
import { statisticsProbabilityModels } from './skill-banks/statisticsProbabilityModels';
import { statisticsInference } from './skill-banks/statisticsInference';
import { statisticsRegressionAndDesign } from './skill-banks/statisticsRegressionAndDesign';
import { differentialEquationSkillBanks } from './skill-banks/differentialEquations';
import { differentialEquationFoundations } from './skill-banks/differentialEquationFoundations';
import { differentialEquationHigherOrder } from './skill-banks/differentialEquationHigherOrder';
import { differentialEquationLaplace } from './skill-banks/differentialEquationLaplace';
import { advancedSkillBanks } from './skill-banks/advanced';
import { advancedEngineeringSeries } from './skill-banks/advancedEngineeringSeries';
import { advancedEngineeringEquations } from './skill-banks/advancedEngineeringEquations';
import { advancedEngineeringNumerics } from './skill-banks/advancedEngineeringNumerics';
import { sharedSkillBanks } from './skill-banks/shared';
import { electromagneticLessonChecks } from '../shared-math/electromagneticStudyCoverage';
import { signalProcessingLessonChecks } from '../shared-math/signalProcessingStudyCoverage';
import { controlSystemsLessonChecks } from '../shared-math/controlSystemsStudyCoverage';

const mathSkills = [
  ...geometrySkillBanks, ...planeGeometryLessonBanks, ...analyticGeometryLessonBanks, ...solidSkillBanks,
  ...calculusSkillBanks, ...calculusLessonSkillBanks, ...statisticsSkillBanks,
  ...statisticsDataAndCounting, ...statisticsProbabilityModels, ...statisticsInference, ...statisticsRegressionAndDesign,
  ...solidGeometryFoundations, ...solidGeometryApplications,
  ...differentialCalculusFoundations, ...differentialCalculusApplications,
  ...integralCalculusFoundations, ...integralCalculusApplications,
  ...differentialEquationSkillBanks, ...differentialEquationFoundations, ...differentialEquationHigherOrder,
  ...differentialEquationLaplace, ...advancedSkillBanks, ...advancedEngineeringSeries,
  ...advancedEngineeringEquations, ...advancedEngineeringNumerics, ...sharedSkillBanks,
  ...electromagneticLessonChecks, ...signalProcessingLessonChecks, ...controlSystemsLessonChecks,
].map(bank=>{
  const topicId = bank.lessonId ?? `math-skill:${bank.track}:${bank.unit.toLowerCase()}`;
  return {
    track: bank.track,
    unit: bank.unit,
    lessonId: bank.lessonId,
    name: bank.name,
    topicId,
    skillId: canonicalSkillId(topicId,bank.name),
    questions: bank.families.flatMap(family=>{
      const familyId = `${topicId}:${family.id}`;
      return family.variants.map((variant,index)=>({
        ...variant, familyId, topicId, subskill:bank.name, id:`${familyId}:v${index+1}`,
      }));
    }),
  };
});
export const MATH_MODULE_SKILLS = mathSkills.filter(skill=>!skill.lessonId);
export const MATH_LESSON_SKILLS = mathSkills.filter(skill=>skill.lessonId);

export type MathModuleSkill = typeof MATH_MODULE_SKILLS[number];

export function mathSkillCheckState(skill: MathModuleSkill, records: readonly TestRecord[], now: Date) {
  const subjectId = mathSkillCheckSubjectId(skill.track);
  const checks = records.filter(record=>
    record.subjectId === subjectId && record.curriculumVersion === MATH_SKILL_CHECK_VERSION &&
    record.topicIds.includes(skill.topicId),
  );
  const seen = new Set(checks.flatMap(record=>(record.itemResults ?? []).map(item=>item.questionId)));
  const nextByFamily = new Map<string, MathModuleSkill['questions'][number]>();
  for (const question of skill.questions) {
    if (!seen.has(question.id) && !nextByFamily.has(question.familyId)) nextByFamily.set(question.familyId,question);
  }
  const last = Math.max(-Infinity, ...checks.map(mathCheckCompletionTime).filter(time => time <= now.getTime()));
  const recheckTime = last + RECHECK_DELAY_MS;
  const recheckAt = nextByFamily.size === 3 && recheckTime > now.getTime() ? new Date(recheckTime) : null;
  const evidence = getIndependentSkillEvidence(skill.skillId,checks,now,skill.questions,MATH_SKILL_CHECK_VERSION,mathCheckCompletionTime);
  const families = [...new Set(skill.questions.map(question => question.familyId))].map(id => ({
    id, label: id.slice(skill.topicId.length + 1).replaceAll('-', ' '),
    remaining: skill.questions.filter(question => question.familyId === id && !seen.has(question.id)).length,
    outcome: evidence.familyResults.get(id),
  }));
  return {
    evidence, families,
    recheckAt,
    questions: nextByFamily.size === 3 && !recheckAt ? [...nextByFamily.values()] : [],
  };
}

export function startMathSkillCheck(skill: MathModuleSkill, records: readonly TestRecord[], now: Date) {
  const {questions} = mathSkillCheckState(skill,records,now);
  if (!questions.length) return null;
  const subjectId = mathSkillCheckSubjectId(skill.track);
  const items = questions.map(question=>({
    subjectId, questionId:question.id, topicId:skill.topicId, questionFamilyId:question.familyId, skillId:skill.skillId,
    options:question.options.map((text,index)=>({id:String(index),text})),
    correctOptionId:String(question.correctIndex),
  }));
  return {
    skill, subjectId, questions, items,
    optionOrders:buildOptionOrders(items.map(item=>({id:item.questionId,options:item.options}))),
    attemptId:questions.map(question=>question.id).join('|'),
    startedAt:now.toISOString(),
  };
}

type MathSkillCheckAttempt = NonNullable<ReturnType<typeof startMathSkillCheck>>;

export function finishMathSkillCheck(
  attempt: MathSkillCheckAttempt, responses: Readonly<Record<string,string>>, date: string, now: Date,
): Omit<TestRecord,'id'|'scorePercent'> {
  const {grade,results}=gradeResponses(attempt.items,responses,attempt.optionOrders);
  return {
    ...grade, attemptId:attempt.attemptId, subjectId:attempt.subjectId, date, startedAt:attempt.startedAt, completedAt:now.toISOString(),
    testType:`${MATH_STUDY_TRACKS[attempt.skill.track]} · ${attempt.skill.name} skill check`,
    topicIds:[attempt.skill.topicId], itemResults:results, curriculumVersion:MATH_SKILL_CHECK_VERSION,
    timeMinutes:Math.max(0,Math.round((now.getTime()-Date.parse(attempt.startedAt))/600)/100),
    provenance:'automatic', assessmentMode:'strict', scope:'topic', selfAttested:true,
    assistanceUsed:false, pausedSeconds:0, notes:attempt.skill.lessonId
      ? 'Self-attested study skill check from the separate lesson bank.'
      : 'Self-attested study skill check from the separate module bank.',
  };
}
