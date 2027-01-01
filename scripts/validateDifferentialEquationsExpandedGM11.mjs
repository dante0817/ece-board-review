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
const lessonById=new Map(lessons.map(lesson=>[lesson.id,lesson]));
const questionById=new Map(questions.map(question=>[question.id,question]));
for(const l of lessons){
 const s=specs.get(l.id);assert(s,`Unknown lesson ${l.id}`);assert.equal(l.moduleId,s.moduleId);
 assert(l.concept.length>90,`${l.id} missing concept`);
 assert(l.workedExample.problem.length>12&&l.workedExample.steps.length>=2&&l.workedExample.check.length>12,`${l.id} missing worked solution`);
 assert(l.checkpoint.prompt.length>12&&l.checkpoint.answer.length>0&&l.checkpoint.explanation.length>20,`${l.id} missing checkpoint`);
 assert(l.formula===s.formula&&l.conditions===s.validation_requirements,`${l.id} source constraints not preserved`);
 assert.equal(l.status,'draft');
 assert.deepEqual(questions.filter(q=>q.topicId===l.id).map(q=>q.id).sort(),
  [l.id+'-q01',l.id+'-q02'], l.id+' must have its own checkpoint and independent variant');
}
const separationCheck=lessonById.get('de02-02').workedExample.check;
assert.match(separationCheck,/6xe\^\{3x\^2\/2\}=3xy/);
assert.doesNotMatch(separationCheck,/\d\?/,'The separation verification still contains an unfinished calculation');
for(const q of questions){
 const s=specs.get(q.topicId);assert(s&&q.moduleId===s.moduleId,q.id);
 assert(q.options.length===4&&new Set(q.options).size===4,q.id);
 assert(Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<4,q.id);
 assert(q.work.every(x=>x.length>20),q.id);
 assert(q.scoredEligible===false&&q.independentlyApproved===false&&q.status==='draft',q.id);
 if(q.id.endsWith('q01')) {
  const checkpoint=lessonById.get(q.topicId).checkpoint;
  assert.equal(q.prompt,checkpoint.prompt,q.id);
  assert.equal(q.options[q.correctIndex],q.id==='de03-07-q01'?checkpoint.answer.replace(/^k = /,'').replace(/\.$/,''):checkpoint.answer,q.id);
 }
}
const euler=lessonById.get('de04-06');
assert.match(euler.formula,/y=\|x\|\^m/);
assert.match(euler.method,/x<0.*\\sqrt\{-x\}/);
assert.match(euler.conditions,/repeated real root.*ln\|x\|/);
const resonance=lessonById.get('de05-08');
assert.match(resonance.concept,/undamped oscillator.*oscillations persist.*grows in amplitude/);
const mixing=lessonById.get('de03-07');
assert.match(mixing.workedExample.problem,/well-mixed 100-L tank.*Pure water enters.*well-mixed solution leaves/);
assert.match(mixing.checkpoint.prompt,/Pure water flows in.*well-mixed solution flows out/);
const pulse=lessonById.get('de07-03').checkpoint;
for(const prompt of [pulse.prompt,questionById.get('de07-03-q02').prompt]){
 assert.match(prompt,/u\(s\) = 0 for s < 0 and u\(s\) = 1 for s ≥ 0/);
}
assert.match(pulse.explanation,/including the switch at t=4/);
const impulse=lessonById.get('de07-05');
assert.match(impulse.concept,/For a > 0/);
assert.match(impulse.conditions,/a > 0.*t = 0 requires a convention/);
assert.match(questionById.get('de07-05-q01').work[0],/positive time a = 3/);
for(const text of [lessonById.get('de02-04').conditions,questionById.get('de02-04-q01').restriction,questionById.get('de02-04-q02').restriction]){
 assert.match(text,/μ is nonzero/);
 assert.doesNotMatch(text,/\\mu/);
}
assert.match(questionById.get('de01-05-q02').work.join(' '),/at least one local solution.*failure leaves uniqueness undecided/);
const ui=readFileSync(new URL('../src/features/differential-equations/DifferentialEquationsScreen.tsx',import.meta.url),'utf8');
const data=readFileSync(new URL('../src/features/differential-equations/deContent.ts',import.meta.url),'utf8');
const pilot=readFileSync(new URL('../src/features/differential-equations/dePilotContent.ts',import.meta.url),'utf8');
assert(data.includes('DE_PILOT_LESSONS[spec.runtimeLessonId] ??'), 'Pilot reader identity preservation');
for(const id of ['de02-02','de04-02','de06-02'])assert(pilot.includes(`'${id}':draft('${id}'`));
assert(ui.includes('DE_AUTHORED_LESSONS')&&ui.includes('DE_DRAFT_QUESTIONS'));
assert(ui.includes('Not approved for scored PRC mock examinations'));
console.log('PASS Differential Equations expanded content: 54 lessons and checkpoints, 108 developmental questions, corrected applicability and notation, preserved pilot reader, and no scored eligibility.');
