import { useEffect, useState } from 'react';
import { BookOpen, ChevronDown, ChevronRight } from 'lucide-react';
import { matchesStudyFilter, STUDY_FILTERS, type MathCatalogActivity, type StudyFilter } from './mathCatalogProgress';

interface MathLessonCatalogProps {
  active:boolean;
  subject:string;
  idPrefix:string;
  units?:readonly {unit_id:string;name:string;description?:string}[];
  catalog:readonly {
    entry:{topic_id:string;title:string;unit_id:string;priority?:string;concept:string;reference?:string;summary?:string};
    activity:MathCatalogActivity;
    studied:boolean;
  }[];
  initialUnit?:string;
  search:string;
  onClearSearch:()=>void;
  onOpenLesson:(id:string)=>void;
  onReviewDue:(unitId:string,lessonId:string)=>void;
  onPracticeUnit?:(unitId:string)=>void;
}

export function MathLessonCatalog({active,subject,idPrefix,units,catalog,initialUnit='',search,onClearSearch,onOpenLesson,onReviewDue,onPracticeUnit}:MathLessonCatalogProps){
  const [expanded,setExpanded]=useState(initialUnit);
  const [priority,setPriority]=useState('all');
  const [studyFilter,setStudyFilter]=useState<StudyFilter>('All');
  const [collapsedMatches,setCollapsedMatches]=useState<string[]>([]);
  useEffect(()=>setCollapsedMatches([]),[search,priority,studyFilter]);

  if(!active)return null;
  const term=search.trim().toLowerCase();
  const searched=catalog.filter(({entry})=>(priority==='all'||entry.priority===priority)&&
    `${entry.topic_id} ${entry.title} ${entry.concept}`.toLowerCase().includes(term));
  const visible=searched.filter(({activity})=>matchesStudyFilter(activity,studyFilter));
  const isFiltering=Boolean(term)||priority!=='all'||studyFilter!=='All';
  const hasPriorities=catalog.some(({entry})=>entry.priority);
  const renderLesson=({entry,activity,studied}:MathLessonCatalogProps['catalog'][number])=>(
    <article key={entry.topic_id} className="min-w-0 space-y-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
      <button type="button" id={`${idPrefix}-lesson-${entry.topic_id}`} onClick={()=>onOpenLesson(entry.topic_id)}
        className="flex w-full items-center justify-between gap-3 rounded-lg text-left hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:hover:bg-slate-800">
        <span className="min-w-0">
          <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">{entry.reference??entry.topic_id} · {entry.priority??(studied?'Studied':'Draft')}</span>
          <span className="mt-1 block text-sm font-semibold text-slate-900 dark:text-slate-100">{entry.title}</span>
          {entry.summary&&<span className="block text-sm text-slate-600 dark:text-slate-300">{entry.summary}</span>}
        </span>
        <BookOpen className="shrink-0 text-indigo-600 dark:text-indigo-300" size={19}/>
      </button>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-700 dark:text-slate-300">
        {activity.due>0&&<button type="button" onClick={()=>onReviewDue(entry.unit_id,entry.topic_id)}
          className="min-h-11 rounded-lg border border-indigo-200 px-3 font-semibold text-indigo-800 dark:border-indigo-700 dark:text-indigo-200">Review due practice ({activity.due})</button>}
        {activity.misses>0&&<span>{activity.misses} unresolved {activity.misses===1?'mistake':'mistakes'}</span>}
        {activity.accuracy!==null&&<span>{activity.accuracy}% latest practice accuracy</span>}
        {activity.flagged&&<span>Flagged for review</span>}
        {activity.selfMastered&&<span>Self-mastered</span>}
      </div>
    </article>
  );

  return (
    <section role="tabpanel" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600 dark:text-slate-300">{visible.length} of {catalog.length} topics</p>
        {hasPriorities&&<label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Priority <select aria-label="Topic priority" value={priority} onChange={e=>setPriority(e.target.value)} className="ml-1 px-3 py-2 border rounded-lg bg-white dark:border-slate-700 dark:bg-slate-900"><option value="all">All</option><option value="Core">Core</option><option value="Extended">Extended</option></select></label>}
      </div>
         <div role="group" aria-label="Topic progress filters" className="flex flex-wrap gap-2">
           {STUDY_FILTERS.map(filter=><button key={filter} type="button" aria-pressed={studyFilter===filter} onClick={()=>setStudyFilter(filter)}
             className={`min-h-11 rounded-lg border px-3 text-sm font-semibold ${studyFilter===filter?'border-indigo-300 bg-indigo-100 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950 dark:text-indigo-100':'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'}`}>
             {filter} ({searched.filter(({activity})=>matchesStudyFilter(activity,filter)).length})
           </button>)}
         </div>
         {!visible.length&&<p role="status" className="rounded-lg border bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">No matching {subject} topics. <button type="button" className="font-semibold text-indigo-800 underline dark:text-indigo-200" onClick={()=>{onClearSearch();setPriority('all');setStudyFilter('All')}}>Clear search and filters</button></p>}
         {units?units.map(unit=>{
           const topics=visible.filter(({entry})=>entry.unit_id===unit.unit_id);
           if(!topics.length)return null;
           const active=isFiltering?!collapsedMatches.includes(unit.unit_id):expanded===unit.unit_id;
           const due=topics.reduce((total,{activity})=>total+activity.due,0);
           return <section key={unit.unit_id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
             <button type="button" id={`${idPrefix}-module-${unit.unit_id}`} onClick={()=>{
               if(isFiltering)setCollapsedMatches(previous=>active?[...previous,unit.unit_id]:previous.filter(id=>id!==unit.unit_id));
               else setExpanded(active?'':unit.unit_id);
             }} aria-expanded={active} aria-controls={`${idPrefix}-unit-${unit.unit_id}`} className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:hover:bg-slate-800">
               <span className="font-extrabold text-slate-900 dark:text-slate-100">{unit.name} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">({topics.length} topics{due>0?` · ${due} due`:''})</span>
                 {unit.description&&<small className="block text-xs font-normal text-slate-500 dark:text-slate-400">{unit.description}</small>}
               </span>
               {active?<ChevronDown className="shrink-0" size={20}/>:<ChevronRight className="shrink-0" size={20}/>}
             </button>
             <div id={`${idPrefix}-unit-${unit.unit_id}`} hidden={!active} className="grid grid-cols-1 gap-2 border-t border-slate-200 p-3 xl:grid-cols-2 dark:border-slate-700">
               {topics.map(renderLesson)}
               {onPracticeUnit&&<button type="button" onClick={()=>onPracticeUnit(unit.unit_id)} className="min-h-11 justify-self-start rounded-lg border px-3 text-sm font-semibold text-indigo-800 dark:border-slate-700 dark:text-indigo-200">Practice this module →</button>}
             </div>
           </section>;
         }):visible.map(renderLesson)}
       </section>
  );
}
