import type { TestRecord } from '../../types';
import type { MathTosPracticeQuestion } from '../../features/mathematics/coreMathPractice';
import releaseRegistry from './approvedMathMockReleases.json';

export const MATH_TOS_PRACTICE_ID = 'math-tos-study';
export const MATH_TOS_HELD_OUT_MOCK_ID = 'math-tos-held-out-mock';
export const MATH_TOS_HELD_OUT_FORM_2_ID = 'math-tos-held-out-mock-form-2';
export const HELD_OUT_REVISION = 'math-held-out-v1';
export const HELD_OUT_FORM_2_REVISION = 'math-held-out-form-2-v2';
export const ORIGINAL_FORM_2_REVISION = 'math-held-out-form-2-v1';
const revisedForm2Slots = new Set([7, 21, 23, 45, 48, 54, 56, 68, 74, 81, 88, 94, 97, 99]);
export const isHeldOutMathMockId = (id: string) => /^math-mock-holdout-/.test(id);
export const isMathTosDraftId = (id: string) => /^(?:core-math-tos-|shared-math-[ab]-)/.test(id);

export const isSessionOnlyTosPractice = (scope: string) =>
  scope === MATH_TOS_PRACTICE_ID || scope === 'tos-preview';

// Pin the complete delivered form before shuffling, including solutions and keys.
// Only pin a replacement in a new scoring revision after an independent answer review.
// Local editorial decisions do not participate in this approval.
const reviewedForms = new Map<string, { revision: string; prefix: string; digest: string }>([
  [MATH_TOS_HELD_OUT_MOCK_ID, {
    revision: HELD_OUT_REVISION,
    prefix: 'math-mock-holdout-',
    digest: 'a7021fc6d7897f1f0de53b7d2aa94e7003417bbf7b1a00cd4e745fb0fe8b51a5',
  }],
  [MATH_TOS_HELD_OUT_FORM_2_ID, {
    revision: HELD_OUT_FORM_2_REVISION,
    prefix: 'math-mock-holdout-b-',
    digest: 'aa2b81f9cbada23b85967ffffc7375520b8a28e29a3f6e068252dd6012ed7e3e',
  }],
]);

export interface ApprovedMathMockRelease {
  scope: string;
  revision: string;
  baseRevision: string;
  number: number;
  itemIds: string[];
  digest: string;
  approval: { by: string; at: string; proposalDigest: string };
}

export interface MathMockActivation {
  scope: string;
  previousRevision: string;
  revision: string;
  kind: 'release' | 'reactivation';
  by: string;
  at: string;
}

interface MathMockReleaseRegistry {
  releases: ApprovedMathMockRelease[];
  activations: MathMockActivation[];
}

type StoredMathMockReleaseRegistry = Omit<MathMockReleaseRegistry, 'activations'> & {
  activations: (Omit<MathMockActivation, 'kind'> & { kind: string })[];
};

export function readMathMockReleaseRegistry(data: StoredMathMockReleaseRegistry | ApprovedMathMockRelease[]): MathMockReleaseRegistry {
  if (Array.isArray(data)) return { releases: data, activations: [] };
  const activations = data.activations.map((activation): MathMockActivation => {
    const { kind } = activation;
    if (kind !== 'release' && kind !== 'reactivation') {
      throw new Error(`Unknown mathematics mock activation kind: ${kind}`);
    }
    return { ...activation, kind };
  });
  return { ...data, activations };
}

export const mathMockReleaseRegistry = readMathMockReleaseRegistry(releaseRegistry);
export const approvedMathMockReleases: readonly ApprovedMathMockRelease[] = mathMockReleaseRegistry.releases;
export const getHeldOutRevision = (scope: string) =>
  mathMockReleaseRegistry.activations.filter(entry => entry.scope === scope).at(-1)?.revision ??
  approvedMathMockReleases.filter(r => r.scope === scope).at(-1)?.revision ?? reviewedForms.get(scope)?.revision;

function scoringApproval(scope: string, revision?: string) {
  const baseline = reviewedForms.get(scope);
  return approvedMathMockReleases.find(r => r.scope === scope && r.revision === revision)
    ?? (baseline?.revision === revision ? baseline : undefined);
}

export const hasMathMockScoringSnapshot = (scope: string, revision: string) => !!scoringApproval(scope, revision)?.digest;

export const MATH_MOCK_REVISIONS = [
  { scope: MATH_TOS_HELD_OUT_MOCK_ID, revision: HELD_OUT_REVISION, number: 1 },
  { scope: MATH_TOS_HELD_OUT_FORM_2_ID, revision: ORIGINAL_FORM_2_REVISION, number: 1 },
  { scope: MATH_TOS_HELD_OUT_FORM_2_ID, revision: HELD_OUT_FORM_2_REVISION, number: 2 },
  ...approvedMathMockReleases,
].map(({ scope, revision, number }) => ({
  scope, revision, number, label: `Form ${scope === MATH_TOS_HELD_OUT_MOCK_ID ? '1' : '2'} · Revision ${number}`,
})).sort((a, b) => a.scope.localeCompare(b.scope) || a.number - b.number);

const verified = new WeakMap<object, { scope: string; revision: string }>();
export async function verifyHeldOutForm(
  form: MathTosPracticeQuestion<true>[], scope = MATH_TOS_HELD_OUT_MOCK_ID, revision = getHeldOutRevision(scope),
) {
  const approval = scoringApproval(scope, revision);
  const expected = getMathMockRevisionItemIds(scope, revision);
  const ids = new Set(form.map(q => q.id));
  if (!revision || !approval?.digest || form.length !== 100 || ids.size !== 100 ||
      expected.length !== 100 || !expected.every(id => ids.has(id))) return [];
  for (const q of form) {
    q.options.forEach(option => Object.freeze(option));
    Object.freeze(q.options);
    Object.freeze(q);
  }
  Object.freeze(form);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(form)));
  const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  if (hex !== approval.digest) return [];
  form.forEach(q => verified.set(q, { scope, revision }));
  return form;
}

type Candidate = { id: string; scoredEligible?: boolean; status?: string };
export function canSaveTimedPractice(scope: string, items: readonly Candidate[], revision = getHeldOutRevision(scope)) {
  if (isSessionOnlyTosPractice(scope) || !items.length) return false;
  if (reviewedForms.has(scope)) {
    return items.length === 100 && new Set(items.map(q => q.id)).size === 100 &&
      items.every(q => {
        const approval = verified.get(q);
        return approval?.scope === scope && approval.revision === revision;
      });
  }
  return items.every(q => !isHeldOutMathMockId(q.id) && !isMathTosDraftId(q.id) &&
    q.scoredEligible !== false && q.status !== 'draft');
}

export function getMathMockRevisionItemIds(scope: string, revision?: string): string[] {
  const release = approvedMathMockReleases.find(r => r.scope === scope && r.revision === revision);
  if (release) return release.itemIds.slice();
  const approval = reviewedForms.get(scope);
  const originalForm2 = scope === MATH_TOS_HELD_OUT_FORM_2_ID && revision === ORIGINAL_FORM_2_REVISION;
  if (!approval?.digest || (!originalForm2 && revision !== approval.revision)) return [];
  const revisedForm2 = scope === MATH_TOS_HELD_OUT_FORM_2_ID && !originalForm2;
  return Array.from({ length: 100 }, (_, index) => {
    const slot = index + 1;
    const suffix = revisedForm2 && revisedForm2Slots.has(slot) ? '-r2' : '';
    return approval.prefix + String(slot).padStart(3, '0') + suffix;
  });
}

// Persisted attempts carry canonical IDs instead of the live question objects.
export function allowsMathRecord(record: Pick<TestRecord, 'subjectId' | 'questions' | 'curriculumVersion' | 'provenance'> & {
  itemResults?: readonly { questionId: string }[];
}) {
  const items = record.itemResults ?? [];
  if (isSessionOnlyTosPractice(record.subjectId) || items.some(i => isMathTosDraftId(i.questionId))) return false;
  if (!reviewedForms.has(record.subjectId)) return !items.some(i => isHeldOutMathMockId(i.questionId));
  const ids = new Set(items.map(i => i.questionId));
  const expected = getMathMockRevisionItemIds(record.subjectId, record.curriculumVersion);
  return expected.length > 0 && record.provenance === 'automatic' &&
    record.questions === expected.length && items.length === expected.length &&
    ids.size === expected.length && expected.every(id => ids.has(id));
}
