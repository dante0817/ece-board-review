import type { TestRecord } from '../types';
import { migrateTestRecordsToCurrentCurriculum } from './curriculumMigration';
import { saveLearnerStorage, STORAGE_WRITE_FAILED } from './mobileStorageHealth';

export const TEST_RECORDS_KEY = 'ece_board_review_tests_v3';

function decodeTestRecords(raw: string | null): TestRecord[] {
  if (raw === null) return [];
  const records: unknown = JSON.parse(raw);
  if (!Array.isArray(records) || records.some(record => !record || typeof record.id !== 'string')) {
    throw new Error('Invalid saved test history');
  }
  return migrateTestRecordsToCurrentCurriculum(records);
}

export function readTestRecords(): TestRecord[] | null {
  try {
    return decodeTestRecords(localStorage.getItem(TEST_RECORDS_KEY));
  } catch {
    return null;
  }
}

async function writeTestRecords(commit: () => boolean): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.locks) {
      return await navigator.locks.request(TEST_RECORDS_KEY, commit);
    }
    return commit();
  } catch {
    window.dispatchEvent(new Event(STORAGE_WRITE_FAILED));
    return false;
  }
}

export function updateStoredTestRecords(
  update: (records: TestRecord[]) => TestRecord[],
  onCommit: (records: TestRecord[]) => void,
) {
  return writeTestRecords(() => {
    const raw = localStorage.getItem(TEST_RECORDS_KEY);
    const next = update(decodeTestRecords(raw));
    const serialized = JSON.stringify(next);
    if (serialized !== raw && !saveLearnerStorage(TEST_RECORDS_KEY, serialized)) return false;
    onCommit(next);
    return true;
  });
}

export function replaceStoredTestRecords(records: TestRecord[], onCommit: (records: TestRecord[]) => void) {
  return writeTestRecords(() => {
    if (!saveLearnerStorage(TEST_RECORDS_KEY, JSON.stringify(records))) return false;
    onCommit(records);
    return true;
  });
}
