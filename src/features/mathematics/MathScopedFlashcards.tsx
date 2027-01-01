import { useState } from 'react';
import { FlashcardsModal } from '../../components/FlashcardsModal';
import type { Flashcard } from '../../types';
import { getMathStudyLesson } from './mathPracticeExamples';
import { MATH_PRACTICE_TRACKS, type MathPracticeTrack } from './mathStudyTracks';
import type { LearnLesson } from '../../domain/learn/lessonTypes';
import { plainMathText } from './plainMathText';

interface Scope {
  id: string;
  title: string;
  lessonIds: readonly string[];
}

function referenceCards(track: MathPracticeTrack, lesson: LearnLesson): Flashcard[] {
  const blocks = lesson.sections.flatMap(section => section.blocks.map(block => ({
    ...block, id: [track, lesson.id, section.id, block.id].join(':'),
  })));
  const checkpoints = blocks.filter(block=>block.type==='checkpoint');
  const facts = checkpoints.length ? checkpoints.map(block=>({
    id: block.id, front: block.prompt, back: block.answer, boardExamTip: block.explanation ?? '',
  })) : blocks.filter(block=>block.type==='formula').flatMap(block=>{
    try {
      return [{
        id: block.id, front: `What is a formula used in ${lesson.title}?`,
        back: block.plainText ?? plainMathText(block.latex),
        boardExamTip: block.conditions ?? block.description ?? '',
      }];
    } catch {
      return [];
    }
  });
  return facts.map(fact=>({
    ...fact, topicId: lesson.id, topicName: lesson.title,
    keyFormulaOrConcept: lesson.summary, difficulty: 'Medium',
  }));
}

export function MathScopedFlashcards({track, groups, lessons, initialLesson}:{
  track: MathPracticeTrack;
  groups: readonly Scope[];
  lessons: readonly {id: string; title: string}[];
  initialLesson?: string;
}) {
  const subject = MATH_PRACTICE_TRACKS[track];
  const [mode, setMode] = useState<'subject' | 'topic' | 'lesson'>('subject');
  const [groupId, setGroupId] = useState(groups[0]?.id ?? '');
  const [lessonId, setLessonId] = useState(initialLesson ?? lessons[0]?.id ?? '');
  const [deck, setDeck] = useState<{title:string; material:string; cards:Flashcard[]}>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const action = 'min-h-11 rounded-lg border px-3 text-sm font-semibold';

  const generate = async () => {
    const group = groups.find(entry => entry.id === groupId);
    const lesson = lessons.find(entry => entry.id === lessonId);
    const scopes = mode === 'subject' ? groups : mode === 'topic' ? (group ? [group] : [])
      : lesson ? [{ ...lesson, lessonIds: [lesson.id] }] : [];
    const title = mode === 'topic' ? group?.title : mode === 'lesson' ? lesson?.title : subject;
    if (!scopes.length || !title) return;
    setBusy(true);
    setError('');
    try {
      const entries = await Promise.all(scopes.map(async scope => {
        const loaded = await Promise.all(scope.lessonIds.map(id => getMathStudyLesson(track, id)));
        const cards = loaded.flatMap(lesson => lesson ? referenceCards(track, lesson) : []);
        const outline = loaded.flatMap(lesson => lesson ? [lesson.title] : []).join(', ');
        const example = cards[0];
        return { cards, material: [scope.title, example && (example.front + ' ' + example.back), outline].filter(Boolean).join(' · ') };
      }));
      // Give every selected topic room in the existing 4,500-character AI material window.
      const perTopic = Math.floor(4400 / entries.length) - 1;
      const material = entries.map(entry => entry.material.slice(0, perTopic)).join('\n');
      // Interleave lesson cards so a short deck can sample the entire selected scope.
      const cards: Flashcard[] = [];
      const longest = Math.max(...entries.map(entry => entry.cards.length));
      for (let index = 0; index < longest; index++) {
        for (const entry of entries) if (entry.cards[index]) cards.push(entry.cards[index]);
      }
      setDeck({ title: title + ' flashcards', material, cards });
    } catch {
      setError('Could not load the selected lessons. Try again.');
    } finally {
      setBusy(false);
    }
  };
  return <div className="space-y-3 rounded-lg border p-3">
    <div className="flex flex-wrap items-end gap-2">
      <label className="grid gap-1 text-sm font-semibold">Flashcard scope
        <select className={action} value={mode} disabled={busy} onChange={event=>setMode(event.target.value as typeof mode)}>
          <option value="subject">Entire subject</option>
          <option value="topic">One topic</option>
          <option value="lesson">One lesson</option>
        </select>
      </label>
      {mode==='topic' && <label className="grid min-w-0 max-w-full gap-1 text-sm font-semibold">Flashcard topic
        <select className={action + ' w-full'} value={groupId} disabled={busy} onChange={event=>setGroupId(event.target.value)}>
          {groups.map(entry=><option key={entry.id} value={entry.id}>{entry.title}</option>)}
        </select>
      </label>}
      {mode==='lesson' && <label className="grid min-w-0 max-w-full gap-1 text-sm font-semibold">Flashcard lesson
        <select className={action + ' w-full'} value={lessonId} disabled={busy} onChange={event=>setLessonId(event.target.value)}>
          {lessons.map(entry=><option key={entry.id} value={entry.id}>{entry.title}</option>)}
        </select>
      </label>}
      <button type="button" className={action} disabled={busy} onClick={()=>void generate()}>
        {busy ? 'Preparing lesson material…' : 'Generate scoped flashcards'}
      </button>
    </div>
    {error && <p role="alert">{error}</p>}
    {deck && <FlashcardsModal isOpen onClose={()=>setDeck(undefined)} subjectName={subject}
      title={deck.title} material={deck.material} referenceCards={deck.cards}/>}
  </div>;
}
