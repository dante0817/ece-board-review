/** MOB-07: exact-source-hash Math restoration, structural mapping, protected-content and routing checks.
 * Does not grant score eligibility or claim independently verified math correctness. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {reviewedMath,reviewedSource,reviewFixes,reviewedAdditions,shaFile} from './mob06ReviewedUi.mjs';
const base=JSON.parse(fs.readFileSync('scripts/MOB04_SOURCE_BASELINE_SHA256.json','utf8'));
const oldFiles=Object.keys(base);
assert.equal(oldFiles.length,405);
const original = file=>reviewedSource[file]??base[file];
const list=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
 const f=path.join(dir,e.name);return e.isDirectory()?list(f):e.isFile()?[f.replaceAll('\\','/')]:[];
}).sort();
const observed=list('src');
const adopted=Object.keys(reviewedMath).filter(f=>!base[f]);
const modified=Object.keys(reviewedMath).filter(f=>base[f]);
assert.equal(adopted.length,24,'Exactly 24 GM11 module files expected');
assert.equal(modified.length,8,'Exactly 8 integration files should differ from MOB06');
const additions = reviewedAdditions(base).map(([file]) => file);
assert.deepEqual(observed,[...oldFiles,...additions].sort(),'Source files must match the baseline and pinned additions');
for(const f of observed){
 const expected=reviewFixes[f]??reviewedMath[f]??original(f);
 assert.equal(shaFile(f),expected,`Unreviewed source change ${f}`);
}
// GM11 source and subsequent corrections are pinned separately by the hash checks above.
const protectedAcademicFiles=adopted.filter(f=>!f.endsWith('CalculusScreen.tsx'));
for(const f of protectedAcademicFiles)assert.ok(fs.statSync(f).size>20,`Restored academic source missing: ${f}`);
const read=f=>fs.readFileSync(f,'utf8');
const json=f=>JSON.parse(read(f));
const p='src/features/';
const calc=json(p+'calculus/calculusLessons.json'),calQ=json(p+'calculus/calculusQuestions.json'),calM=json(p+'calculus/calculusModules.json'),calReview=json(p+'calculus/calculusReviewRegister.json');
const de=json(p+'differential-equations/deLessons.json'),deQ=json(p+'differential-equations/deQuestions.json'),deS=json(p+'differential-equations/deCurriculum.json');
const aem=json(p+'advanced-engineering-math/aemLessons.json'),aemQ=json(p+'advanced-engineering-math/aemQuestions.json'),aemMore=json(p+'advanced-engineering-math/aemAdditionalQuestions.json'),aemC=json(p+'advanced-engineering-math/aemCurriculum.json'),board=json(p+'advanced-engineering-math/aemBoardCandidates.json');
assert.deepEqual([calc.length,calQ.length,calM.length,de.length,deQ.length,deS.length,aem.length,aemQ.length,aemMore.length,aemC.length,board.length],[90,130,10,54,108,54,49,49,49,49,30]);
const distinct=(entries,label)=>assert.equal(new Set(entries.map(x=>x.id)).size,entries.length,`Repeated ${label} IDs`);
for(const [rows,label] of [[calc,'Calculus lessons'],[calQ,'Calculus questions'],[calM,'Calculus modules'],[de,'DE lessons'],[deQ,'DE questions'],[aem,'AEM lessons'],[[...aemQ,...aemMore,...board],'AEM questions']])distinct(rows,label);
const map=(rows)=>new Map(rows.map(x=>[x.id,x]));const calcMap=map(calc),deMap=map(de),aemMap=map(aem);
for(const prefix of ['DC','IC']){assert.equal(calc.filter(l=>l.moduleId.startsWith(prefix)).length,45);assert.equal(calQ.filter(q=>q.moduleId.startsWith(prefix)).length,65);}
for(const q of calQ){assert.ok(calcMap.has(q.topicId),q.id);assert.equal(q.moduleId,calcMap.get(q.topicId).moduleId);}
for(const q of deQ){assert.ok(deMap.has(q.topicId),q.id);assert.equal(q.moduleId,deMap.get(q.topicId).moduleId);}
for(const q of [...aemQ,...aemMore,...board]){assert.ok(aemMap.has(q.topicId),q.id);assert.equal(q.moduleId,aemMap.get(q.topicId).moduleId);}
for(const l of [...calc,...de,...aem]){
 assert.equal(l.status,'draft',l.id);
 assert.ok(l.title&&l.concept&&l.workedExample&&l.checkpoint,l.id);
 assert.ok(l.latex||l.formula,`Missing formula: ${l.id}`);
}
for(const q of [...calQ,...deQ,...aemQ,...aemMore,...board]){
 assert.equal(q.scoredEligible,false,q.id);assert.equal(q.independentlyApproved,false,q.id);
 assert.equal(q.status,'draft',q.id);
 assert.ok(q.options.length===4 && new Set(q.options).size===4,q.id);
 assert.ok(Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<4,q.id);
}
for(const group of ['lessons','questions']){
 for(const entry of Object.values(calReview[group])) assert.equal(entry.independentExpert,false);
}
const cat=read(p+'mathematics/mathCatalog.ts'),app=read('src/App.tsx'),ctx=read('src/context/ReviewContext.tsx'),mobile=read('src/components/mobile/MobileSubjectsScreen.tsx'),tabs=read('src/components/mobile/MobileTabBar.tsx'),side=read('src/components/Sidebar.tsx');
for(const id of ['differential-calculus','integral-calculus','differential-equations','advanced-engineering-math']){
 assert.match(cat,new RegExp(`destination:'${id}'`));
 assert.match(cat,new RegExp(`availability:'available-draft',destination:'${id}'`));
 assert.ok(app.includes(`currentScreen === '${id}'`));
 assert.ok(ctx.includes(`| '${id}'`));
 assert.ok(mobile.includes(`id: '${id}'`));
 assert.ok(tabs.includes(`'${id}'`));
 assert.ok(side.includes(`'${id}'`));
}
assert.match(app,/const showMobileTabs = !strictLocked && !isFocusMode && !isLearnReaderActive/);
assert.match(app,/\['study-active', 'strict-active', 'finalizing'\]/);
assert.match(cat,/80 draft lessons/);
const backup=read('src/utils/learnerBackup.ts');
assert.match(backup,/validateAemPracticeHistory/);assert.match(backup,/AEM_PRACTICE_STORAGE_KEY/);
assert.match(ctx,/localStorage\.removeItem\(AEM_PRACTICE_STORAGE_KEY\)/);
const header=read('src/components/Header.tsx');
assert.match(header,/navigateToReferenceTopic\(hit.screen,\{topicId:hit.id,view:'learn',source:'search'\}\)/);
for(const file of ['calculus/CalculusScreen.tsx','differential-equations/DifferentialEquationsScreen.tsx','advanced-engineering-math/AdvancedEngineeringMathScreen.tsx']) {
 assert.match(read(p+file),/useMathLessonLaunch\(/);
}
// Syntax + local import resolution for every restored/modified TypeScript/TSX file.
const require=createRequire(import.meta.url);
let ts;try{ts=require('typescript')}catch{ts=require('/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript')}
for(const file of [...new Set([...additions,...modified])].filter(x=>/\.tsx?$/.test(x))){
 const ast=ts.createSourceFile(file,read(file),ts.ScriptTarget.ES2022,true,file.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
 assert.equal(ast.parseDiagnostics.length,0,`Syntax issue in ${file}: ${ast.parseDiagnostics.map(x=>x.messageText)}`);
 const imports=[];
 ast.forEachChild(n=>{if(ts.isImportDeclaration(n)&&n.moduleSpecifier&&ts.isStringLiteral(n.moduleSpecifier)) imports.push(n.moduleSpecifier.text)});
 for(const i of imports.filter(x=>x.startsWith('.'))){
  const target=path.resolve(path.dirname(file),i);
  assert.ok(['','.ts','.tsx','.json','.js','.mjs'].some(ext=>fs.existsSync(target+ext))||['index.ts','index.tsx','index.js'].some(child=>fs.existsSync(path.join(target,child))),`Unresolved ${i} in ${file}`);
 }
}
// Source-first QA. Keep independent numerical correctness and Android rendering as separate gates.
const probes=['scripts/validateDifferentialEquationsExpandedGM11.mjs','scripts/validateAdvancedEngineeringMathGM11.mjs','scripts/validateAemStudyProgressGM11.mjs','scripts/validateAemBoardDrillGM11.mjs','scripts/validateProbabilityStatisticsV10690.mjs'];
for(const probe of probes){
 const r=spawnSync(process.execPath,['--import','tsx',probe],{encoding:'utf8'});
 assert.equal(r.status,0,`Failed ${probe}: ${r.stdout}\n${r.stderr}`);
 console.log(r.stdout.trim().split('\n').at(-1));
}
console.log(`PASS MOB-07: 193 GM11 draft lessons, 336 local draft practice questions plus 30 isolated AEM board-style candidates; ${adopted.length} adopted files, ${modified.length} GM11 integration changes, and ${Object.keys(reviewFixes).length} pinned review fixes.`);
console.log('No board-exam approval, full mathematical correctness, Android APK build or physical-device certification is asserted.');
