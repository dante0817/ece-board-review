import { MATH_MOCK_REVISIONS } from './mathMockItemAnalysis';
import { getMathMockRevisionItemIds } from './mathTosPracticePolicy';

export const MATH_MOCK_DRAFT_STORAGE_KEY = 'ece_board_math_mock_replacement_drafts_v1';
export const REPLACEMENT_TEXT_LIMIT = 2500;

export interface ReplacementSource {
  revision: string;
  questionId: string;
}

export interface ReplacementContent {
  prompt: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
}

export interface ReplacementReview {
  format: 'bsece-math-replacement-review-v1';
  packetId: string;
  packetFingerprint: string;
  reviewer: string;
  verdict: 'pass' | 'revise';
  selectedChoice: 'A' | 'B' | 'C' | 'D' | null;
  findings: string;
}

export interface ReplacementDraft extends ReplacementContent, ReplacementSource {
  packetId: string;
  choiceOrder: number[];
  review?: ReplacementReview;
}

const labels = ['A', 'B', 'C', 'D'] as const;
const object = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const text = (s: unknown, limit = REPLACEMENT_TEXT_LIMIT): s is string =>
  typeof s === 'string' && s.length <= limit;

function isReview(value: unknown): value is ReplacementReview {
  return object(value) && value.format === 'bsece-math-replacement-review-v1' &&
    typeof value.packetId === 'string' && text(value.reviewer, 120) && !!value.reviewer.trim() &&
    typeof value.packetFingerprint === 'string' && /^[a-f0-9]{64}$/.test(value.packetFingerprint) &&
    (value.verdict === 'pass' || value.verdict === 'revise') &&
    (value.selectedChoice === null || labels.some(label => label === value.selectedChoice)) &&
    text(value.findings) && !!value.findings.trim();
}

function validDraft(value: unknown): value is ReplacementDraft {
  if (!object(value)) return false;
  const form = MATH_MOCK_REVISIONS.find(r => r.revision === value.revision);
  const order = value.choiceOrder;
  return !!form && typeof value.questionId === 'string' &&
    getMathMockRevisionItemIds(form.scope, form.revision).includes(value.questionId) &&
    typeof value.packetId === 'string' && /^[a-f0-9-]{36}$/i.test(value.packetId) &&
    Array.isArray(order) && order.length === 4 && [0, 1, 2, 3].every(i => order.includes(i)) &&
    text(value.prompt) && text(value.explanation) &&
    Array.isArray(value.choices) && value.choices.length === 4 && value.choices.every(s => text(s)) &&
    [-1, 0, 1, 2, 3].some(index => index === value.correctIndex) &&
    (value.review === undefined || (isReview(value.review) && value.review.packetId === value.packetId));
}

export function validateMathMockReplacementDrafts(value: unknown): value is ReplacementDraft[] {
  return Array.isArray(value) && value.length <= MATH_MOCK_REVISIONS.length * 100 &&
    value.every(validDraft) &&
    new Set(value.map(d => d.revision + ':' + d.questionId)).size === value.length;
}

export function readMathMockReplacementDrafts(raw: string | null): ReplacementDraft[] {
  if (raw === null) return [];
  const value: unknown = JSON.parse(raw);
  if (!validateMathMockReplacementDrafts(value)) throw new Error('Invalid replacement draft data.');
  return value;
}

export function newReplacementDraft(source: ReplacementSource, content: ReplacementContent): ReplacementDraft {
  const choiceOrder = [0, 1, 2, 3];
  for (let i = choiceOrder.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [choiceOrder[i], choiceOrder[j]] = [choiceOrder[j], choiceOrder[i]];
  }
  const draft = {
    revision: source.revision, questionId: source.questionId, packetId: crypto.randomUUID(), choiceOrder,
    prompt: content.prompt, choices: content.choices.slice(), correctIndex: content.correctIndex,
    explanation: content.explanation,
  };
  if (!validDraft(draft)) throw new Error('Invalid replacement draft.');
  return draft;
}

export function isReplacementComplete(draft: ReplacementContent) {
  const options = draft.choices.map(choice => choice.trim().normalize('NFKC'));
  return !!draft.prompt.trim() && !!draft.explanation.trim() && options.length === 4 &&
    options.every(Boolean) && new Set(options).size === 4 &&
    [0, 1, 2, 3].includes(draft.correctIndex);
}

export function blindReplacementPacket(draft: ReplacementDraft) {
  if (!isReplacementComplete(draft)) throw new Error('Complete the wording, four distinct choices, key and solution first.');
  return {
    format: 'bsece-math-replacement-blind-v1',
    packetId: draft.packetId,
    prompt: draft.prompt,
    choices: draft.choiceOrder.map((index, position) => ({ id: labels[position], text: draft.choices[index] })),
    instructions: 'Give only this packet to a separate agent. Solve independently and check that exactly one answer is defensible. Return JSON with format "bsece-math-replacement-review-v1", the same packetId, packetFingerprint, reviewer (agent identifier), verdict ("pass" or "revise"), selectedChoice (A–D or null), and findings (derivation and any ambiguity). Use "revise" for unresolved concerns. Compute packetFingerprint as lowercase SHA-256 of the UTF-8 bytes of JSON.stringify([packetId, prompt, choices.map(c => [c.id, c.text])]).',
  };
}

export async function replacementPacketFingerprint(packet: ReturnType<typeof blindReplacementPacket>) {
  const data = JSON.stringify([packet.packetId, packet.prompt, packet.choices.map(choice => [choice.id, choice.text])]);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function attachReplacementReview(draft: ReplacementDraft, report: unknown): Promise<ReplacementDraft> {
  if (!isReplacementComplete(draft) || !isReview(report)) throw new Error('Invalid review report. Use the JSON returned from the blind packet.');
  if (report.packetId !== draft.packetId) throw new Error('This report belongs to a different draft or an earlier edit.');
  if (report.packetFingerprint !== await replacementPacketFingerprint(blindReplacementPacket(draft))) {
    throw new Error('The reviewed wording or choices differ from the saved packet.');
  }
  return { ...draft, review: report };
}

export function replacementReviewPasses(draft: ReplacementDraft) {
  const review = draft.review;
  return isReplacementComplete(draft) && review?.packetId === draft.packetId && review.verdict === 'pass' &&
    review.selectedChoice === labels[draft.choiceOrder.indexOf(draft.correctIndex)];
}

export async function replacementHandoff(draft: ReplacementDraft) {
  if (!replacementReviewPasses(draft)) throw new Error('A matching independent review is required for a release handoff.');
  await attachReplacementReview(draft, draft.review);
  return {
    format: 'bsece-math-replacement-handoff-v1',
    original: { revision: draft.revision, questionId: draft.questionId },
    candidate: {
      prompt: draft.prompt, options: draft.choices, correctIndex: draft.correctIndex, work: [draft.explanation],
      status: 'draft', scoredEligible: false,
    },
    packet: blindReplacementPacket(draft),
    review: draft.review,
  };
}

/** Check the file again during release review, outside browser storage. */
export async function verifyReplacementHandoff(value: unknown) {
  if (!object(value) || value.format !== 'bsece-math-replacement-handoff-v1' ||
      !object(value.original) || !object(value.candidate) || !object(value.packet)) {
    throw new Error('Invalid replacement handoff.');
  }
  const { original, candidate, packet } = value;
  if (candidate.status !== 'draft' || candidate.scoredEligible !== false ||
      !Array.isArray(candidate.options) || !Array.isArray(candidate.work) || candidate.work.length !== 1 ||
      packet.format !== 'bsece-math-replacement-blind-v1' || packet.prompt !== candidate.prompt ||
      !Array.isArray(packet.choices)) throw new Error('Invalid replacement content or blind packet.');

  const options = candidate.options;
  const choiceOrder = packet.choices.map((choice: unknown, index: number) =>
    object(choice) && choice.id === labels[index] ? options.indexOf(choice.text) : -1);
  const draft = {
    revision: original.revision, questionId: original.questionId, packetId: packet.packetId,
    prompt: candidate.prompt, choices: options, correctIndex: candidate.correctIndex,
    explanation: candidate.work[0], choiceOrder,
  };
  if (!validDraft(draft)) throw new Error('The handoff has an invalid source, draft or choice order.');
  const reviewed = await attachReplacementReview(draft, value.review);
  return replacementHandoff(reviewed);
}
