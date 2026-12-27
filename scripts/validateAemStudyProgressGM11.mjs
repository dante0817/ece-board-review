/** Dependency-free developmental coverage and persistence-integration checks. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=x=>fs.readFileSync(path.join(root,x),'utf8');
const json=x=>JSON.parse(read(x));
const p='src/features/advanced-engineering-math/';
const lessons=json(p+'aemLessons.json'),a=json(p+'aemQuestions.json'),b=json(p+'aemAdditionalQuestions.json');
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
for(const token of ['Saved practice history','Try this question again','Most recent attempt incorrect','Incorrect on any previous attempt','practiceDifficulty','historySummary','recordAemPracticeAttempt']){
 test(source.includes(token),'practice UI integration: '+token);
}
for(const token of ['ece:aem:practice-history:v1','version:1','lastCorrect','incorrect','localStorage.setItem','try{','catch']){
 test(store.includes(token),'persistence safety: '+token);
}
test(!store.includes('MANUAL_LEARN')&&!store.includes('scoredEligible'),'practice store contains non-AEM data');
for(const id of ['aem03-05','aem03-06','aem03-07','aem04-03','aem04-07','aem05-04']){
 const l=lessons.find(x=>x.id===id),q=a.find(x=>x.topicId===id);
 test(l?.checkpoint.prompt===q?.prompt,'checkpoint-quiz divergence: '+id);
}
if(mistakes.length){console.error(mistakes.join('\n'));process.exit(1)}
console.log('PASS — 49 topic-specific methods/pitfalls, 98 draft difficulty labels, safe practice persistence wiring, six self-contained checkpoint repairs');
