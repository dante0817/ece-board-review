import {saveLearnerStorage} from '../../utils/mobileStorageHealth';
import { getDedicatedMathScreen, type DedicatedMathScreen } from '../../utils/mathTopicNavigation';
import type { LearnLesson } from './lessonTypes';

export const LEARN_READER_STORAGE_KEY='ece_learn_reader_v1';
export const RECENT_MATH_LESSON_CHANGED='ece:recent-math-lesson-changed';
export const MAX_READER_BYTES=1_000_000;
export interface TopicReaderProgress {
  lastSectionId:string;
  completedSectionIds:string[];
  bookmarkedSectionIds:string[];
  contentVersion:number;
  updatedAt:string;
}
export interface LearnReaderStore {
  schemaVersion:1;
  fontSize:'normal'|'large';
  topics:Record<string,TopicReaderProgress>;
  recentMathLesson?:RecentMathLesson;
}
const mathLessonScreens=['trigonometry','plane-geometry','analytic-geometry','solid-mensuration',
  'differential-calculus','integral-calculus','differential-equations','advanced-engineering-math','probability-statistics'] as const;
interface RecentMathLesson {
  screen:typeof mathLessonScreens[number]|DedicatedMathScreen;
  topicId:string;
  title:string;
}
const ID=/^[a-z0-9][a-z0-9-]{0,79}$/i;
const isObj=(v:unknown):v is Record<string,unknown>=>v!==null && typeof v==='object' && !Array.isArray(v);
const idsValid=(v:unknown)=>Array.isArray(v) && v.length<=150 && v.every(x=>typeof x==='string' && ID.test(x)) && new Set(v).size===v.length;
export function emptyReaderStore():LearnReaderStore {return {schemaVersion:1,fontSize:'normal',topics:{}};}
export function validateLearnReaderStore(value:unknown):value is LearnReaderStore {
  if (!isObj(value) || value.schemaVersion!==1 || (value.fontSize!=='normal'&&value.fontSize!=='large') || !isObj(value.topics)) return false;
  return Object.entries(value.topics).every(([key,v])=>ID.test(key) && isObj(v) &&
    typeof v.lastSectionId==='string' && ID.test(v.lastSectionId) &&
    idsValid(v.completedSectionIds) && idsValid(v.bookmarkedSectionIds) &&
    Number.isInteger(v.contentVersion) && typeof v.contentVersion==='number' && v.contentVersion>=1 && v.contentVersion<=10000 &&
    typeof v.updatedAt==='string' && v.updatedAt.length<=40 && !Number.isNaN(Date.parse(v.updatedAt)));
}
function decodeReaderStore(raw:string|null):LearnReaderStore|null {
  if(raw===null)return emptyReaderStore();
  if(raw.length>MAX_READER_BYTES)return null;
  try {const value:unknown=JSON.parse(raw);return validateLearnReaderStore(value)?value:null;}catch{return null;}
}
export function parseReaderStore(raw:string|null):LearnReaderStore {
  return decodeReaderStore(raw)??emptyReaderStore();
}
export function readReaderStore():LearnReaderStore {
  try{return typeof localStorage!=='undefined'?parseReaderStore(localStorage.getItem(LEARN_READER_STORAGE_KEY)):emptyReaderStore();}catch{return emptyReaderStore();}
}

function isRecentMathLesson(value:unknown):value is RecentMathLesson {
  if(!isObj(value)||typeof value.topicId!=='string'||!ID.test(value.topicId)||
    typeof value.title!=='string'||!value.title.trim()||value.title.length>256||typeof value.screen!=='string')return false;
  return mathLessonScreens.some(screen=>screen===value.screen)||getDedicatedMathScreen(value.topicId)===value.screen;
}

export function readRecentMathLesson():RecentMathLesson|null {
  const recent=readReaderStore().recentMathLesson;
  return isRecentMathLesson(recent)?recent:null;
}

export async function rememberMathLesson(recent:{screen:string;topicId:string;title:string}):Promise<boolean> {
  if(!isRecentMathLesson(recent))return false;
  const saved=await commitReaderChange(latest=>{
    const old=latest.recentMathLesson;
    if(old&&old.screen===recent.screen&&old.topicId===recent.topicId&&old.title===recent.title)return latest;
    return {...latest,recentMathLesson:recent};
  });
  if(saved&&typeof window!=='undefined')window.dispatchEvent(new Event(RECENT_MATH_LESSON_CHANGED));
  return Boolean(saved);
}
export function saveReaderStore(next:LearnReaderStore):boolean {
  try {
    const raw=JSON.stringify(next);
    if(raw.length>MAX_READER_BYTES||!validateLearnReaderStore(next) || typeof localStorage==='undefined')return false;
    return saveLearnerStorage(LEARN_READER_STORAGE_KEY,raw);
  }catch{return false;}
}

/** Save a single reader action against the latest data, including changes from other tabs. */
export async function commitReaderChange(change:(latest:LearnReaderStore)=>LearnReaderStore):Promise<LearnReaderStore|null> {
  const commit=()=>{
    const current=decodeReaderStore(localStorage.getItem(LEARN_READER_STORAGE_KEY));
    if(!current)return null; // Preserve unreadable data for recovery.
    const next=change(current);
    return next===current||saveReaderStore(next)?next:null;
  };
  try {
    if(typeof navigator!=='undefined' && navigator.locks) {
      return await navigator.locks.request(LEARN_READER_STORAGE_KEY,commit);
    }
    return commit();
  } catch {return null;}
}
export function resolveReaderProgress(lesson:LearnLesson,store:LearnReaderStore):TopicReaderProgress {
  const existing=store.topics[lesson.id];
  const validIds=new Set(lesson.sections.map(s=>s.id));
  const initial=lesson.sections[0]?.id || 'overview';
  return {
    lastSectionId:existing && validIds.has(existing.lastSectionId)?existing.lastSectionId:initial,
    completedSectionIds:existing?.completedSectionIds.filter(id=>validIds.has(id))||[],
    bookmarkedSectionIds:existing?.bookmarkedSectionIds.filter(id=>validIds.has(id))||[],
    contentVersion:lesson.contentVersion,
    updatedAt:existing?.updatedAt||new Date(0).toISOString(),
  };
}
export function updateReaderTopic(lesson:LearnLesson, store:LearnReaderStore,patch:Partial<Pick<TopicReaderProgress,'lastSectionId'|'completedSectionIds'|'bookmarkedSectionIds'>>):LearnReaderStore {
  const topic={...resolveReaderProgress(lesson,store),...patch,contentVersion:lesson.contentVersion,updatedAt:new Date().toISOString()};
  return {...store,topics:{...store.topics,[lesson.id]:topic}};
}
