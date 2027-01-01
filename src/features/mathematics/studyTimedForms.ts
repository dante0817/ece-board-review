import type { MockExamQuestion } from '../../types';
import { mathTimedExamScopes } from './mathExamCenterLaunch';
import { MATH_PRACTICE_TRACKS, type MathPracticeTrack } from './mathStudyTracks';

export type StudyTimedItem<Topic> = [
  topic: Topic, family: string, title: string, prompt: string, answer: string | number,
  distractors: [string | number, string | number, string | number], explanation: string,
];

export function studyTimedForms<Topic>(
  track: MathPracticeTrack, idPrefix: string, topicId: (topic: Topic) => string,
  forms: readonly [readonly StudyTimedItem<Topic>[], readonly StudyTimedItem<Topic>[]],
) {
  return forms.map((items, index) => ({
    id: 'set-' + (index + 1),
    title: 'Set ' + (index + 1),
    questions: items.map(([topic, family, topicName, question, answer, distractors, explanation]): MockExamQuestion => ({
      id: `${idPrefix}-timed-${track}-${family}`,
      questionFamilyId: `${idPrefix}-timed:${track}:${family}`,
      subjectId: mathTimedExamScopes[track],
      subjectName: MATH_PRACTICE_TRACKS[track],
      topicId: topicId(topic),
      topicName, question, explanation, difficulty: 'Medium',
      options: [answer, ...distractors].map((value, i) => ({ id: 'ABCD'[i], text: String(value) })),
      correctOptionId: 'A',
    })),
  }));
}
