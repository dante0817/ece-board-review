import { getHeldOutRevision } from './mathTosPracticePolicy';

const KEY = 'ece_math_mock_in_progress_v1';

interface MathMockDraftStorage {
  read(): Promise<{ value: string | null }>;
  write(data: { value: string }): Promise<void>;
  clear(): Promise<void>;
}

let nativeStorage: MathMockDraftStorage | undefined;
let nativeDraft: string | null = null;
let pendingWrite = Promise.resolve(true);

export async function initializeMathMockDraftStorage(storage: MathMockDraftStorage) {
  const { value } = await storage.read();
  nativeDraft = value;
  nativeStorage = storage;
}

export interface MathMockInProgress {
  scope: string;
  revision: string;
  attemptId: string;
  startedAt: number;
  deadline: number;
  submittedAt?: number;
  questionIds: string[];
  optionOrders: Record<string, string[]>;
  answers: Record<string, string>;
  flaggedIds: string[];
  currentIndex: number;
  viewedTimeMs: Record<string, number>;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(id => typeof id === 'string');

export function readMathMockInProgress(): MathMockInProgress | null {
  try {
    const raw = nativeStorage ? nativeDraft : localStorage.getItem(KEY);
    const value: unknown = JSON.parse(raw ?? 'null');
    if (!isRecord(value) || typeof value.scope !== 'string' || typeof value.revision !== 'string' ||
        !getHeldOutRevision(value.scope) || typeof value.attemptId !== 'string' || !value.attemptId ||
        typeof value.startedAt !== 'number' || !Number.isSafeInteger(value.startedAt) || value.startedAt < 0 ||
        typeof value.deadline !== 'number' || !Number.isSafeInteger(value.deadline) ||
        value.deadline <= value.startedAt || value.deadline > 8.64e15 ||
        (value.submittedAt !== undefined &&
          (typeof value.submittedAt !== 'number' || !Number.isSafeInteger(value.submittedAt) ||
            value.submittedAt < value.startedAt || value.submittedAt > value.deadline)) ||
        !isStringArray(value.questionIds) || !value.questionIds.length ||
        !isStringArray(value.flaggedIds) || typeof value.currentIndex !== 'number' ||
        !Number.isInteger(value.currentIndex) || value.currentIndex < 0 || value.currentIndex >= value.questionIds.length ||
        !isRecord(value.optionOrders) || !Object.values(value.optionOrders).every(isStringArray) ||
        !isRecord(value.answers) || !Object.values(value.answers).every(answer => typeof answer === 'string') ||
        !isRecord(value.viewedTimeMs) || !Object.values(value.viewedTimeMs).every(ms =>
          typeof ms === 'number' && Number.isSafeInteger(ms) && ms >= 0 && ms <= Number(value.deadline) - Number(value.startedAt))) {
      return null;
    }
    return value as unknown as MathMockInProgress;
  } catch {
    return null;
  }
}

function updateDraft(change: (current: MathMockInProgress | null) => string | null | undefined): Promise<boolean> {
  const storage = nativeStorage;
  if (storage) {
    pendingWrite = pendingWrite.then(async () => {
      try {
        const value = change(readMathMockInProgress());
        if (value === undefined) return false;
        if (value === nativeDraft) return true;
        if (value === null) await storage.clear();
        else await storage.write({ value });
        nativeDraft = value;
        return true;
      } catch { return false; }
    });
    return pendingWrite;
  }
  try {
    const value = change(readMathMockInProgress());
    if (value === undefined) return Promise.resolve(false);
    if (value === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, value);
    return Promise.resolve(true);
  } catch { return Promise.resolve(false); }
}

export function storeMathMockInProgress(draft: MathMockInProgress, starting = false): Promise<boolean> {
  return updateDraft(current => {
    const next = JSON.stringify(draft);
    if (starting) return current ? undefined : next;
    if (current?.attemptId !== draft.attemptId || current.revision !== draft.revision || current.scope !== draft.scope) return;
    // Once submitted, only an identical write may be repeated.
    if (current.submittedAt !== undefined && JSON.stringify(current) !== next) return;
    return next;
  });
}

export async function clearMathMockInProgress(attemptId?: string): Promise<boolean> {
  let differentAttempt = false;
  const cleared = await updateDraft(current => {
    differentAttempt = !!attemptId && current?.attemptId !== attemptId;
    return differentAttempt ? undefined : null;
  });
  return cleared || differentAttempt;
}
