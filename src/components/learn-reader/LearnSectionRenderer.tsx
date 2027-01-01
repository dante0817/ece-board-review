import React, { useState } from 'react';
import { BookOpenCheck, Check, ChevronDown } from 'lucide-react';
import { MathFormula, FormattedMathText } from '../MathFormula';
import type { LessonBlock, WorkedExampleBlock } from '../../domain/learn/lessonTypes';
import { TrigonometryDiagram } from './TrigonometryDiagram';
import { FunctionPlot } from './FunctionPlot';
import { CompositionExample } from './CompositionExample';
import { FunctionArithmeticExample } from './FunctionArithmeticExample';
import { RationalAsymptoteExample } from './RationalAsymptoteExample';
import { RationalRadicalExample } from './RationalRadicalExample';
import { ExponentRadicalExample } from './ExponentRadicalExample';
import { RationalExpressionExample } from './RationalExpressionExample';
import { LinearEquationExample } from './LinearEquationExample';
import { PolynomialOperationsExample } from './PolynomialOperationsExample';
import { FactoringExample } from './FactoringExample';
import { PolynomialExample } from './PolynomialExample';
import { QuadraticGraphExample } from './QuadraticGraphExample';
import { QuadraticMethodExample } from './QuadraticMethodExample';
import { RealNumberExample } from './RealNumberExample';
import { SignedNumberExample } from './SignedNumberExample';
import { OperationOrderExample } from './OperationOrderExample';
import { AlgebraicExpressionExample } from './AlgebraicExpressionExample';
import { RatioExample } from './RatioExample';
import { NotationExample } from './NotationExample';
import { ExponentialLogExample } from './ExponentialLogExample';
import { ModelingExample } from './ModelingExample';
import { BinomialExample } from './BinomialExample';
import { SequenceExample } from './SequenceExample';
import { PartialFractionExample } from './PartialFractionExample';
import { MatrixExample } from './MatrixExample';
import { ArgandPlot } from './ArgandPlot';
import { SystemPlot } from './SystemPlot';
import { InequalityPlot } from './InequalityPlot';

const base='text-base leading-[1.8] text-slate-700';
export const LearnSectionRenderer:React.FC<{blocks:LessonBlock[]}> = ({blocks})=> (
  <div className="space-y-7">
    {blocks.map(block=>{
      if (block.type === 'linear-equation-example') return <LinearEquationExample key={block.id} example={block.example} />;
      if (block.type === 'rational-expression-example') return <RationalExpressionExample key={block.id} example={block.example} />;
      if (block.type === 'exponent-radical-example') return <ExponentRadicalExample key={block.id} example={block.example} />;
      if (block.type === 'rational-radical-example') return <RationalRadicalExample key={block.id} example={block.example} />;
      if (block.type === 'polynomial-operations-example') return <PolynomialOperationsExample key={block.id} example={block.example} />;
      if (block.type === 'factoring-example') return <FactoringExample key={block.id} example={block.example} />;
      if (block.type === 'algebraic-expression-example') return <AlgebraicExpressionExample key={block.id} example={block.example} />;
      if (block.type === 'ratio-example') return <RatioExample key={block.id} example={block.example} />;
      if (block.type === 'notation-example') return <NotationExample key={block.id} example={block.example} />;
      if (block.type === 'operation-order-example') return <OperationOrderExample key={block.id} example={block.example} />;
      if (block.type === 'signed-number-example') return <SignedNumberExample key={block.id} example={block.example} />;
      if (block.type === 'real-number-example') return <RealNumberExample key={block.id} example={block.example} />;
      if (block.type === 'quadratic-graph') return <QuadraticGraphExample key={block.id} graph={block.graph} />;
      if (block.type === 'quadratic-method-example') return <QuadraticMethodExample key={block.id} example={block.example} />;
      if (block.type === 'polynomial-example') return <PolynomialExample key={block.id} example={block.example} />;
      if (block.type === 'exponential-log-example') return <ExponentialLogExample key={block.id} example={block.example} />;
      if (block.type === 'modeling-example') return <ModelingExample key={block.id} example={block.example} />;
      if (block.type === 'binomial-example') return <BinomialExample key={block.id} example={block.example} />;
      if (block.type === 'sequence-example') return <SequenceExample key={block.id} example={block.example} />;
      if (block.type === 'partial-fraction-example') return <PartialFractionExample key={block.id} example={block.example} />;
      if (block.type === 'matrix-example') return <MatrixExample key={block.id} example={block.example} />;
      if (block.type === 'argand-plot') return <ArgandPlot key={block.id} plot={block.plot} />;
      if (block.type === 'system-plot') return <SystemPlot key={block.id} plot={block.plot} />;
      if (block.type === 'inequality-plot') return <InequalityPlot key={block.id} plot={block.plot} />;
      if (block.type === 'function-plot') return <FunctionPlot key={block.id} plot={block.plot} />;
      if (block.type === 'composition-example') return <CompositionExample key={block.id} />;
      if (block.type === 'function-arithmetic-example') return <FunctionArithmeticExample key={block.id} />;
      if (block.type === 'rational-asymptote-example') return <RationalAsymptoteExample key={block.id} />;
      if(block.type==='diagram')return <TrigonometryDiagram key={block.id} diagram={block.diagram} caption={block.caption}/>;
      if(block.type==='formula')return (
        <figure key={block.id} className="mobile-lesson-formula rounded-xl border border-slate-200 bg-slate-50 px-3 sm:px-4 py-5 min-w-0">
          <div className="max-w-full overflow-x-auto"><MathFormula formula={block.latex} block /></div>
          {(block.description || block.variableNote || block.variables) && (
            <figcaption className="mt-2 space-y-2 text-sm leading-relaxed text-slate-600">
              {block.description && <p className="text-center">{block.description}</p>}
              {block.variableNote && <p><strong>Variables</strong> {block.variableNote}</p>}
              {block.variables && (
                <dl aria-label="Variable legend" className="grid grid-cols-[max-content_1fr] gap-x-3">
                  {Object.entries(block.variables).map(([symbol, meaning]) => (
                    <React.Fragment key={symbol}><dt className="font-semibold">{symbol}</dt><dd>{meaning}</dd></React.Fragment>
                  ))}
                </dl>
              )}
            </figcaption>
          )}
        </figure>
      );
      if(block.type==='worked-example')return <LearnWorkedExample key={block.id} {...block}/>;
      if (block.type === 'worked-example-group') return (
        <details key={block.id} className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
          <summary className="cursor-pointer font-semibold text-indigo-900">Worked examples from practice</summary>
          <div className="mt-4 space-y-4">
            {block.examples.map(example => <LearnWorkedExample key={example.id} {...example}/>)}
          </div>
        </details>
      );
      if(block.type==='checkpoint')return <LearnCheckpoint key={block.id} {...block}/>;
      if(block.type==='definition')return (
        <div key={block.id} className="border-l-[3px] border-blue-500 pl-4 py-1">
          <div className="text-xs font-bold uppercase tracking-wide text-blue-700 mb-1">Definition / Key Concept</div>
          <div className={base}><FormattedMathText text={block.text}/></div>
        </div>
      );
      if(block.type==='note')return <div key={block.id} className="rounded-lg bg-amber-50/70 border border-amber-100 p-4 text-[15px] leading-7 text-slate-700"><FormattedMathText text={block.text}/></div>;
      return <p key={block.id} className={base}><FormattedMathText text={block.text}/></p>;
    })}
  </div>
);

type WorkedExampleProps = WorkedExampleBlock & { openAlternateMethod?: boolean };

export const LearnWorkedExample: React.FC<WorkedExampleProps> = ({
  title, problem, choices, strategy, steps, alternateMethod, check, takeaway, openAlternateMethod,
}) => {
  const [guided,setGuided]=useState(false);
  const [stepCount,setStepCount]=useState(1);
  return (
    <section aria-label={`Worked example: ${title}`} className="border border-indigo-200 bg-white rounded-2xl overflow-hidden">
      <div className="px-4 sm:px-6 py-4 bg-indigo-50 border-b border-indigo-100 flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-2 font-bold text-indigo-950"><BookOpenCheck className="w-5 h-5"/><span>Worked example — {title}</span></div>
        <button type="button" onClick={()=>{setGuided(v=>!v);setStepCount(1);}} aria-expanded={guided} className="rounded-lg border border-indigo-200 bg-white px-3 py-2.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100">
          {guided?'Show full solution':'Guided steps'}
        </button>
      </div>
      <div className="px-4 sm:px-6 py-5 space-y-4">
        <div className="text-[16px] font-semibold text-slate-900 leading-7"><FormattedMathText text={problem}/></div>
        {choices && (
          <ul aria-label="Answer choices" className="list-disc space-y-1 break-words ps-5 text-sm text-slate-700">
            {choices.map(choice => <li key={choice}><FormattedMathText text={choice}/></li>)}
          </ul>
        )}
        {strategy && <p className="text-sm text-slate-600"><strong>Strategy: </strong>{strategy}</p>}
        <ol className="space-y-3">
          {steps.slice(0,guided?stepCount:undefined).map((step,i)=><li key={i} className="flex gap-3 items-start text-[15px] text-slate-700 leading-7"><span className="shrink-0 w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center">{i+1}</span><div className="min-w-0 flex-1"><FormattedMathText text={step}/></div></li>)}
        </ol>
        {guided && stepCount < steps.length && <button type="button" onClick={()=>setStepCount(n=>Math.min(steps.length,n+1))} className="rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700">Show next step <ChevronDown className="w-4 h-4 inline"/></button>}
        {(!guided||stepCount===steps.length) && <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-950"><strong><Check className="inline w-4 h-4"/> Verify: </strong><FormattedMathText text={check}/>{takeaway&&<p className="mt-1 text-slate-700"><strong>Remember: </strong>{takeaway}</p>}</div>}
        {alternateMethod && (!guided || stepCount === steps.length) && (
          <details open={openAlternateMethod} className="rounded-lg border border-indigo-200 bg-indigo-50/40 px-4 py-3">
            <summary className="cursor-pointer text-sm font-semibold text-indigo-800">
              Another method · {alternateMethod.title}
            </summary>
            <ol className="mt-3 list-decimal space-y-2 ps-5 text-[15px] leading-7 text-slate-700">
              {alternateMethod.steps.map(step => <li key={step}><FormattedMathText text={step}/></li>)}
            </ol>
          </details>
        )}
      </div>
    </section>
  );
};
const LearnCheckpoint:React.FC<Extract<LessonBlock,{type:'checkpoint'}>>=({prompt,answer,explanation})=>{
  const [show,setShow]=useState(false);
  return <section className="border border-teal-200 rounded-xl bg-teal-50/40 px-4 sm:px-5 py-4 space-y-3">
    <div className="uppercase text-xs font-bold text-teal-700 tracking-wide">Try it yourself · ungraded</div>
    <p className="font-semibold text-slate-900 text-[15px] leading-7"><FormattedMathText text={prompt}/></p>
    <button type="button" aria-expanded={show} onClick={()=>setShow(s=>!s)} className="rounded-lg border border-teal-300 bg-white px-4 py-3 text-sm font-semibold text-teal-800 hover:bg-teal-100">{show?'Hide answer':'Show answer'}</button>
    {show && <div className="text-sm text-teal-950 leading-6"><strong>Answer: </strong><FormattedMathText text={answer}/>{explanation&&<p className="mt-1 text-slate-700">{explanation}</p>}</div>}
  </section>;
};
