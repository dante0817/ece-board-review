import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const f=(p)=>fs.readFileSync(path.join(root,p),'utf8');
const read=(p)=>JSON.parse(f(p));
const prefix='src/features/advanced-engineering-math/';
const curriculum=read(prefix+'aemCurriculum.json');
const lessons=read(prefix+'aemLessons.json');
const questions=read(prefix+'aemQuestions.json');
const additional=read(prefix+'aemAdditionalQuestions.json');
const expected={AEM01:6,AEM02:7,AEM03:8,AEM04:8,AEM05:8,AEM06:7,AEM07:5};
const tos={AEM01:'4.1',AEM02:'4.2',AEM03:'4.2',AEM04:'4.3',AEM05:'4.4',AEM06:'4.5',AEM07:'4.5'};
const errors=[];const check=(condition,msg)=>{if(!condition)errors.push(msg)};
check(curriculum.length===49,`curriculum count: ${curriculum.length} instead of 49`);
check(lessons.length===49,`lesson count: ${lessons.length} instead of 49`);
check(questions.length===49,`checkpoint MCQ count: ${questions.length} instead of 49`);
check(additional.length===49,`supplemental practice MCQ count: ${additional.length} instead of 49`);
const uniq=(items,label)=>{const ids=items.map(x=>x.id);check(ids.length===new Set(ids).size,`duplicate ${label} ID`)};
uniq(curriculum,'curriculum');uniq(lessons,'lesson');uniq(questions,'question');uniq(additional,'supplemental question');
uniq([...questions,...additional],'all question');
const trackingIds=curriculum.map(x=>x.proposedTrackingId);
check(trackingIds.length===new Set(trackingIds).size,'duplicate lesson tracking ID');
const lessonsById=new Map(lessons.map(l=>[l.id,l]));
const curriculumById=new Map(curriculum.map(l=>[l.runtimeLessonId,l]));
for(const [moduleId,count] of Object.entries(expected)){
 check(curriculum.filter(l=>l.moduleId===moduleId).length===count,`${moduleId} incorrect lesson count`);
}
for(const c of curriculum){
 check(tos[c.moduleId]===c.tos,`TOS map mismatch: ${c.id}`);
 check(/^aem\d{2}-\d{2}$/.test(c.runtimeLessonId),`runtime ID malformed: ${c.id}`);
 check(/^chapter-top-aem-\d{2}-\d{2}$/.test(c.proposedTrackingId),`progress ID malformed: ${c.id}`);
 check(c.sources?.length>0 && c.sources.every(x=>x.status==='toc-mapped-not-passage-verified'),`reference mapping missing/provenance issue: ${c.id}`);
 const l=lessonsById.get(c.runtimeLessonId);
 check(!!l,`lesson missing: ${c.id}`);
 if(l){
  check(l.moduleId===c.moduleId&&l.tos===c.tos,`lesson TOS mismatch: ${c.id}`);
  check(l.formula===c.formula,`formula divergence: ${c.id}`);
  check(l.concept.length>=30,`concept too short: ${c.id}`);
  check(l.workedExample.steps.length>=2,`incomplete worked steps: ${c.id}`);
  check(l.workedExample.check.length>=15,`worked check missing: ${c.id}`);
  check(l.checkpoint.answer&&l.checkpoint.explanation,`checkpoint incomplete: ${c.id}`);
 }
}
for(const q of questions){
 const l=lessonsById.get(q.topicId);
 check(!!l,`question lesson target missing: ${q.id}`);
 if(!l)continue;
 check(q.moduleId===l.moduleId&&q.tosCompetency===l.tos,`question mapping mismatch: ${q.id}`);
 check(q.skillFamily===q.topicId,`family discrepancy: ${q.id}`);
 check(q.prompt===l.checkpoint.prompt,`question/checkpoint divergence: ${q.id}`);
 check(q.options.length===4&&new Set(q.options).size===4,`invalid option set: ${q.id}`);
 check(q.correctIndex>=0&&q.correctIndex<4,`invalid correct index: ${q.id}`);
 // Normalize only elementary answer-wording variations; numerical/math values must match exactly.
 const equivalent=(a,b)=>a===b||(a==='No, it diverges'&&b==='It diverges');
 check(equivalent(l.checkpoint.answer,q.options[q.correctIndex]),`answer mismatch: ${q.id}`);
 check(q.status==='draft'&&q.independentlyApproved===false&&q.scoredEligible===false,`unsafe eligibility: ${q.id}`);
 check(q.verificationStatus==='editorial-draft'&&q.cognitiveLevel==='unclassified-draft',`unreviewed question metadata misrepresented: ${q.id}`);
 check(Array.isArray(q.work)&&q.work.length>0,`missing explanation: ${q.id}`);
}
// The added bank must extend the original 49 without changing their checkpoint records.
const originalByTopic=new Map(questions.map(q=>[q.topicId,q]));
const skillIds=new Set();
for(const q of additional){
 const l=lessonsById.get(q.topicId);
 check(!!l,`supplemental question orphan: ${q.id}`);
 if(!l)continue;
 check(q.id===`${q.topicId}-q02`,`supplemental ID malformed: ${q.id}`);
 check(q.moduleId===l.moduleId&&q.tosCompetency===l.tos,`supplemental TOS mismatch: ${q.id}`);
 check(q.prompt!==originalByTopic.get(q.topicId)?.prompt,`supplemental copied checkpoint prompt: ${q.id}`);
 check(q.practiceOrigin==='supplemental-original-draft',`supplemental provenance missing: ${q.id}`);
 check(q.skillFamily.startsWith('aem-')&&!skillIds.has(q.skillFamily),`missing/nonunique supplemental skill label: ${q.id}`);
 skillIds.add(q.skillFamily);
 check(q.options?.length===4&&new Set(q.options).size===4,`supplemental options not unique: ${q.id}`);
 check(Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<4,`supplemental correctIndex invalid: ${q.id}`);
 check(q.work?.length>=2&&q.work.every(step=>step.trim().length>=24),`supplemental explanation incomplete: ${q.id}`);
 check(q.restriction?.length>=12,`supplemental restriction missing: ${q.id}`);
 check(q.status==='draft'&&q.independentlyApproved===false&&q.scoredEligible===false,`supplemental unsafe exam eligibility: ${q.id}`);
 check(q.verificationStatus==='editorial-draft'&&q.cognitiveLevel==='unclassified-draft',`supplemental misrepresented QA: ${q.id}`);
 check(q.sourceRefs?.length>0,`supplemental source reference missing: ${q.id}`);
 for(const value of [q.prompt,...q.options,...q.work]){
  check((value.match(/\$/g)??[]).length%2===0,`unbalanced math delimiters: ${q.id}`);
 }
}
check(additional.length+questions.length===98,'combined question count not 98');
for(const c of curriculum){
 check(additional.filter(q=>q.topicId===c.runtimeLessonId).length===1,`supplemental coverage missing: ${c.id}`);
}
const ui=f(prefix+'AdvancedEngineeringMathScreen.tsx');
check(ui.includes('Supplemental original questions only'),'practice origin filter missing');
check(ui.includes('AEM_ADDITIONAL_QUESTIONS.length'),'review status lacks supplemental count');
check(/const\s+questions\s*=\s*AEM_DRAFT_QUESTIONS\.filter\s*\(/.test(ui),'AEM practice must actually filter the combined 98-question bank');
check(ui.includes("import {AEM_AUTHORED_LESSONS,AEM_DRAFT_QUESTIONS"),'AEM practice screen must import the combined question bank');
const catAemCount=f('src/features/mathematics/mathCatalog.ts');
const navCounts=f('src/features/mathematics/mathCatalogCounts.ts');
const aemCountMatch=navCounts.match(/\baemQuestions\s*:\s*(\d+)\s*[,}]/);
check(!!aemCountMatch,'AEM navigation count missing');
if(aemCountMatch)check(Number(aemCountMatch[1])===questions.length+additional.length,`AEM navigation count ${aemCountMatch[1]} differs from ${questions.length+additional.length} actual draft questions`);
check(catAemCount.includes("from './mathCatalogCounts'") && catAemCount.includes('MATH_NAV_COUNTS.aemQuestions'),'AEM catalog does not use validated navigation count');
check(f(prefix+'aemContent.ts').includes('[...AEM_CHECKPOINT_QUESTIONS,...AEM_ADDITIONAL_QUESTIONS]'),'AEM practice bank does not combine checkpoint and supplemental questions');
const route=f('src/App.tsx'),ctx=f('src/context/ReviewContext.tsx'),cat=f('src/features/mathematics/mathCatalog.ts');
check(route.includes("currentScreen === 'advanced-engineering-math'"),'AEM route missing');
check(ctx.includes("| 'advanced-engineering-math'"),'AEM screen type missing');
check(cat.includes("destination:'advanced-engineering-math'"),'AEM catalog not activated');
check(cat.includes("availability:'available-draft',destination:'advanced-engineering-math'"),'AEM draft status missing');
check(f('src/components/Header.tsx').includes('aemLessons.json')&&f('src/features/advanced-engineering-math/AdvancedEngineeringMathScreen.tsx').includes('useMathLessonLaunch('),'Global search integration missing');
check(f('src/components/Sidebar.tsx').includes("'advanced-engineering-math'"),'Sidebar grouping missing');
const content=f(prefix+'aemContent.ts'),screen=f(prefix+'AdvancedEngineeringMathScreen.tsx');
check(content.includes('AEM_APPROVED_QUESTION_IDS:readonly string[]=[]'),'Board approval list not isolated');
check(content.includes('AEM_BOARD_READY=false'),'Board-ready flag not disabled');
check(screen.includes('Not approved for scored PRC mock examinations'),'AEM draft assessment warning missing');
check(!/luciaem|aemfinition|correctInaemx|inaempenaemnt/i.test(content+screen),'Code transformation corruption detected');
console.log(`AEM validation: ${curriculum.length} syllabus / ${lessons.length} lessons / ${questions.length} checkpoint + ${additional.length} supplemental = ${questions.length+additional.length} local draft MCQs`);
if(errors.length){for(const e of errors)console.error('FAIL',e);process.exitCode=1}else console.log('PASS — structural, mapping, question isolation and routing assertions');
