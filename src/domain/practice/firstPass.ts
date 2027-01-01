import type { CatalogQuestion } from './catalog';

export const FIRST_PASS_LIMITS = [2, 3, 4, 5] as const;

export function trigonometryFirstPass(questions: readonly CatalogQuestion[], perType: number) {
  return firstPassByType(questions.filter(question => question.bankId === 'trigonometry-pilot'), perType);
}

export function firstPassByType(questions: readonly CatalogQuestion[], perType: number): CatalogQuestion[] {
  if (!FIRST_PASS_LIMITS.some(limit => limit === perType)) return [];
  const groups = new Map<string, CatalogQuestion[]>();
  for (const question of questions) {
    const type = `${question.topicId}:${question.familyId ?? question.subskill}`;
    const group = groups.get(type) ?? [];
    if (group.length < perType) group.push(question);
    groups.set(type, group);
  }
  return Array.from({ length: perType }, (_, index) =>
    [...groups.values()].flatMap(group => group[index] ? [group[index]] : []),
  ).flat();
}
