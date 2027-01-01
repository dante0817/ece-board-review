import { TRIGONOMETRY_SUBJECT_ID } from '../../data/trigonometryAssessment';
import { MATH_PRACTICE_TRACKS, type MathPracticeTrack } from './mathStudyTracks';

const requestKey = 'ece_exam_center_request';

export const mathTimedExamScopes = Object.fromEntries(
  (Object.keys(MATH_PRACTICE_TRACKS) as MathPracticeTrack[]).map(track =>
    [track, track === 'trigonometry' ? TRIGONOMETRY_SUBJECT_ID : `math-timed:${track}`]),
) as Record<MathPracticeTrack, string>;

type ExamCenterRequest = { view: 'history' } | { view: 'timed'; subjectId: string };

export function requestMathExamCenter(request: ExamCenterRequest) {
  try {
    sessionStorage.setItem(requestKey, JSON.stringify(request));
    return true;
  } catch {
    return false;
  }
}

export function readMathExamCenterRequest(): ExamCenterRequest | undefined {
  try {
    const raw = sessionStorage.getItem(requestKey);
    const request = raw ? JSON.parse(raw) : null;
    if (request?.view === 'history') return { view: 'history' };
    if (request?.view === 'timed' && Object.values(mathTimedExamScopes).includes(request.subjectId)) {
      return { view: 'timed', subjectId: request.subjectId };
    }
  } catch { /* The exam center can still open in its default view. */ }
}

export function clearMathExamCenterRequest() {
  try { sessionStorage.removeItem(requestKey); } catch { /* Storage may be unavailable. */ }
}

export function mathTimedExamLengths(available: number) {
  return [...new Set([1, 2, 3, 5, 10, 15, 20, 30, 50, Math.min(available, 50)])]
    .filter(length => length > 0 && length <= available)
    .sort((left, right) => left - right);
}
