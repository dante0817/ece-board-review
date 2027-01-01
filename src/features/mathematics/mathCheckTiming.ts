import type { TestRecord } from '../../types';

export const RECHECK_DELAY_MS = 24 * 60 * 60 * 1000;

export function mathCheckCompletionTime(record: TestRecord): number {
  const start = Date.parse(record.startedAt ?? '');
  if (record.completedAt !== undefined) return Date.parse(record.completedAt);
  // Older checks stored only the elapsed minutes rounded to two decimal places.
  const elapsedMs = Number.isFinite(record.timeMinutes) ? Math.max(0, Math.round(record.timeMinutes * 60_000)) : 0;
  return start + elapsedMs;
}
