import {AEM_PRACTICE_STORAGE_KEY,AEM_PRACTICE_MAX_BYTES,validateAemPracticeHistory} from '../features/advanced-engineering-math/aemPracticeHistory';
import {LINEAR_DAILY_CREDIT_KEY,validateLinearCredit} from '../domain/practice/linearDailyCredit';
import { PRACTICE_ENGINE_KEY, MAX_PRACTICE_BYTES, validatePracticeStore } from '../domain/practice/practiceStorage';
import { LEARN_READER_STORAGE_KEY, MAX_READER_BYTES, validateLearnReaderStore } from '../domain/learn/readerProgress';
import { MANUAL_LEARN_STORAGE_KEY, MAX_MANUAL_LEARN_BYTES, validateManualLearnStore } from '../domain/learn/manualLearnTracking';
import {AID_EVENTS_STORAGE_KEY,validateAidDisclosure} from '../domain/assessment/aidEvidence';
import {CALCULATOR_SKILLS_PROGRESS_KEY,validateCalculatorSkillsProgress} from '../domain/calculator/skillsProgress';
import {CANON_SPEED_DRILL_KEY,validateSpeedDrillHistory} from '../domain/calculator/speedDrills';
import {CANON_NUMERIC_DRILLS_KEY,validateNumericDrillHistory} from '../domain/calculator/numericDrills';
import {CANON_DEVICE_QA_KEY,validateDeviceQaLedger} from '../domain/calculator/deviceQa';
import { LEARNER_SCHEMA, LEGACY_BACKUP, DATA_MODE_KEY, isSavedDailyTarget, isSavedLearnerProfile } from './learnerMigration';
import { validateAggregate } from './assessmentIntegrity';
import { LEARNING_PATH_KEY, isLearningPath } from '../domain/learning/learningPaths';
import { MATH_MOCK_REVIEW_STORAGE_KEY, validateMathMockReviewDecisions } from '../domain/exam/mathMockReviewDecisions';
import { MATH_MOCK_DRAFT_STORAGE_KEY, validateMathMockReplacementDrafts } from '../domain/exam/mathMockReplacementDrafts';

export interface StoreLike {length: number; key(index:number):string|null; getItem(key:string):string|null; setItem(key:string,value:string):void; removeItem(key:string):void}
export interface LearnerArchive {
  format:'BSECE-learner-backup';
  version:1 | 2;
  exportedAt:string;
  data:Record<string,string>;
}
export const PRE_RESTORE_RECOVERY_KEY = 'ece_board_v1010_pre_restore_backup';
const PROFILE_KEY = 'ece_board_review_profile_v3';
const DAILY_KEY = 'ece_board_review_daily_v3';
const DAILY_DATE_KEY = 'ece_board_review_daily_date_v1';
const MEMORIZED_FORMULAS_KEY = 'ece_board_memorized_formulas_v1';
const CONCEPT_NOTES_KEY = 'review_real_numbers_notes';
const QUESTION_QUEUE_KEY = 'ece_board_review_scheduled_questions_v1';
const SUPPLEMENTAL_KEYS = new Set([
  'my_notes_rational_expressions', 'sunny_notes_rational_expressions',
  CONCEPT_NOTES_KEY, QUESTION_QUEUE_KEY, 'topnotch_real_numbers_concept_mastery_v1',
  MATH_MOCK_REVIEW_STORAGE_KEY, MATH_MOCK_DRAFT_STORAGE_KEY,
]);
const MANAGED_KEYS = new Set([
  'ece_board_review_subjects_v4','ece_board_review_tests_v3','ece_board_review_errors_v3',
  DAILY_KEY, DAILY_DATE_KEY, PROFILE_KEY, MEMORIZED_FORMULAS_KEY, ...SUPPLEMENTAL_KEYS,
  LEARNER_SCHEMA,LEGACY_BACKUP,DATA_MODE_KEY,LEARNING_PATH_KEY,LEARN_READER_STORAGE_KEY,MANUAL_LEARN_STORAGE_KEY,AEM_PRACTICE_STORAGE_KEY,PRACTICE_ENGINE_KEY,LINEAR_DAILY_CREDIT_KEY,AID_EVENTS_STORAGE_KEY,CALCULATOR_SKILLS_PROGRESS_KEY,CANON_SPEED_DRILL_KEY,CANON_DEVICE_QA_KEY,CANON_NUMERIC_DRILLS_KEY,
]);
/** Restrict to known learner namespaces; never export API keys or arbitrary browser storage. */
const managed = (key:string) => MANAGED_KEYS.has(key) || key.startsWith('ece_reference_practice_evidence_v1:') ||
    /^ece_real_numbers_[a-z0-9_]+$/.test(key) || /^ece_concept_mastery_[a-z0-9_]+$/.test(key);
const objects = (value:unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);
const isCount = (value: unknown) => Number.isFinite(value) && Number(value) >= 0;

function isSavedQuestion(value: unknown): boolean {
  if (!objects(value)) return false;
  return ['id', 'questionId', 'question', 'correctOptionId', 'explanation', 'subjectName', 'subjectId', 'topicName', 'topicId',
    'lastPracticedDate', 'nextReviewDate'].every(key => typeof value[key] === 'string') &&
    ['intervalDays', 'easeFactor', 'repetitions', 'lapses', 'totalAttempts', 'successfulAttempts'].every(key => isCount(value[key])) &&
    ['Easy', 'Medium', 'Hard'].includes(String(value.difficulty)) &&
    Array.isArray(value.options) && value.options.every(option => objects(option) && typeof option.id === 'string' && typeof option.text === 'string') &&
    Array.isArray(value.history) && value.history.every(item => objects(item) && typeof item.date === 'string' && typeof item.isCorrect === 'boolean' &&
      typeof item.id === 'string' && ['Again', 'Hard', 'Good', 'Easy'].includes(String(item.grade)) &&
      isCount(item.intervalAssigned) && isCount(item.easeFactorAssigned));
}
const getKeys = (store:StoreLike) => Array.from({length:store.length},(_,i)=>store.key(i)).filter((s):s is string=>s!==null && managed(s));
function snapshotLearnerArchive(store: StoreLike, now = new Date().toISOString()): LearnerArchive {
  const data:Record<string,string> = {};
  for (const key of getKeys(store)) {
    const value = store.getItem(key);
    if (value !== null) data[key] = value;
  }
  return {format:'BSECE-learner-backup',version:2,exportedAt:now,data};
}
export function exportLearnerArchive(store:StoreLike,now=new Date().toISOString()):LearnerArchive {
  const archive = snapshotLearnerArchive(store, now);
  for (const [key, value] of Object.entries(archive.data)) {
    if(key===LEARN_READER_STORAGE_KEY){
      let parsed:unknown;
      try{if(value.length>MAX_READER_BYTES)throw new Error('Too large');parsed=JSON.parse(value);}
      catch{throw new Error('Learn Reader progress is corrupted or too large; resolve it before exporting learner data.');}
      if(!validateLearnReaderStore(parsed))throw new Error('Learn Reader progress is invalid; resolve it before exporting learner data.');
    }
    if(key===MANUAL_LEARN_STORAGE_KEY){
      let tracking:unknown;
      try{if(value.length>MAX_MANUAL_LEARN_BYTES)throw new Error('Size');tracking=JSON.parse(value);}
      catch{throw new Error('Manual Learn tracking is corrupted or too large to export.');}
      if(!validateManualLearnStore(tracking))throw new Error('Manual Learn tracking is invalid.');
    }
    if(key===AEM_PRACTICE_STORAGE_KEY){
      let parsed:unknown;
      try{if(value.length>=AEM_PRACTICE_MAX_BYTES)throw new Error('Size');parsed=JSON.parse(value);}
      catch{throw new Error('Invalid Advanced Engineering Mathematics practice history.');}
      if(!validateAemPracticeHistory(parsed))throw new Error('Invalid Advanced Engineering Mathematics practice history.');
    }
    if(key===PRACTICE_ENGINE_KEY){
      let parsed:unknown;
      try{if(value.length>MAX_PRACTICE_BYTES)throw new Error('Size');parsed=JSON.parse(value);}
      catch{throw new Error('Practice Library history is corrupted or too large to export.');}
      if(!validatePracticeStore(parsed))throw new Error('Practice Library history is invalid.');
    }
    if(key===LINEAR_DAILY_CREDIT_KEY){
      let credit:unknown;
      try{credit=JSON.parse(value);}catch{throw new Error('Invalid Linear Equations daily credit data.');}
      if(!validateLinearCredit(credit))throw new Error('Invalid Linear Equations daily credit ledger.');
    }
  }
  return archive;
}
export interface ImportPreview { keys:number; subjects:number; tests:number; errors:number; warning:string }
export function previewLearnerImport(value:unknown): {archive:LearnerArchive; preview:ImportPreview} {
  if (!objects(value)) throw new Error('Backup must be a JSON object.');
  const archive=value as unknown as LearnerArchive;
  if (archive.format!=='BSECE-learner-backup' || ![1, 2].includes(archive.version) || !objects(archive.data)) throw new Error('Unsupported learner backup format or version.');
  if (Object.keys(archive.data).length>350 || JSON.stringify(archive).length>8_000_000) throw new Error('Backup exceeds safe size limits.');
  for (const [key,raw] of Object.entries(archive.data)) {
    if (!managed(key) || typeof raw!=='string' || raw.length>5_000_000) throw new Error(`Unsupported storage entry: ${key}`);
    if (key.includes('subjects_v4') || key.includes('tests_v3') || key.includes('errors_v3') || key.startsWith('ece_reference_practice_evidence_v1:')) JSON.parse(raw);
  }
  const parseArray=(key:string)=>{
    const raw=archive.data[key];if(raw===undefined)return [];
    const parsed:unknown=JSON.parse(raw);if(!Array.isArray(parsed))throw new Error(`Expected a list in ${key}`);return parsed;
  };
  const validateEntry = (key: string, check: (value: unknown) => boolean, label: string) => {
    const raw = archive.data[key];
    if (raw === undefined) return;
    try {
      if (check(JSON.parse(raw))) return;
    } catch { /* Treat invalid JSON and invalid values alike. */ }
    throw new Error(`Invalid ${label} in learner backup.`);
  };
  validateEntry(PROFILE_KEY, isSavedLearnerProfile, 'learner profile');
  validateEntry(DAILY_KEY, isSavedDailyTarget, 'daily target');
  validateEntry(MEMORIZED_FORMULAS_KEY, value => Array.isArray(value) && value.every(id => typeof id === 'string'), 'memorized formulas');
  validateEntry(QUESTION_QUEUE_KEY, value => Array.isArray(value) && value.every(isSavedQuestion), 'scheduled questions');
  validateEntry(MATH_MOCK_REVIEW_STORAGE_KEY, validateMathMockReviewDecisions, 'mathematics mock review decisions');
  validateEntry(MATH_MOCK_DRAFT_STORAGE_KEY, validateMathMockReplacementDrafts, 'mathematics mock replacement drafts');
  validateEntry(CONCEPT_NOTES_KEY, value => objects(value) && Object.values(value).every(note =>
    objects(note) && typeof note.text === 'string' && typeof note.updatedAt === 'string'), 'Real Numbers notes');
  if (archive.data[DAILY_DATE_KEY] !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(archive.data[DAILY_DATE_KEY])) {
    throw new Error('Invalid daily target date in learner backup.');
  }
  if(archive.data[LEARN_READER_STORAGE_KEY]!==undefined){
    const raw=archive.data[LEARN_READER_STORAGE_KEY];
    let reader:unknown;
    try{if(raw.length>MAX_READER_BYTES)throw new Error('Size');reader=JSON.parse(raw);}catch{throw new Error('Invalid Learn Reader data JSON.');}
    if(!validateLearnReaderStore(reader))throw new Error('Invalid Learn Reader progress data.');
  }
  if(archive.data[MANUAL_LEARN_STORAGE_KEY]!==undefined){
    const raw=archive.data[MANUAL_LEARN_STORAGE_KEY];let tracking:unknown;
    try{if(raw.length>MAX_MANUAL_LEARN_BYTES)throw new Error('Size');tracking=JSON.parse(raw);}
    catch{throw new Error('Invalid Manual Learn tracking JSON.');}
    if(!validateManualLearnStore(tracking))throw new Error('Invalid Manual Learn tracking.');
  }
  if(archive.data[AEM_PRACTICE_STORAGE_KEY]!==undefined){
    const raw=archive.data[AEM_PRACTICE_STORAGE_KEY];let history:unknown;
    try{if(raw.length>=AEM_PRACTICE_MAX_BYTES)throw new Error('Size');history=JSON.parse(raw);}
    catch{throw new Error('Invalid Advanced Engineering Mathematics practice history JSON.');}
    if(!validateAemPracticeHistory(history))throw new Error('Invalid Advanced Engineering Mathematics practice history.');
  }
  if(archive.data[PRACTICE_ENGINE_KEY]!==undefined){
    const raw=archive.data[PRACTICE_ENGINE_KEY];let practice:unknown;
    try{if(raw.length>MAX_PRACTICE_BYTES)throw new Error('Size');practice=JSON.parse(raw);}
    catch{throw new Error('Invalid Practice Library history JSON.');}
    if(!validatePracticeStore(practice))throw new Error('Invalid Practice Library history.');
  }
  if(archive.data[LINEAR_DAILY_CREDIT_KEY]!==undefined){
    let credit:unknown;
    try{credit=JSON.parse(archive.data[LINEAR_DAILY_CREDIT_KEY]);}catch{throw new Error('Invalid Linear Equations credit JSON.');}
    if(!validateLinearCredit(credit))throw new Error('Invalid Linear Equations daily credit ledger.');
  }
  if (archive.data[LEARNING_PATH_KEY] !== undefined && !isLearningPath(archive.data[LEARNING_PATH_KEY])) throw new Error('Invalid learning-path preference.');
  if(archive.data[CALCULATOR_SKILLS_PROGRESS_KEY]!==undefined){
    let skills:unknown;
    try{skills=JSON.parse(archive.data[CALCULATOR_SKILLS_PROGRESS_KEY]);}catch{throw new Error('Invalid calculator-skills progress JSON.');}
    if(!validateCalculatorSkillsProgress(skills))throw new Error('Invalid calculator-skills progress.');
  }
  if(archive.data[CANON_SPEED_DRILL_KEY]!==undefined){
    let drills:unknown;
    try{drills=JSON.parse(archive.data[CANON_SPEED_DRILL_KEY]);}catch{throw new Error('Invalid Canon speed-drill JSON.');}
    if(!validateSpeedDrillHistory(drills))throw new Error('Invalid Canon speed-drill history.');
  }
  if(archive.data[CANON_NUMERIC_DRILLS_KEY]!==undefined){
    let numeric:unknown;
    try{numeric=JSON.parse(archive.data[CANON_NUMERIC_DRILLS_KEY]);}catch{throw new Error('Invalid Canon numerical-drill JSON.');}
    if(!validateNumericDrillHistory(numeric))throw new Error('Invalid Canon numerical-drill history.');
  }
  if(archive.data[CANON_DEVICE_QA_KEY]!==undefined){
    let deviceQa:unknown;
    try{deviceQa=JSON.parse(archive.data[CANON_DEVICE_QA_KEY]);}catch{throw new Error('Invalid Canon device-QA JSON.');}
    if(!validateDeviceQaLedger(deviceQa))throw new Error('Invalid Canon device-QA observations.');
  }
  const aidEvents=parseArray(AID_EVENTS_STORAGE_KEY);
  if(aidEvents.length>5000 || aidEvents.some(event=>!validateAidDisclosure(event)))throw new Error('Invalid calculator/aid disclosure history.');
  const subjects=parseArray('ece_board_review_subjects_v4');
  if(subjects.some(s=>!objects(s)||typeof s.id!=='string'||!Array.isArray(s.groups)||
    s.groups.some((g: any)=>!objects(g)||typeof g.id!=='string'||!Array.isArray(g.topics)||
      g.topics.some((t: any)=>!objects(t)||typeof t.id!=='string'||typeof t.name!=='string'||
        (t.activityHistory!==undefined && (!Array.isArray(t.activityHistory)||t.activityHistory.some((a: any)=>
          !objects(a)||typeof a.score!=='number'||!Number.isFinite(a.score)||a.score<0||a.score>100)))))))
    throw new Error('Invalid subject structure: groups, topics or activity records are malformed.');
  const tests=parseArray('ece_board_review_tests_v3');
  if(tests.some(t=>!objects(t)||typeof t.id!=='string'||typeof t.subjectId!=='string'||
    !validateAggregate(t as Parameters<typeof validateAggregate>[0]) ||
    (t.itemResults!==undefined && (!Array.isArray(t.itemResults)||t.itemResults.length!==t.questions))))
    throw new Error('Invalid test records: counts or item data do not match.');
  const errors=parseArray('ece_board_review_errors_v3');
  if(errors.some(e=>!objects(e)||typeof e.id!=='string'))throw new Error('Invalid error records.');
  // Old schema/provenance must NOT accidentally receive a v10.10 verified status.
  for(const test of tests) {
    if (test.provenance==='automatic' && test.itemResults) {
      if (test.itemResults.some((item:unknown)=>!objects(item)||typeof (item as {questionId?:unknown}).questionId!=='string'||typeof (item as {correctOptionId?:unknown}).correctOptionId!=='string'))
        throw new Error('Invalid question evidence.');
    }
  }
  return {archive,preview:{keys:Object.keys(archive.data).length,subjects:subjects.length,tests:tests.length,errors:errors.length,
    warning:'Restoring replaces learner records covered by the backup, including progress, notes, and practice history. Export existing data first. The application reloads after restoration.'}};
}
export function restoreLearnerArchive(store:StoreLike,archive:LearnerArchive):void {
  previewLearnerImport(archive); // fully validate before touching storage
  const before:Record<string,string|null>={};
  const affected=new Set([...getKeys(store).filter(key => {
    // Earlier backups may lack one or both editorial ledgers.
    if ((key === MATH_MOCK_REVIEW_STORAGE_KEY || key === MATH_MOCK_DRAFT_STORAGE_KEY) && !(key in archive.data)) return false;
    return archive.version === 2 || !SUPPLEMENTAL_KEYS.has(key);
  }),...Object.keys(archive.data),LEARNER_SCHEMA]);
  for (const key of affected) before[key]=store.getItem(key);
  // Stage the latest recovery copy before modifying learner data. If storage
  // cannot fit the snapshot, abort while all learner records are still intact.
  store.setItem(PRE_RESTORE_RECOVERY_KEY,JSON.stringify(snapshotLearnerArchive(store)));
  try {
    for(const key of affected) if(!(key in archive.data)) store.removeItem(key);
    for(const [key,raw] of Object.entries(archive.data))store.setItem(key,raw);
    // 10.10 schema marker bypasses v10.8 legacy migration on reload.
    store.setItem(LEARNER_SCHEMA,'10.10');
  } catch(error) {
    // Release space used by imported values before attempting to write back originals.
    for (const key of affected) {
      try {if(store.getItem(key)!==before[key])store.removeItem(key);} catch { /* Recovery copy remains available. */ }
    }
    for(const [key,previous] of Object.entries(before)){
      try {if(previous!==null && store.getItem(key)!==previous)store.setItem(key,previous);} catch{/* recovery copy remains available */}
    }
    throw error;
  }
}
