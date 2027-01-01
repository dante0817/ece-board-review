/** Source-level Learn Reader tests; does not replace full browser QA or math expert review. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { require as loadTs } from 'tsx/cjs/api';
import ts from 'typescript';
import { loadMathRegressionTs } from './mathRegressionSupport.mjs';
const root=path.resolve(import.meta.dirname,'..');
const read=(relative)=>fs.readFileSync(path.join(root,relative),'utf8');
const load = file => loadTs('../' + file, import.meta.url);
const {ALGEBRA_REFERENCE_CONTENT}=load('src/data/algebraReferenceContent.ts');
const {getLearnLesson}=load('src/domain/learn/legacyLessonAdapter.ts');
const {normalizeNotation,parseNotationInput,shiftEngineeringNotation}=load('src/domain/learn/powerOfTenNotation.ts');
const {LEARN_READER_STORAGE_KEY,emptyReaderStore,validateLearnReaderStore,parseReaderStore,resolveReaderProgress,updateReaderTopic,MAX_READER_BYTES}=load('src/domain/learn/readerProgress.ts');
const {exportLearnerArchive,previewLearnerImport,restoreLearnerArchive}=load('src/utils/learnerBackup.ts');
const lessons=Object.values(ALGEBRA_REFERENCE_CONTENT).map(getLearnLesson);
assert.equal(lessons.length,29);
assert.equal(new Set(lessons.map(l=>l.id)).size,29);
for(const lesson of lessons){
  assert(lesson.sections.length>=3,`${lesson.id} insufficient summary sections`);
  const ids=lesson.sections.map(s=>s.id);
  assert.equal(ids.length,new Set(ids).size,`Duplicate section in ${lesson.id}`);
  assert(lesson.sections.every(s=>s.blocks.length>0));
}
for (const id of ['top-functions', 'top-inverse-functions', 'top-rational-functions', 'top-inequalities', 'top-absolute-value', 'top-simultaneous-linear', 'top-complex-numbers', 'top-matrices', 'top-partial-fractions', 'top-arithmetic-seq', 'top-geometric-seq', 'top-harmonic-seq', 'top-binomial-theorem', 'top-word-problems', 'top-logarithms', 'top-polynomial-functions', 'top-factoring', 'top-polynomial-eq', 'top-rational-radical-eqs', 'top-laws-exponents', 'top-alg-fractions', 'top-linear-eq', 'top-real-numbers', 'top-signed-numbers', 'top-order-operations', 'top-algebraic-expressions']) {
  const lesson = getLearnLesson(ALGEBRA_REFERENCE_CONTENT[id]);
  assert.equal(lesson.status, 'draft');
  const sections = lesson.sections.filter(s => s.blocks.some(b => b.type === 'worked-example'));
  const plotType = id === 'top-algebraic-expressions' ? 'algebraic-expression-example' : id === 'top-order-operations' ? 'operation-order-example' : id === 'top-signed-numbers' ? 'signed-number-example' : id === 'top-real-numbers' ? 'real-number-example' : id === 'top-linear-eq' ? 'linear-equation-example' : id === 'top-alg-fractions' ? 'rational-expression-example' : id === 'top-laws-exponents' ? 'exponent-radical-example' : id === 'top-rational-radical-eqs' ? 'rational-radical-example' : id === 'top-polynomial-eq' ? 'polynomial-operations-example' : id === 'top-factoring' ? 'factoring-example' : id === 'top-polynomial-functions' ? 'polynomial-example' : id === 'top-logarithms' ? 'exponential-log-example' : id === 'top-word-problems' ? 'modeling-example' : id === 'top-binomial-theorem' ? 'binomial-example' : id.endsWith('-seq') ? 'sequence-example' : id === 'top-partial-fractions' ? 'partial-fraction-example' : id === 'top-matrices' ? 'matrix-example' : id === 'top-complex-numbers' ? 'argand-plot' : id === 'top-simultaneous-linear' ? 'system-plot' : ['top-inequalities', 'top-absolute-value'].includes(id) ? 'inequality-plot' : 'function-plot';
  assert(sections.some(s => s.blocks.some(b => b.type === plotType)));
  for (const objective of ALGEBRA_REFERENCE_CONTENT[id].objectives) {
    assert(sections.some(s => s.objectiveIds.includes(objective.id) && s.blocks.some(b => b.type === 'checkpoint')), objective.id);
  }
  for (const sectionId of ['overview','prerequisites','principles','examples','errors','applications', ...(ALGEBRA_REFERENCE_CONTENT[id].sources.length ? ['references'] : [])]) {
    assert(lesson.sections.some(s => s.id === sectionId), 'Missing legacy section ' + sectionId);
  }
}
const relationsComposition = lessons.find(lesson => lesson.id === 'top-functions').sections.find(section => section.id === 'composition');
const inverseComposition = lessons.find(lesson => lesson.id === 'top-inverse-functions').sections.find(section => section.id === 'composition');
assert(relationsComposition && inverseComposition);
const sharedActivity = section => section.blocks.filter(block => block.type !== 'checkpoint');
assert.deepEqual(sharedActivity(relationsComposition), sharedActivity(inverseComposition));
const checkpoint = section => section.blocks.find(block => block.type === 'checkpoint').prompt;
assert.notEqual(checkpoint(relationsComposition), checkpoint(inverseComposition));
assert.equal(relationsComposition.blocks.filter(block => block.type === 'composition-example').length, 1);
const {getFunctionPracticeWorkedExample} = load('src/data/lessons/functions.ts');
const {PRACTICE_CATALOG} = load('src/domain/practice/catalog.ts');
for (const topicId of ['top-functions', 'top-inverse-functions', 'top-rational-functions', 'top-polynomial-functions', 'top-polynomial-eq', 'top-factoring', 'top-alg-fractions']) {
  const bank = PRACTICE_CATALOG.filter(question => question.topicId === topicId);
  const questionIds = new Set(bank.map(question => question.legacyId));
  const linkedExamples = lessons.find(lesson => lesson.id === topicId).sections
    .flatMap(section => section.blocks.flatMap(block => block.type === 'worked-example-group' ? block.examples : [block]))
    .filter(block => block.type === 'worked-example' && questionIds.has(block.practiceQuestionId));
  assert.equal(linkedExamples.length, bank.length, topicId);
  assert.equal(new Set(linkedExamples.map(block => block.practiceQuestionId)).size, bank.length, topicId);
  for (const question of bank) {
    const questionId = question.legacyId;
    const example = getFunctionPracticeWorkedExample(topicId, questionId);
    assert.equal(example, linkedExamples.find(block => block.practiceQuestionId === questionId), questionId);
    assert(example?.steps.length >= 2 && example.check.length > 0, questionId);
    if (example.id === `practice-${questionId}`) assert.equal(example.problem, question.prompt, questionId);
    if (example.choices) assert.deepEqual(example.choices, question.options.map(option => option.text), questionId);
    if (example.alternateMethod) assert(example.alternateMethod.steps.length >= 2, questionId);
  }
}
const ratioContent = ALGEBRA_REFERENCE_CONTENT['top-ratios-proportions'];
const ratios = getLearnLesson(ratioContent);
const ratioSections = ratios.sections.filter(s => s.blocks.some(b => b.type === 'ratio-example'));
assert.equal(ratios.status, 'draft');
assert.equal(ratioSections.length, 8);
assert(ratioSections.every(s => s.blocks.some(b => b.type === 'worked-example') && s.blocks.some(b => b.type === 'checkpoint')));
assert(ratioContent.objectives.every(o => ratioSections.some(s => s.objectiveIds.includes(o.id))));
const notationContent = ALGEBRA_REFERENCE_CONTENT['top-scientific-notation'];
const notation = getLearnLesson(notationContent);
const notationSections = notation.sections.filter(s => s.blocks.some(b => b.type === 'notation-example'));
assert.equal(notation.status, 'draft');
assert.equal(notationSections.length, 8);
assert(notationSections.every(s => s.blocks.some(b => b.type === 'worked-example') && s.blocks.some(b => b.type === 'checkpoint')));
assert(notationContent.objectives.every(o => notationSections.some(s => s.objectiveIds.includes(o.id))));
for (const [input, step, mantissa, exponent] of [
  [9.99994, 1, 9.9999, 0], [9.99995, 1, 1, 1], [9.99999, 1, 1, 1],
  [-9.99999, 1, -1, 1], [10, 1, 1, 1], [0.000999999, 1, 1, -3],
  [999.99994, 3, 999.9999, 0], [999.99995, 3, 1, 3], [1000, 3, 1, 3],
  [-0.00099999996, 3, -1, -3], [0, 3, 0, 0], [Number.MIN_VALUE, 3, 5, -324],
  [Number.MIN_VALUE, 1, 5, -324], [Number.MAX_VALUE, 3, 179.7693, 306],
]) assert.deepEqual(normalizeNotation(input, step), {mantissa, exponent}, `${input} step ${step}`);
assert.equal(parseNotationInput(' −2.5e−3 '), -0.0025);
assert.equal(parseNotationInput('0e-500'), 0);
for (const input of ['', '1e', '3.4 mA', 'Infinity', '1e309', '1e-400']) assert.equal(parseNotationInput(input), null);
assert.deepEqual(shiftEngineeringNotation(999.99996, 0), {mantissa:'999.99996', exponent:0});
assert.deepEqual(shiftEngineeringNotation(999.99996, 1), {mantissa:'0.99999996', exponent:3});
assert.deepEqual(shiftEngineeringNotation(-999.99996, -1), {mantissa:'−999999.96', exponent:-3});
assert.deepEqual(shiftEngineeringNotation(Number.MIN_VALUE, 1), {mantissa:'0.005', exponent:-321});
const quad=getLearnLesson(ALGEBRA_REFERENCE_CONTENT['top-quadratics']);
assert.equal(quad.status,'draft');
assert.equal(quad.sections.length,7);
for (const example of ['standard-form', 'factoring', 'square-root', 'completing-square', 'method-choice']) {
  const sectionId = example === 'standard-form' ? 'introduction' : example;
  const section = quad.sections.find(item => item.id === sectionId);
  const interactions = section?.blocks.filter(block => block.type === 'quadratic-method-example');
  assert.equal(interactions?.length, 1, sectionId);
  assert.equal(interactions[0].example, example);
}
assert(quad.sections.find(s => s.id === 'quadratic-formula').blocks.some(b => b.type === 'quadratic-graph' && b.graph === 'roots'));
assert(quad.sections.find(s => s.id === 'discriminant').blocks.some(b => b.type === 'quadratic-graph' && b.graph === 'discriminant'));
const objectiveIds=ALGEBRA_REFERENCE_CONTENT['top-quadratics'].objectives.map(o=>o.id);
for(const id of objectiveIds){
  const sections=quad.sections.filter(s=>s.objectiveIds.includes(id));
  assert(sections.length,`Uncovered objective ${id}`);
  assert(sections.some(s=>s.blocks.some(b=>b.type==='worked-example')),`No worked example for ${id}`);
  assert(sections.some(s=>s.blocks.some(b=>b.type==='checkpoint')),`No checkpoint for ${id}`);
}
for(const sec of quad.sections){
  assert.equal(new Set(sec.blocks.map(b=>b.id)).size,sec.blocks.length,`Duplicate block in ${sec.id}`);
  for(const block of sec.blocks){
    if(block.type==='worked-example')assert(block.steps.length>=2&&block.check.length>0);
    if(block.type==='formula')assert(block.latex.length>0&&!block.latex.includes('$$'));
  }
}
const empty=emptyReaderStore();assert(validateLearnReaderStore(empty));
let state=updateReaderTopic({...quad,contentVersion:1},empty,{lastSectionId:'factoring',bookmarkedSectionIds:['factoring'],completedSectionIds:['introduction']});
assert.equal(resolveReaderProgress(quad,state).contentVersion,quad.contentVersion);
assert.deepEqual(resolveReaderProgress(quad,state).bookmarkedSectionIds,['factoring']);
assert(validateLearnReaderStore(state));assert.equal(resolveReaderProgress(quad,state).lastSectionId,'factoring');
assert.deepEqual(resolveReaderProgress(quad,state).completedSectionIds,['introduction']);
assert.deepEqual(resolveReaderProgress({...quad,sections:quad.sections.slice(0,1)},state).bookmarkedSectionIds,[]);
assert.equal(resolveReaderProgress({...quad,sections:quad.sections.slice(0,1)},state).lastSectionId,'introduction');
assert.deepEqual(parseReaderStore('{broken'),empty);
assert.deepEqual(parseReaderStore('x'.repeat(MAX_READER_BYTES+1)),empty);
assert.equal(validateLearnReaderStore({...state,topics:{'bad key':state.topics[quad.id]}}),false);
assert.equal(validateLearnReaderStore({...state,topics:{[quad.id]:{...state.topics[quad.id],completedSectionIds:['introduction','introduction']}}}),false);
const store=()=>{
  const map=new Map();return {map,length:0,key(i){return [...map.keys()][i]||null},getItem(k){return map.get(k)||null},setItem(k,v){map.set(k,v);this.length=map.size},removeItem(k){map.delete(k);this.length=map.size}};
};
const local=store();local.setItem(LEARN_READER_STORAGE_KEY,JSON.stringify(state));local.setItem('unmanaged_password','SECRET');
const archive=exportLearnerArchive(local);assert(archive.data[LEARN_READER_STORAGE_KEY]);assert(!('unmanaged_password' in archive.data));
assert.equal(previewLearnerImport(archive).preview.keys,1);
const brokenLocal=store();brokenLocal.setItem(LEARN_READER_STORAGE_KEY,'{bad');
assert.throws(()=>exportLearnerArchive(brokenLocal),/Learn Reader progress/);
assert.doesNotThrow(()=>previewLearnerImport({format:'BSECE-learner-backup',version:1,exportedAt:'2026-01-01',data:{}}));
assert.throws(()=>previewLearnerImport({...archive,data:{[LEARN_READER_STORAGE_KEY]:'{}'}}),/Invalid Learn Reader/);
const dest=store();restoreLearnerArchive(dest,archive);assert.equal(dest.getItem(LEARN_READER_STORAGE_KEY),archive.data[LEARN_READER_STORAGE_KEY]);

const geometry={...quad,id:'geo-plane-001',sections:[{...quad.sections[0],id:'GEO-PLANE-001-concept'}]};
const browsingStorage=store();
const writeItem=browsingStorage.setItem.bind(browsingStorage);
let failWrite=false;
browsingStorage.setItem=(key,value)=>{
  if(failWrite)throw new Error('Quota exceeded');
  writeItem(key,value);
};
let pending=Promise.resolve();
const navigator={locks:{request(key,callback){
  assert.equal(key,LEARN_READER_STORAGE_KEY);
  const commit=pending.then(callback);
  pending=commit.catch(()=>{});
  return commit;
}}};
const {commitReaderChange,readReaderStore,readRecentMathLesson,rememberMathLesson}=loadMathRegressionTs('src/domain/learn/readerProgress.ts',{
  localStorage:browsingStorage,navigator,window:{dispatchEvent(){}}
});
const topicProgress=state.topics[quad.id];
const largeStore={...empty,topics:Object.fromEntries(Array.from({length:600},(_,index)=>[`saved-lesson-${index}`,topicProgress]))};
writeItem(LEARN_READER_STORAGE_KEY,JSON.stringify(largeStore));
const sectionId=geometry.sections[0].id;
const commits=await Promise.all([
  commitReaderChange(latest=>updateReaderTopic(geometry,latest,{bookmarkedSectionIds:[sectionId]})),
  commitReaderChange(latest=>updateReaderTopic(geometry,latest,{completedSectionIds:[sectionId]})),
  commitReaderChange(latest=>updateReaderTopic(quad,latest,{lastSectionId:'factoring'})),
]);
assert(commits.every(Boolean));
const saved=readReaderStore();
assert.equal(Object.keys(saved.topics).length,602);
assert.deepEqual(resolveReaderProgress(geometry,saved).completedSectionIds,[sectionId]);
assert.deepEqual(resolveReaderProgress(geometry,saved).bookmarkedSectionIds,[sectionId]);
assert.equal(saved.topics[quad.id].lastSectionId,'factoring');
assert.equal(readRecentMathLesson(),null,'Existing reader data has no remembered lesson');
const openedLesson={screen:'plane-geometry',topicId:'GEO-PLANE-001',title:'Plane Geometry sample'};
assert.equal(await rememberMathLesson(openedLesson),true);
assert.deepEqual(readRecentMathLesson(),openedLesson);
assert.deepEqual(readReaderStore().topics,saved.topics,'Opening a lesson must preserve all reading progress');
assert.equal(await rememberMathLesson({...openedLesson,screen:'tests'}),false);
assert.deepEqual(readRecentMathLesson(),openedLesson);
const largeArchive=exportLearnerArchive(browsingStorage);
restoreLearnerArchive(dest,largeArchive);
assert.deepEqual(parseReaderStore(dest.getItem(LEARN_READER_STORAGE_KEY)),{...saved,recentMathLesson:openedLesson});
failWrite=true;
assert.equal(await commitReaderChange(latest=>({...latest,fontSize:'large'})),null);
assert.deepEqual(readReaderStore(),{...saved,recentMathLesson:openedLesson});
failWrite=false;
writeItem(LEARN_READER_STORAGE_KEY,'{bad');
assert.equal(await commitReaderChange(latest=>({...latest,fontSize:'large'})),null);
assert.equal(browsingStorage.getItem(LEARN_READER_STORAGE_KEY),'{bad');

// Do not accidentally grade or mutate subject/test keys when touching reading state.
assert(!Object.keys(state.topics[quad.id]).some(k=>/mastery|grade|score|quiz/i.test(k)));
for(const file of ['src/components/math/ReferenceInformedTopicScreen.tsx','src/components/learn-reader/LearnReaderLayout.tsx','src/components/learn-reader/LearnSectionRenderer.tsx','src/components/AlgebraScreen.tsx','src/context/ReviewContext.tsx','src/components/MathFormula.tsx','src/App.tsx']){
  const result=ts.transpileModule(read(file),{fileName:file,reportDiagnostics:true,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}});
  assert.equal(result.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0,`TS syntax errors in ${file}`);
}
console.log(`Learn Reader source QA PASS: ${lessons.length} lesson views, ${quad.sections.length} quadratic sections, ${objectiveIds.length} objectives, navigation/rendering syntax, reading-state validation and backup/restore.`);
