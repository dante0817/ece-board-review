import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>JSON.parse(readFileSync(new URL('../src/features/differential-equations/'+f,import.meta.url),'utf8'));
const syllabus=read('deCurriculum.json'),lessons=read('deLessons.json'),questions=read('deQuestions.json');
const unique=(items,key)=>assert.equal(new Set(items.map(x=>x[key])).size,items.length,`Duplicate ${key}`);
assert.equal(syllabus.length,54);assert.equal(lessons.length,54);assert.equal(questions.length,108);
for(const dataset of [syllabus,lessons,questions])unique(dataset,'id');
const plan={DE01:6,DE02:8,DE03:8,DE04:8,DE05:8,DE06:8,DE07:8};
for(const [module,n] of Object.entries(plan)){
 assert.equal(lessons.filter(x=>x.moduleId===module).length,n,module);
 assert.equal(questions.filter(x=>x.moduleId===module).length,n*2,module);
}
const specs=new Map(syllabus.map(s=>[s.runtimeLessonId,s]));
for(const l of lessons){
 const s=specs.get(l.id);assert(s,`Unknown lesson ${l.id}`);assert.equal(l.moduleId,s.moduleId);
 assert(l.concept.length>90,`${l.id} missing concept`);
 assert(l.workedExample.problem.length>12&&l.workedExample.steps.length>=2&&l.workedExample.check.length>12,`${l.id} missing worked solution`);
 assert(l.checkpoint.prompt.length>12&&l.checkpoint.answer.length>0&&l.checkpoint.explanation.length>20,`${l.id} missing checkpoint`);
 assert(l.formula===s.formula&&l.conditions===s.validation_requirements,`${l.id} source constraints not preserved`);
 assert.equal(l.status,'draft');
}
const separationCheck=lessons.find(l=>l.id==='de02-02').workedExample.check;
assert.match(separationCheck,/6xe\^\{3x\^2\/2\}=3xy/);
assert.doesNotMatch(separationCheck,/\d\?/,'The separation verification still contains an unfinished calculation');
for(const q of questions){
 const s=specs.get(q.topicId);assert(s&&q.moduleId===s.moduleId,q.id);
 assert(q.options.length===4&&new Set(q.options).size===4,q.id);
 assert(Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<4,q.id);
 assert(q.work.every(x=>x.length>20),q.id);
 assert(q.scoredEligible===false&&q.independentlyApproved===false&&q.status==='draft',q.id);
 if(q.id.endsWith('q01'))assert.equal(q.options[q.correctIndex],lessons.find(l=>l.id===q.topicId).checkpoint.answer,q.id);
}
const ui=readFileSync(new URL('../src/features/differential-equations/DifferentialEquationsScreen.tsx',import.meta.url),'utf8');
const data=readFileSync(new URL('../src/features/differential-equations/deContent.ts',import.meta.url),'utf8');
const pilot=readFileSync(new URL('../src/features/differential-equations/dePilotContent.ts',import.meta.url),'utf8');
assert(data.includes('DE_PILOT_LESSONS[spec.runtimeLessonId] ??'), 'Pilot reader identity preservation');
for(const id of ['de02-02','de04-02','de06-02'])assert(pilot.includes(`'${id}':draft('${id}'`));
assert(ui.includes('DE_AUTHORED_LESSONS')&&ui.includes('DE_DRAFT_QUESTIONS'));
assert(ui.includes('Not approved for scored PRC mock examinations'));
console.log('DE development check passed: 54 distinct authored topic records, 108 practice questions, 7 module counts, preserved pilot reader, no scored eligibility.');
