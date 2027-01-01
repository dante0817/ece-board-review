import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const get=(name)=>fs.readFileSync(path.join(root,name),'utf8');
const parse=(name)=>JSON.parse(get(name));
const prefix='src/features/advanced-engineering-math/';
const questions=parse(prefix+'aemBoardCandidates.json');
const existing=[...parse(prefix+'aemQuestions.json'),...parse(prefix+'aemAdditionalQuestions.json')];
const lessons=parse(prefix+'aemLessons.json');
const curriculum=parse(prefix+'aemCurriculum.json');
const blueprint={
  '4.1':{application:2,analysis:0},'4.2':{application:2,analysis:2},
  '4.3':{application:2,analysis:1},'4.4':{application:2,analysis:1},
  '4.5':{application:2,analysis:1},
};
const errors=[];
function check(v,message){if(!v)errors.push(message)}
const unique=(values,label)=>check(new Set(values).size===values.length,`Duplicate ${label}`);
const normalize=(s)=>s.toLowerCase().replace(/\s+/g,' ').replace(/\\/g,'').trim();
const priorPromptSet=new Set([
  ...existing.map(q=>q.prompt),
  ...lessons.flatMap(lesson=>[lesson.workedExample.problem,lesson.checkpoint.prompt]),
].map(normalize));
const priorIds=new Set(existing.map(q=>q.id));
const priorFamilySet=new Set(existing.map(q=>q.skillFamily));
const byTopic=new Map(curriculum.map(c=>[c.runtimeLessonId,c]));
check(questions.length===30,`Expected 30 board-style draft candidates, got ${questions.length}`);
unique(questions.map(q=>q.id),'candidate ID');
unique(questions.map(q=>q.skillFamily),'candidate method-family label');
unique(questions.map(q=>normalize(q.prompt)),'candidate prompt');
for(const q of questions){
  const c=byTopic.get(q.topicId);
  check(!!c,`${q.id}: missing lesson`);
  if(c){check(q.moduleId===c.moduleId&&q.tosCompetency===c.tos,`${q.id}: bad module/competency mapping`)}
  check(/^aem-board-\d{2}-(app|ana)-\d{2}$/.test(q.id),`${q.id}: bad ID`);
  check(q.status==='draft'&&q.independentlyApproved===false&&q.scoredEligible===false&&q.verificationStatus==='editorial-draft'&&q.familyReview==='pending-independent-review',`${q.id}: unsafe approval flags`);
  check(['application','analysis'].includes(q.cognitiveLevel),`${q.id}: missing proposed cognitive category`);
  check(!priorIds.has(q.id)&&!priorPromptSet.has(normalize(q.prompt)),`${q.id}: duplicate practice or lesson prompt`);
  check(!priorFamilySet.has(q.skillFamily),`${q.id}: reused existing method-family label`);
  check(Array.isArray(q.options)&&q.options.length===4&&new Set(q.options).size===4,`${q.id}: answer choices invalid`);
  check(Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<4,`${q.id}: answer index invalid`);
  check(Array.isArray(q.work)&&q.work.length>=2,`${q.id}: worked explanation incomplete`);
  check(q.restriction?.length>=12,`${q.id}: missing mathematical conditions`);
  check(Array.isArray(q.sourceRefs)&&q.sourceRefs.length>=1,`${q.id}: source locator missing`);
  for(const s of [q.prompt,...q.options,...q.work]){
    check((s.match(/\$/g)||[]).length%2===0,`${q.id}: unbalanced math delimiters`);
  }
}
const gaussSeidelY=9/4,gaussSeidelX=(4+gaussSeidelY)/3;
const keyedAnswer=id=>{
  const item=questions.find(q=>q.id===`aem-board-${id}`);
  return item?.options[item.correctIndex];
};
check(gaussSeidelX===25/12&&keyedAnswer('44-app-03')==='$(25/12,9/4)$','Revised Gauss–Seidel iterate has the wrong key');
check(keyedAnswer('42-ana-04')==='$1/2$'&&((2+1)+(1**2-3))/2===1/2,'Revised Fourier jump has the wrong key');
const simpsonSamples=[0,1,2,3,4].map(x=>x**3+1);
const simpson=simpsonSamples.reduce((sum,value,i)=>sum+value*[1,4,2,4,1][i],0)/3;
check(keyedAnswer('45-app-03')===`$${simpson}$`,'Revised composite Simpson item has the wrong key');
const slots=[];
for(const [tos,levels] of Object.entries(blueprint)){
  for(const [level,needed] of Object.entries(levels)){
    const sorted=questions.filter(q=>q.tosCompetency===tos&&q.cognitiveLevel===level).sort((a,b)=>a.id.localeCompare(b.id));
    check(sorted.length===needed*2,`${tos}/${level} expected ${needed*2} draft candidates; found ${sorted.length}`);
    slots.push({tos,level,needed,sorted});
  }
}
const forms={};
for(const form of ['A','B']){
  const selected=slots.flatMap(s=>s.sorted.filter((_,index)=>index%2===(form==='A'?0:1)));
  forms[form]=selected;
  unique(selected.map(q=>q.id),`Form ${form} question`);
  check(selected.length===15,`Form ${form} has ${selected.length} items`);
  check(selected.filter(q=>q.cognitiveLevel==='application').length===10,`Form ${form} not 10 application items`);
  check(selected.filter(q=>q.cognitiveLevel==='analysis').length===5,`Form ${form} not 5 analysis items`);
  for(const tos of Object.keys(blueprint)){
    const got=selected.filter(q=>q.tosCompetency===tos).length;
    const expected=Object.values(blueprint[tos]).reduce((a,b)=>a+b,0);
    check(got===expected,`Form ${form} ${tos} expected ${expected}, got ${got}`);
  }
}
check(forms.A.every(q=>!forms.B.includes(q)),`Forms A and B overlap`);
check([...forms.A,...forms.B].length===questions.length,`Candidate bank contains unused items`);
const screen=get(prefix+'AdvancedEngineeringMathScreen.tsx');
const drill=get(prefix+'AEMBoardStyleDrill.tsx');
const selector=get(prefix+'aemAssessmentBlueprint.ts');
check(screen.includes("{tab==='board'&&<AEMBoardStyleDrill/>}"),'AEM board-drill tab missing');
check(drill.includes('Finish and review')&&drill.includes('NOT an official mock exam'),'Draft-only diagnostic UI missing');
check(drill.includes('setRevealed(true)')&&drill.includes('!revealed'),'Answers not withheld until completion');
check(drill.includes('session-only')&&!/aemPracticeHistory|localStorage|sessionStorage/.test(drill),'Drill must be session-only and independent of saved practice attempts');
check(selector.includes('AEM_BOARD_READY=false')&&selector.includes('AEM_APPROVED_QUESTION_IDS:readonly string[]=[]'),'Board exam disabled flags missing');
const allAppText=get('src/App.tsx')+get('src/data/mockExamQuestions.ts')+get('src/data/boardExpansionQuestions.ts');
check(!allAppText.includes('aemBoardCandidates'),'Draft bank leaked into scored question store');
console.log('AEM-08 quota/integrity report:');
for(const [form,qs] of Object.entries(forms)){
 const byTos=Object.fromEntries(Object.keys(blueprint).map(t=>[t,qs.filter(q=>q.tosCompetency===t).length]));
 console.log(`  Form ${form}: ${qs.length} items; TOS ${JSON.stringify(byTos)}; application=10, analysis=5`);
}
if(errors.length){for(const e of errors)console.error('FAIL',e);process.exitCode=1}
else console.log('PASS — 30 draft candidates, two disjoint quota-compliant forms, source isolation and answer metadata');
