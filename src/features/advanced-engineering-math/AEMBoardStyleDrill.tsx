import React,{useMemo,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpenCheck,RotateCcw,ShieldAlert} from 'lucide-react';
import {FormattedMathText} from '../../components/MathFormula';
import {AEM_ASSESSMENT_BLUEPRINT,AEM_BOARD_CANDIDATES,buildAemDevelopmentForm,type AEMDevelopmentFormId} from './aemAssessmentBlueprint';

const solutionId=(id:string)=>`aem-board-solution-${id}`;

/**
 * Self-checking, UNGRADED board-style drill. Deliberately session-only:
 * it does not modify any score, learning-progress record, or PRC exam selector.
 */
export const AEMBoardStyleDrill:React.FC=()=>{
  const [formId,setFormId]=useState<AEMDevelopmentFormId>('A');
  const [answers,setAnswers]=useState<Record<string,number>>({});
  const [position,setPosition]=useState(0);
  const [revealed,setRevealed]=useState(false);
  const questions=useMemo(()=>buildAemDevelopmentForm(formId),[formId]);
  const current=questions[position];
  const attempted=questions.filter(q=>answers[q.id]!==undefined).length;
  const correct=questions.filter(q=>answers[q.id]===q.correctIndex).length;
  const reset=(form:AEMDevelopmentFormId)=>{setFormId(form);setAnswers({});setRevealed(false);setPosition(0)};
  const navigateToQuestion=(index:number)=>{
    setPosition(index);
    if(revealed){
      const solution=document.getElementById(solutionId(questions[index].id));
      solution?.focus({preventScroll:true});
      solution?.scrollIntoView({block:'start'});
    }
  };
  const competencyRows=AEM_ASSESSMENT_BLUEPRINT.cells.map(cell=>{
    const subset=questions.filter(q=>q.tosCompetency===cell.tos);
    return {tos:cell.tos,total:subset.length,correct:subset.filter(q=>answers[q.id]===q.correctIndex).length};
  });
  return <section id="aem-board-style-panel" className="space-y-4">
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2 text-sm text-amber-950">
      <h2 className="font-extrabold text-lg flex items-center gap-2"><ShieldAlert size={19}/>Board-style diagnostic drill · NOT an official mock exam</h2>
      <p>Two draft forms are available, each with 15 questions covering the proposed PRC AEM competency and cognitive-level allocations. The {AEM_BOARD_CANDIDATES.length} candidate items are not independently academically certified or approved for scored examinations.</p>
      <p>Answers remain hidden until you choose <strong>Finish and review</strong>. This diagnostic is session-only: it does not alter saved AEM practice history, formal exam scores, or study tracking. No pass/fail or PRC rating is assigned.</p>
    </div>
    <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-3">
      <label className="block text-sm font-semibold">Choose developmental form
        <select value={formId} onChange={e=>reset(e.target.value as AEMDevelopmentFormId)} className="mt-1 block w-full sm:w-auto min-w-48 rounded-lg border border-slate-300 p-2 bg-white">
          <option value="A">Form A · 15 questions</option><option value="B">Form B · 15 different questions</option>
        </select>
      </label>
      <div className="flex flex-wrap gap-2 text-sm text-slate-600"><span>Answered: {attempted}/15</span><span>·</span><span>Application: 10</span><span>·</span><span>Analysis: 5</span></div>
      <nav className="flex flex-wrap gap-1.5" aria-label="Question navigation">
        {questions.map((q,i)=><button type="button" key={q.id}
          aria-label={`Question ${i+1}${answers[q.id]!==undefined?', answered':''}`}
          aria-current={position===i?'step':undefined}
          aria-controls={revealed?solutionId(q.id):undefined}
          onClick={()=>navigateToQuestion(i)}
          className={`h-9 w-9 rounded-lg border text-xs font-bold ${position===i?'bg-violet-700 border-violet-700 text-white':answers[q.id]!==undefined?'bg-violet-50 border-violet-300 text-violet-900':'bg-white border-slate-300 text-slate-700'}`}>{i+1}</button>)}
      </nav>
    </div>
    {!revealed?<>
      <article key={current.id} className="rounded-xl bg-white border border-slate-200 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap justify-between gap-2 text-xs font-semibold text-violet-700"><span>Question {position+1}/15 · TOS {current.tosCompetency} · {current.cognitiveLevel} (provisional)</span><span>Original draft candidate</span></div>
        <h3 className="font-bold text-base"><FormattedMathText text={current.prompt}/></h3>
        <fieldset className="space-y-2"><legend className="sr-only">Select your response</legend>{current.options.map((option,i)=><label key={i} className={`flex gap-3 items-center rounded-lg border p-3 text-sm cursor-pointer ${answers[current.id]===i?'bg-violet-50 border-violet-400':'bg-white border-slate-200 hover:bg-slate-50'}`}><input type="radio" name={`aem-board-${current.id}`} checked={answers[current.id]===i} onChange={()=>setAnswers(prev=>({...prev,[current.id]:i}))}/><span className="break-words min-w-0">{String.fromCharCode(65+i)}. <FormattedMathText text={option}/></span></label>)}</fieldset>
      </article>
      <div className="flex gap-2 justify-between"><button type="button" disabled={position===0} onClick={()=>setPosition(i=>i-1)} className="flex gap-1 items-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold disabled:opacity-40"><ArrowLeft size={16}/>Previous</button><button type="button" disabled={position===14} onClick={()=>setPosition(i=>i+1)} className="flex gap-1 items-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold disabled:opacity-40">Next<ArrowRight size={16}/></button></div>
      <button type="button" onClick={()=>{setRevealed(true);setPosition(0)}} className="w-full rounded-lg bg-violet-700 px-4 py-3 font-semibold text-white">Finish and review{attempted<15?` · ${15-attempted} unanswered count as incorrect`:''}</button>
    </>:<>
      <section className="rounded-xl bg-white border border-slate-200 p-4 sm:p-6 space-y-3" role="status">
        <div className="flex items-center gap-2 font-bold text-lg"><BookOpenCheck size={20} className="text-violet-700"/>Developmental diagnostic results</div>
        <p className="text-base"><strong>{correct}/15</strong> correct · {attempted} answered · {15-attempted} unanswered. <strong>This is not a certified examination score.</strong></p>
        <div className="overflow-x-auto"><table className="min-w-64 w-full text-sm"><thead><tr className="border-b text-left"><th className="py-2">PRC competency</th><th>Correct</th><th>Items</th></tr></thead><tbody>{competencyRows.map(row=><tr key={row.tos} className="border-b border-slate-100"><td className="py-2">{row.tos}</td><td>{row.correct}</td><td>{row.total}</td></tr>)}</tbody></table></div>
        <button type="button" onClick={()=>reset(formId)} className="inline-flex items-center gap-2 border border-violet-300 text-violet-800 rounded-lg px-3 py-2 text-sm font-semibold"><RotateCcw size={16}/>Retry this form</button>
      </section>
      <section className="space-y-3" aria-label="Question solutions">{questions.map((q,i)=><article key={q.id} id={solutionId(q.id)} tabIndex={-1}
        aria-label={`Solution to question ${i+1}`} className="scroll-mt-4 rounded-xl bg-white border border-slate-200 p-4 space-y-2 text-sm focus-visible:outline-2 focus-visible:outline-violet-600">
        <div className="flex justify-between gap-2 font-semibold"><span>#{i+1} · TOS {q.tosCompetency} · {q.cognitiveLevel}</span><span className={answers[q.id]===q.correctIndex?'text-emerald-700':'text-rose-700'}>{answers[q.id]===undefined?'Unanswered':answers[q.id]===q.correctIndex?'Correct':'Incorrect'}</span></div>
        <p><FormattedMathText text={q.prompt}/></p>
        <p><strong>Your answer:</strong> {answers[q.id]===undefined?'No response':<FormattedMathText text={q.options[answers[q.id]]}/>}</p>
        <p><strong>Correct answer:</strong> <FormattedMathText text={q.options[q.correctIndex]}/></p>
        {q.work.map((line,j)=><p key={j}><FormattedMathText text={line}/></p>)}
        <p className="text-xs text-amber-900"><strong>Conditions:</strong> <FormattedMathText text={q.restriction}/></p>
        <p className="text-xs text-slate-500">Draft answer and cognitive labels pending independent review. Related lesson: {q.topicId.toUpperCase()}.</p>
      </article>)}</section>
    </>}
    <p className="text-xs text-slate-500">These questions are exclusively local developmental exam candidates. They are not imported into, linked to, or approved by the application's scored-examination selector.</p>
  </section>;
};
