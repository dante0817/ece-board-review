import type { MathReservedQuestion } from '../../mathematics/mathReservedChecks';
import { item, type ModuleSkillBank, type SkillFamily } from '../../mathematics/skill-banks/types';
import curriculum from '../curriculum.json';

export function trigLessonPair(
  id: string, initial: Parameters<typeof item>, recheck: Parameters<typeof item>,
): SkillFamily {
  return { id, variants: [item(...initial), item(...recheck)] };
}

export function trigLessonBank(groupId: string) {
  const group = curriculum.topics.find(topic => topic.id === groupId);
  if (!group) throw new Error('Unknown Trigonometry topic ' + groupId);
  const titles = new Map(group.subtopics.map(lesson => [lesson.id, lesson.title]));
  return (lesson: string, ...families: ModuleSkillBank['families']): MathReservedQuestion[] => {
    const topicId = `${groupId}-${lesson}`;
    const subskill = titles.get(topicId);
    if (!subskill) throw new Error('Unknown Trigonometry lesson ' + topicId);
    return families.flatMap(family => {
      const familyId = `${topicId}-check-${family.id}`;
      return family.variants.map((variant, index) => ({
        ...variant, id: `reserved-${familyId}-${index + 1}`, familyId, topicId, subskill,
      }));
    });
  };
}
