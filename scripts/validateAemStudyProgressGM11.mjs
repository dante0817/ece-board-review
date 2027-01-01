/** Dependency-free developmental coverage and persistence-integration checks. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=x=>fs.readFileSync(path.join(root,x),'utf8');
const json=x=>JSON.parse(read(x));
const p='src/features/advanced-engineering-math/';
const lessons=json(p+'aemLessons.json'),a=json(p+'aemQuestions.json'),b=json(p+'aemAdditionalQuestions.json');
const curriculum=json(p+'aemCurriculum.json');
const source=read(p+'AdvancedEngineeringMathScreen.tsx');
const store=read(p+'aemPracticeHistory.ts');
const mistakes=[];
const test=(cond,msg)=>{if(!cond)mistakes.push(msg)};
test(lessons.length===49,'lesson count');
test(a.length===49&&b.length===49,'question counts');
for(const l of lessons){
 test(l.method.length>=95&&!l.method.startsWith('Identify the relevant'),'generic or short method: '+l.id);
 test(l.pitfall.length>55&&l.pitfall!==l.conditions,'generic pitfall: '+l.id);
 test(l.workedExample.steps.length>=2,'missing worked method: '+l.id);
}
for(const q of [...a,...b]){
 test(['foundation','standard','challenge'].includes(q.practiceDifficulty),'difficulty absent: '+q.id);
 test(q.scoredEligible===false&&q.independentlyApproved===false,'unsafe exam eligibility: '+q.id);
 test(q.status==='draft'&&q.verificationStatus==='editorial-draft','unverified content misrepresented: '+q.id);
 test(q.options.length===4&&new Set(q.options).size===4,'ambiguous option set: '+q.id);
}
for(const token of ['Saved practice history','Try this question again','Most recent attempt incorrect','Incorrect on any previous attempt','practiceDifficulty','historySummary','saveAemPracticeAttempts','Retry saving answers','practiceGroupId={practiceGroup}']){
 test(source.includes(token),'practice UI integration: '+token);
}
for(const token of ['ece:aem:practice-history:v1','version:1','lastCorrect','incorrect','storage.setItem','try{','catch']){
 test(store.includes(token),'persistence safety: '+token);
}
test(!store.includes('MANUAL_LEARN')&&!store.includes('scoredEligible'),'practice store contains non-AEM data');
const forward=a.find(x=>x.id==='aem06-01-q01');
test(/\[f\(x\+h\)-f\(x\)\]\/h/.test(forward?.prompt),'forward question must specify the normalized quotient');
test(forward?.options[forward.correctIndex]==='$2.1$'&&/0\.21.*Dividing.*2\.1/.test(forward.work[0]),
 'forward question must distinguish the sample change from the quotient');
const centered=a.find(x=>x.id==='aem06-03-q01');
test(/normalized centered second difference.*\/h²/.test(centered?.prompt),'centered question must specify the normalized stencil');
const firstDerivative=a.find(x=>x.id==='aem06-02-q01');
test(/real \$h\\ne0\$.*centered first-derivative quotient.*\/\(2h\).*exact arithmetic/.test(firstDerivative.prompt),
 'centered first derivative must specify the quotient, nonzero step and exact arithmetic');
const numericChoices=firstDerivative.options.map(choice=>/^\$(-?\d+)\$$/.exec(choice)?.[1]).map(Number);
test(numericChoices.every(Number.isFinite)&&new Set(numericChoices).size===4,
 'centered first derivative needs four distinct constants with no dependence on the step');
for(const h of [0.5,2,-1]){
 const quotient=((1+h)**2-(1-h)**2)/(2*h);
 test(numericChoices[firstDerivative.correctIndex]===quotient,'centered first derivative has the wrong key at h='+h);
}
const newton=a.find(x=>x.id==='aem07-03-q01');
test(/stationarity equation f′\(x\) = 0/.test(newton?.prompt),'Newton question must name the stationary equation');
const bessel=lessons.find(x=>x.id==='aem02-05');
test(/nonnegative Bessel order/.test(bessel?.workedExample.problem),'Bessel worked example must specify the order convention');
const jump=lessons.find(x=>x.id==='aem03-04');
test(/piecewise smooth periodic/.test(jump?.concept)&&/piecewise smooth periodic/.test(jump?.workedExample.problem),
 'Fourier jump rule requires the convergence hypotheses');
for(const [id,pattern] of [
 ['aem02-01',/Terms tending to zero are necessary.*harmonic series/],
 ['aem02-05',/use the nonnegative order/],
 ['aem05-05',/^Strict row diagonal dominance guarantees convergence of Gauss–Seidel/],
 ['aem06-04',/twice continuously differentiable.*b-a.*max/],
 ['aem06-07',/actual absolute error when.*exact.*approximate reference measures a discrepancy.*bound gives an upper limit/],
 ['aem07-04',/At a stationary point.*indefinite Hessian/],
]){
 const lesson=lessons.find(x=>x.id===id),card=curriculum.find(x=>x.runtimeLessonId===id);
 test(pattern.test(lesson?.conditions)&&card?.validation_requirements===lesson?.conditions,'reader and formula card applicability: '+id);
}
for(const id of ['aem05-05','aem06-07']){
 test(lessons.find(lesson=>lesson.id===id)?.conditions===a.find(question=>question.id===id+'-q01')?.restriction,
  'practice and reader applicability must agree: '+id);
}
if(mistakes.length){console.error(mistakes.join('\n'));process.exit(1)}
console.log('PASS — AEM study workflow wiring, 49 lesson methods and pitfalls, 98 difficulty labels, and reviewed content conditions');
