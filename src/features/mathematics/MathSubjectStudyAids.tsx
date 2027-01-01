import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { FormattedMathText, MathFormula } from '../../components/MathFormula';
import { DualNotationConverterTab } from '../../components/scientific-notation/DualNotationConverterTab';
import type { LearnLesson } from '../../domain/learn/lessonTypes';
import { loadPracticeStore, savePracticeStore } from '../../domain/practice/practiceStorage';
import trigCurriculum from '../trigonometry/curriculum.json';
import { MATH_STUDY_LESSONS } from './mathModulePractice';
import { getMathStudyLesson } from './mathPracticeExamples';
import type { MathPracticeTrack } from './mathStudyTracks';
import { MATH_MODULE_SKILLS } from './mathSkillChecks';
import { MathScopedFlashcards } from './MathScopedFlashcards';
import MathFormulaQuickSheet from './MathFormulaQuickSheet';
import { hasExtendedStudyTools, hasStudyRollout } from './mathStudyRollout';

const tabs = ['Formula recall', 'Flashcards', 'My notes', 'Notation converter', 'Interactive tools'] as const;
const trigFlashcardGroups = trigCurriculum.topics.map(topic => ({
  id: topic.id, title: topic.title, lessonIds: topic.subtopics.map(lesson => lesson.id),
}));
const button = 'min-h-11 rounded-lg border px-3 text-sm font-semibold';
const SyntaxTree = lazy(()=>import('../../components/order-of-operations/SyntaxTreeTab').then(module=>({default:module.SyntaxTreeTab})));
const RatioVisualizer = lazy(()=>import('../../components/ratios-proportions/RatiosVisualizerTab').then(module=>({default:module.RatiosVisualizerTab})));
const extendedTools = {
  'equivalence': {title:'Symbolic equivalence scratchpad',Component:lazy(()=>import('../../components/algebraic-terms/EquivalenceScratchpadTab').then(module=>({default:module.EquivalenceScratchpadTab})))},
  'rational-graph': {title:'Rational graph visualizer',Component:lazy(()=>import('../../components/rational-expressions/RationalGraphVisualizer').then(module=>({default:module.RationalGraphVisualizer})))},
};
const rolloutTools = {
  'illegal': {title:'Illegal moves',Component:lazy(()=>import('../../components/order-of-operations/IllegalMoveTab').then(module=>({default:module.IllegalMoveTab})))},
  'calculator': {title:'Calculator syntax',Component:lazy(()=>import('../../components/order-of-operations/CasioSyntaxTab').then(module=>({default:module.CasioSyntaxTab})))},
  'proportions': {title:'Proportion explorer',Component:lazy(()=>import('../../components/ratios-proportions/ProportionsVariationTab').then(module=>({default:module.ProportionsVariationTab})))},
  'percent': {title:'Percentage explorer',Component:lazy(()=>import('../../components/ratios-proportions/PercentagesChangeTab').then(module=>({default:module.PercentagesChangeTab})))},
};

export default function MathSubjectStudyAids({ track, topicId }: { track: MathPracticeTrack; topicId?: string }) {
  const lessons = useMemo(() => track === 'trigonometry'
    ? trigCurriculum.topics.flatMap(group => group.subtopics)
    : MATH_STUDY_LESSONS.filter(lesson => lesson.track === track), [track]);
  const flashcardGroups = useMemo(() => {
    if (track === 'trigonometry') return trigFlashcardGroups;
    const groups = new Map<string, {id:string; title:string; lessonIds:string[]}>();
    const names = new Map(MATH_MODULE_SKILLS.filter(skill => skill.track === track).map(skill => [skill.unit, skill.name]));
    for (const lesson of MATH_STUDY_LESSONS) {
      if (lesson.track !== track) continue;
      const existing = groups.get(lesson.unit);
      if (existing) existing.lessonIds.push(lesson.id);
      else groups.set(lesson.unit, { id: lesson.unit, title: names.get(lesson.unit) ?? lesson.title, lessonIds: [lesson.id] });
    }
    return [...groups.values()];
  }, [track]);
  const contextualLesson = lessons.find(lesson => lesson.id === topicId)?.id;
  const [selected, setSelected] = useState(contextualLesson ?? lessons[0]?.id);
  const [previousContext, setPreviousContext] = useState(contextualLesson);
  const [tab, setTab] = useState<typeof tabs[number]>('Formula recall');
  const [loaded, setLoaded] = useState<{ id: string; lesson?: LearnLesson; error?: boolean }>();
  const [tool,setTool] = useState<'syntax'|'ratio'|keyof typeof rolloutTools|keyof typeof extendedTools>('syntax');
  const Tool=tool==='syntax'?SyntaxTree:tool==='ratio'?RatioVisualizer:
    tool==='equivalence'||tool==='rational-graph'?extendedTools[tool].Component:rolloutTools[tool].Component;
  const [card, setCard] = useState(0);
  const [faceUp, setFaceUp] = useState(false);
  const [noteEdits, setNoteEdits] = useState<Partial<Record<string, string>>>({});
  const [status, setStatus] = useState('');
  if (contextualLesson !== previousContext) {
    setPreviousContext(contextualLesson);
    if (contextualLesson && contextualLesson !== selected) {
      setSelected(contextualLesson);
      setCard(0);
      setFaceUp(false);
      setStatus('');
    }
  }
  const noteKey = `${track}:${selected}`;
  const note = noteEdits[noteKey] ?? (tab === 'My notes' && selected ? loadPracticeStore().studyNotes?.[noteKey] ?? '' : '');
  useEffect(() => {
    if (!selected) return;
    let live = true;
    void getMathStudyLesson(track, selected).then(
      lesson => { if (live) setLoaded({ id: selected, lesson }); },
      () => { if (live) setLoaded({ id: selected, error: true }); },
    );
    return () => { live = false; };
  }, [track, selected]);
  const lesson = loaded?.id === selected ? loaded?.lesson : undefined;
  const formulas = lesson?.sections.flatMap(section => section.blocks.flatMap(block => block.type === 'formula'
    ? [{ id: [track, selected, section.id, block.id].join(':'), title: block.description ?? section.title, formula: block.latex }]
    : [])) ?? [];
  const checkpoints = lesson?.sections.flatMap(section => section.blocks.flatMap(block => block.type === 'checkpoint'
    ? [{ front: block.prompt, back: block.answer }]
    : [])) ?? [];
  const cards = checkpoints.length ? checkpoints : formulas.map(formula => ({ front: formula.title, back: formula.formula }));
  const showCard = cards[card];
  const saveNote = () => {
    if (!selected) return;
    try {
      const store = loadPracticeStore();
      const notes = { ...store.studyNotes };
      if (note.trim()) notes[noteKey] = note;
      else delete notes[noteKey];
      savePracticeStore(window.localStorage, { ...store, studyNotes: notes });
      setNoteEdits(previous => ({ ...previous, [noteKey]: undefined }));
      setStatus('Notes saved.');
    } catch { setStatus('Could not save notes. Your text is still here.'); }
  };
  return <section aria-label="Subject study aids" className="space-y-4 rounded-xl border bg-white p-4">
    <div className="flex flex-wrap gap-2">{tabs.map(item => <button type="button" key={item} aria-pressed={tab === item}
      className={button + (tab === item ? ' bg-indigo-50' : '')} onClick={() => setTab(item)}>{item}</button>)}</div>
    {(tab === 'Flashcards' || tab === 'My notes') && <label className="grid max-w-full gap-1 text-sm font-semibold">
      Study aids lesson
      <select className="min-h-11 max-w-full rounded-lg border px-2" value={selected} onChange={event => {
        const id = event.target.value;
        setSelected(id); setCard(0); setFaceUp(false); setStatus('');
      }}>
        {lessons.map(entry => <option key={entry.id} value={entry.id}>{entry.title}</option>)}
      </select>
    </label>}
    {tab === 'Flashcards' && !lesson &&
      <p role="status">{loaded?.id === selected ? 'Lesson material is unavailable.' : 'Loading lesson material…'}</p>}
    {tab === 'Formula recall' && <MathFormulaQuickSheet key={contextualLesson??track} track={track} lessons={lessons} initialId={contextualLesson}/>}
    {tab === 'Flashcards' && <MathScopedFlashcards key={selected??track} track={track} groups={flashcardGroups} lessons={lessons} initialLesson={selected}/>}
    {tab === 'Flashcards' && lesson && <>
      {showCard ? <div className="space-y-3 rounded-lg border p-3 text-sm">
        <p>Card {card + 1} of {cards.length}</p>
        <p><FormattedMathText text={showCard.front}/></p>
        {faceUp && (checkpoints.length ? <p><FormattedMathText text={showCard.back}/></p> : <MathFormula formula={showCard.back} block/>)}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={button} onClick={() => { setCard((card + cards.length - 1) % cards.length); setFaceUp(false); }}>Previous card</button>
          <button type="button" className={button} onClick={() => setFaceUp(!faceUp)}>{faceUp ? 'Hide answer' : 'Reveal answer'}</button>
          <button type="button" className={button} onClick={() => { setCard((card + 1) % cards.length); setFaceUp(false); }}>Next card</button>
        </div>
      </div> : <p className="text-sm">This lesson has no checkpoint cards.</p>}
    </>}
    {tab === 'My notes' && <div className="space-y-2">
      <label className="grid gap-1 text-sm font-semibold">My notes and mnemonics
        <textarea className="min-h-28 rounded-lg border p-2" maxLength={4000} value={note} onChange={event => {
          const value = event.target.value;
          setNoteEdits(previous => ({ ...previous, [noteKey]: value }));
          setStatus('');
        }}/>
      </label>
      <button type="button" className={button} onClick={saveNote}>Save notes</button>
      {status && <p role="status" className="text-sm">{status}</p>}
    </div>}
    {tab === 'Notation converter' && <DualNotationConverterTab/>}
    {tab === 'Interactive tools' && <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} aria-pressed={tool==='syntax'} onClick={()=>setTool('syntax')}>Expression syntax tree</button>
        <button type="button" className={button} aria-pressed={tool==='ratio'} onClick={()=>setTool('ratio')}>Ratio visualizer</button>
        {hasStudyRollout(track)&&(Object.keys(rolloutTools) as (keyof typeof rolloutTools)[]).map(id=>
          <button key={id} type="button" className={button} aria-pressed={tool===id} onClick={()=>setTool(id)}>{rolloutTools[id].title}</button>)}
        {hasExtendedStudyTools(track)&&(Object.keys(extendedTools) as (keyof typeof extendedTools)[]).map(id=>
          <button key={id} type="button" className={button} aria-pressed={tool===id} onClick={()=>setTool(id)}>{extendedTools[id].title}</button>)}
      </div>
      <Suspense fallback={<p role="status">Loading interactive tool…</p>}>
        <Tool/>
      </Suspense>
    </div>}
  </section>;
}
