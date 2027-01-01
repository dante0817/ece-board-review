import { useEffect, useState } from 'react';
import katex from 'katex';
import { FormattedMathText, MathFormula } from '../../components/MathFormula';
import { useReview } from '../../context/ReviewContext';
import { getMathStudyLesson } from './mathPracticeExamples';
import { MATH_PRACTICE_TRACKS, type MathPracticeTrack } from './mathStudyTracks';
import { shuffledOptionIds } from '../../domain/assessment/optionOrder';
import { hasExtendedStudyTools, hasStudyRollout, studyFormulaPriority } from './mathStudyRollout';
import { mathFormulaCards } from './mathFormulaCards';
import { plainMathText } from './plainMathText';

type StudyFormula = ReturnType<typeof mathFormulaCards>[number];

const action = 'min-h-10 rounded-lg border px-2 text-sm font-semibold';
const themes = {
  paper: 'border-slate-200 bg-white text-slate-900',
  blueprint: 'border-indigo-950 bg-indigo-950 text-white',
  contrast: 'border-black bg-black text-white',
};

function FormulaAnswer({row,compact,show}:{row:StudyFormula;compact:boolean;show:boolean}){
  const [open,setOpen]=useState(show);
  return <details open={open} onToggle={event=>setOpen(event.currentTarget.open)}>
    <summary className="cursor-pointer py-1 font-medium">Reveal formula</summary>
    {open&&<div className="space-y-2">
      <div className="overflow-x-auto"><MathFormula formula={row.formula} block={!compact}/></div>
      {row.conditions && row.conditions!==row.title && <p><strong>Conditions</strong> {row.conditions}</p>}
      {row.variableNote && <p><strong>Variables</strong> {row.variableNote}</p>}
      {row.variables && <dl aria-label="Variable legend" className="grid grid-cols-[max-content_1fr] gap-x-3">
        {Object.entries(row.variables).map(([symbol, meaning]) => <Variable key={symbol} symbol={symbol} meaning={meaning}/>)}
      </dl>}
    </div>}
  </details>;
}

function Variable({symbol,meaning}:{symbol:string;meaning:string}) {
  return <><dt className="font-semibold">{symbol}</dt><dd>{meaning}</dd></>;
}

function printSheet(title: string, rows: readonly StudyFormula[]) {
  const iframe=document.createElement('iframe');
  iframe.title=title;
  iframe.style.cssText='position:fixed;width:0;height:0;border:0';
  document.body.append(iframe);
  const paper=iframe.contentDocument;
  const target=iframe.contentWindow;
  if(!paper||!target){iframe.remove();return false;}
  paper.title=title;
  paper.documentElement.lang='en';
  const styles=Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')).map(link=>{
    const copy=paper.createElement('link');
    copy.rel='stylesheet';
    copy.href=link.href;
    const ready=new Promise<void>(resolve=>{
      copy.addEventListener('load',()=>resolve(),{once:true});
      copy.addEventListener('error',()=>resolve(),{once:true});
    });
    paper.head.append(copy);
    return ready;
  });
  const layout=paper.createElement('style');
  layout.textContent='@page{margin:16mm} body{font:11pt system-ui;color:#101828;background:#fff} article{break-inside:avoid;padding:8pt 0;border-bottom:1px solid #bbb} h1{font-size:19pt} h2{font-size:12pt} p{margin:4pt 0}';
  paper.head.append(layout);
  const heading=paper.createElement('h1');
  heading.textContent=title;
  paper.body.append(heading);
  for(const row of rows){
    const entry=paper.createElement('article');
    const topic=paper.createElement('h2');
    const description=paper.createElement('p');
    const formula=paper.createElement('div');
    topic.textContent=row.topic;
    description.textContent=row.title;
    katex.render(row.formula,formula,{throwOnError:false});
    entry.append(topic,description,formula);
    const lines = [
      row.conditions && row.conditions !== row.title ? row.conditions : '',
      row.variableNote ?? '',
      ...Object.entries(row.variables ?? {}).map(([symbol, meaning]) => symbol + ' · ' + meaning),
    ].filter(Boolean);
    for (const line of lines) {
      const note = paper.createElement('p');
      note.textContent = line;
      entry.append(note);
    }
    paper.body.append(entry);
  }
  target.addEventListener('afterprint',()=>iframe.remove(),{once:true});
  void Promise.all(styles).then(async()=>{
    await paper.fonts.ready;
    target.focus();
    target.print();
  });
  return true;
}

export default function MathFormulaQuickSheet({track,lessons,initialId}:{
  track:MathPracticeTrack;lessons:readonly {id:string;title:string}[];initialId?:string;
}) {
  const {memorizedFormulaIds,toggleFormulaMemorized,setFormulaMemorized,setFormulaMemorization}=useReview();
  const scoredRecall=hasExtendedStudyTools(track);
  const [rows,setRows]=useState<StudyFormula[]>();
  const [failed,setFailed]=useState(false);
  const [topic,setTopic]=useState(initialId??'');
  const [query,setQuery]=useState('');
  const [sort,setSort]=useState('topic');
  const [filter,setFilter]=useState('all');
  const [compact,setCompact]=useState(false);
  const [hide,setHide]=useState(true);
  const [status,setStatus]=useState('');
  const [theme,setTheme]=useState<keyof typeof themes>('paper');
  const [deckFilter,setDeckFilter]=useState('unmemorized');
  const [deck,setDeck]=useState<StudyFormula[]>([]);
  const [cardIndex,setCardIndex]=useState(0);
  const [answerShown,setAnswerShown]=useState(false);
  const [ratings,setRatings]=useState<Record<string,'recalled'|'missed'>>({});
  const [recallFinished,setRecallFinished]=useState(false);
  useEffect(()=>{
    let active=true;
    void Promise.all(lessons.map(async entry=>{
      const lesson=await getMathStudyLesson(track,entry.id);
      return mathFormulaCards(track,entry,lesson);
    })).then(all=>{if(active)setRows(all.flat());},()=>{if(active)setFailed(true);});
    return ()=>{active=false;};
  },[track,lessons]);
  const memorized=new Set(memorizedFormulaIds);
  const inScope=(rows??[]).filter(row=>
    (!topic||row.lessonId===topic)&&
    (!query.trim()||[row.topic,row.title,row.formula].some(value=>value.toLowerCase().includes(query.trim().toLowerCase()))));
  const shown=inScope.filter(row=>filter==='all'||memorized.has(row.id)===(filter==='memorized'))
    .sort((a,b)=>sort==='name'?a.title.localeCompare(b.title):sort==='to-learn'?
      Number(memorized.has(a.id))-Number(memorized.has(b.id))||a.topic.localeCompare(b.topic):
      sort==='foundation'?Number(studyFormulaPriority(track,b.lessonId))-Number(studyFormulaPriority(track,a.lessonId))||a.topic.localeCompare(b.topic):
      a.topic.localeCompare(b.topic));
  const deckCards=inScope.filter(row=>deckFilter==='all'||(deckFilter==='foundation'?studyFormulaPriority(track,row.lessonId):
    memorized.has(row.id)===(deckFilter==='memorized')));
  const current=deck[cardIndex];
  const ratedCount=Object.keys(ratings).length;
  const recalled=Object.values(ratings).filter(rating=>rating==='recalled').length;
  const startDeck=(cards:StudyFormula[])=>{
    if(!cards.length)return;
    const byId=new Map(cards.map(row=>[row.id,row]));
    const order=shuffledOptionIds(cards.map(row=>({id:row.id,text:row.title})));
    setDeck(order.map(id=>byId.get(id)!));setCardIndex(0);setAnswerShown(false);setRatings({});setRecallFinished(false);
  };
  const moveCard=(step:number)=>{
    setCardIndex(index=>(index+step+deck.length)%deck.length);
    setAnswerShown(false);
  };
  const rateCard=(recalledCard:boolean)=>{
    if(!current||!answerShown)return;
    const next:typeof ratings={...ratings,[current.id]:recalledCard?'recalled':'missed'};
    setRatings(next);
    setFormulaMemorized(current.id,recalledCard);
    const unratedIndex=deck.findIndex((card,index)=>index>cardIndex&&!next[card.id]);
    const firstUnrated=unratedIndex<0?deck.findIndex(card=>!next[card.id]):unratedIndex;
    if(firstUnrated<0)setRecallFinished(true);
    else setCardIndex(firstUnrated);
    setAnswerShown(false);
  };
  async function copy(row: StudyFormula, plain = false){
    try {
      const value = plain ? row.plainText ?? plainMathText(row.formula) : row.formula;
      await navigator.clipboard.writeText(value);
      setStatus(plain ? 'Plain text copied.' : 'LaTeX copied.');
    } catch {
      setStatus('The formula could not be copied.');
    }
  }
  if(!rows)return <p role="status" className="text-sm">{failed?'The formula quick-sheet could not be loaded.':'Loading formula quick-sheet…'}</p>;
  return <div className="space-y-3">
    <div className="flex flex-wrap items-end gap-3 text-sm">
      <label className="grid gap-1">Search formulas<input type="search" className={action} value={query} onChange={event=>setQuery(event.target.value)}/></label>
      <label className="grid min-w-0 max-w-full grid-cols-[minmax(0,1fr)] gap-1">Formula topic<select className={action+' w-full min-w-0'} value={topic} onChange={event=>setTopic(event.target.value)}>
        <option value="">All topics</option>{lessons.map(entry=><option key={entry.id} value={entry.id}>{entry.title}</option>)}
      </select></label>
      <label className="grid gap-1">Sort formulas<select className={action} value={sort} onChange={event=>setSort(event.target.value)}>
        <option value="topic">Topic</option><option value="name">Name</option><option value="to-learn">To learn first</option>
        {hasStudyRollout(track)&&<option value="foundation">{track==='trigonometry'?'Course foundations first':'Core topics first'}</option>}
      </select></label>
      <label className="grid gap-1">Show formulas<select className={action} value={filter} onChange={event=>setFilter(event.target.value)}>
        <option value="all">All</option><option value="unmemorized">To learn</option><option value="memorized">Memorized</option>
      </select></label>
      <button type="button" className={action} aria-pressed={compact} onClick={()=>setCompact(!compact)}>Compact view</button>
      <label className="grid gap-1">Formula theme<select className={action} value={theme}
        onChange={event=>setTheme(event.target.value as keyof typeof themes)}>
        <option value="paper">Paper</option><option value="blueprint">Blueprint</option><option value="contrast">High contrast</option>
      </select></label>
      <button type="button" className={action} aria-pressed={hide} onClick={()=>setHide(!hide)}>{hide?'Show all answers':'Hide answers'}</button>
      <button type="button" className={action} disabled={!shown.length} onClick={()=>{
        if(!printSheet(MATH_PRACTICE_TRACKS[track]+' formula quick-sheet',shown))setStatus('Print view is unavailable.');
      }}>Print / Save PDF</button>
      {scoredRecall&&<>
        <button type="button" className={action} disabled={!shown.some(row=>!memorized.has(row.id))}
          onClick={()=>setFormulaMemorization(shown.map(row=>row.id),true)}>Mark filtered formulas</button>
        <button type="button" className={action} disabled={!shown.some(row=>memorized.has(row.id))}
          onClick={()=>setFormulaMemorization(shown.map(row=>row.id),false)}>Reset filtered formulas</button>
      </>}
    </div>
    {hasStudyRollout(track)&&<section aria-label="Formula flashcard practice" className="space-y-2 rounded-lg border p-3 text-sm">
      <div className="flex flex-wrap items-end gap-2">
        <label className="grid gap-1 font-medium">Formula deck<select className={action} value={deckFilter} onChange={event=>setDeckFilter(event.target.value)}>
          <option value="unmemorized">Unmemorized</option><option value="memorized">Memorized</option>
          <option value="foundation">{track==='trigonometry'?'Course foundations':'Core topics'}</option><option value="all">All matching formulas</option>
        </select></label>
        <button type="button" className={action} disabled={!deckCards.length} onClick={()=>startDeck(deckCards)}>Shuffle and start deck ({deckCards.length})</button>
      </div>
      {(sort==='foundation'||deckFilter==='foundation')&&<p className="text-slate-600">{track==='trigonometry'
        ? 'Priority follows the lesson sequence and core identities, equations, and triangle methods.'
        : track==='probability-statistics' ? 'Priority follows the numbered Engineering Data Analysis syllabus mappings in the existing catalog.'
        : track==='electromagnetic-math' ? 'Core topics cover vector analysis and field derivatives.'
        : track==='signal-processing-math' ? 'Core topics cover Z-transforms and convolution.'
        : track==='control-systems-math' ? 'Core topics cover poles, zeros, and transient response.'
        : track==='differential-calculus'||track==='integral-calculus'||track==='differential-equations'||track==='advanced-engineering-math'
          ? `Priority follows the opening four lessons in each ${MATH_PRACTICE_TRACKS[track]} module.`
        : 'Priority follows the Core label in the existing '+MATH_PRACTICE_TRACKS[track]+' catalog.'}</p>}
      {scoredRecall&&recallFinished&&current?<div aria-label="Recall results" role="region" className="space-y-2 rounded-lg border p-3">
        <h3 className="font-semibold">Recall results</h3>
        <p>{recalled} of {ratedCount} rated formulas recalled · {Math.round(100*recalled/ratedCount)}% accuracy</p>
        <p>{ratedCount-recalled} missed · {deck.length-ratedCount} unrated</p>
        <div className="flex flex-wrap gap-2">
          {ratedCount>recalled&&<button type="button" className={action} onClick={()=>startDeck(deck.filter(card=>ratings[card.id]==='missed'))}>Practice missed formulas</button>}
          <button type="button" className={action} onClick={()=>startDeck(deck)}>Restart deck</button>
          <button type="button" className={action} onClick={()=>setDeck([])}>Close deck</button>
        </div>
      </div>:current&&<>
        <p>Card {cardIndex+1} of {deck.length} · {current.topic}</p>
        <p><FormattedMathText text={current.title}/></p>
        {answerShown&&<div className="overflow-x-auto"><MathFormula formula={current.formula} block/></div>}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={action} onClick={()=>moveCard(-1)}>Previous formula</button>
          <button type="button" className={action} onClick={()=>setAnswerShown(!answerShown)}>{answerShown?'Hide card answer':'Reveal card answer'}</button>
          <button type="button" className={action} onClick={()=>moveCard(1)}>Next formula</button>
          {scoredRecall?<>
            {answerShown&&<>
              <button type="button" className={action} onClick={()=>rateCard(true)}>I recalled it</button>
              <button type="button" className={action} onClick={()=>rateCard(false)}>I missed it</button>
            </>}
            <button type="button" className={action} disabled={!ratedCount} onClick={()=>setRecallFinished(true)}>Finish recall</button>
          </>:<button type="button" className={action} aria-pressed={memorized.has(current.id)} onClick={()=>toggleFormulaMemorized(current.id)}>
            {memorized.has(current.id)?'Card memorized':'Mark card memorized'}
          </button>}
          <button type="button" className={action} onClick={()=>setDeck([])}>Close deck</button>
        </div>
      </>}
    </section>}
    {status&&<p role="status" className="text-sm">{status}</p>}
    <p className="text-sm">{shown.length} formulas shown · {shown.filter(row=>memorized.has(row.id)).length} memorized</p>
    <ul className={compact?'divide-y rounded-lg border':'space-y-2'}>{shown.map(row=><li key={row.id}
      className={(compact?'p-2 text-sm':'space-y-2 rounded-lg border p-3 text-sm') + ' ' + themes[theme]}>
      <p className="font-semibold">{row.topic}</p>
      <p><FormattedMathText text={row.title}/></p>
      <FormulaAnswer key={String(hide)} compact={compact} show={!hide} row={row}/>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={action} aria-pressed={memorized.has(row.id)} onClick={()=>toggleFormulaMemorized(row.id)}>
          {memorized.has(row.id)?'Marked memorized':'Mark memorized'}
        </button>
        <button type="button" className={action} onClick={()=>void copy(row)}>Copy LaTeX</button>
        <button type="button" className={action} onClick={()=>void copy(row,true)}>Copy plain text</button>
      </div>
    </li>)}</ul>
  </div>;
}
