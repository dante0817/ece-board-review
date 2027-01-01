import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';

const temp=mkdtempSync(join(tmpdir(),'bsece-v1034-qa-'));
try {
  const tsc = createRequire(import.meta.url).resolve('typescript/bin/tsc');
  execFileSync(process.execPath,[tsc,'--project','tsconfig.practice.v1032.json','--outDir',temp,'--module','commonjs',
    '--moduleResolution','node','--noEmit','false','--pretty','false'],{stdio:'pipe'});
  const req=createRequire(join(temp,'qa.cjs'));
  const {PRACTICE_CATALOG,PRACTICE_QUESTIONS_BY_KEY,filterPracticeQuestions,getPracticeQuestionRevision}=req(join(temp,'domain/practice/catalog.js'));
  const {ALGEBRA_REFERENCE_CONTENT}=req(join(temp,'data/algebraReferenceContent.js'));
  const {createPracticeSession,emptyPracticeStore,recordSessionAnswer,savePracticeStore,loadPracticeStore,
    endPracticeSession}=req(join(temp,'domain/practice/practiceStorage.js'));
  const {exportLearnerArchive,previewLearnerImport,restoreLearnerArchive}=req(join(temp,'utils/learnerBackup.js'));
  const original=[...PRACTICE_QUESTIONS_BY_KEY.values()].filter(q=>q.bankId==='algebra-expansion-v1034');
  assert.equal(original.length,100);
  assert.equal(PRACTICE_CATALOG.filter(q=>q.bankId!=='trigonometry-pilot').length,1082);
  const ratios = filterPracticeQuestions(PRACTICE_CATALOG, { topicId:'top-ratios-proportions', subskill:'', difficulty:'', search:'', status:'all' });
  assert.equal(ratios.length, 24);
  const notation = filterPracticeQuestions(PRACTICE_CATALOG, { topicId:'top-scientific-notation', subskill:'', difficulty:'', search:'', status:'all' });
  assert.equal(notation.length, 24);
  for (const [topic, count] of [['top-functions',68], ['top-inverse-functions',30], ['top-rational-functions',30], ['top-inequalities',40], ['top-absolute-value',26], ['top-simultaneous-linear',45], ['top-complex-numbers',62], ['top-matrices',49], ['top-partial-fractions',42], ['top-arithmetic-seq',34], ['top-geometric-seq',36], ['top-harmonic-seq',22], ['top-binomial-theorem',26], ['top-word-problems',30], ['top-logarithms',49], ['top-polynomial-functions',30], ['top-factoring',40], ['top-polynomial-eq',40], ['top-rational-radical-eqs',34], ['top-laws-exponents',39], ['top-alg-fractions',43], ['top-linear-eq',48], ['top-real-numbers',24], ['top-signed-numbers',24], ['top-order-operations',24], ['top-algebraic-expressions',24]]) {
    assert.equal(PRACTICE_CATALOG.filter(q => q.topicId === topic).length, count);
  }
  for (const [topicId, subskill] of [
    ['top-harmonic-seq', 'ECE application'],
    ['top-absolute-value', 'ECE tolerance'],
    ['top-inequalities', 'ECE application'],
    ['top-arithmetic-seq', 'ECE application'],
  ]) {
    const applications = filterPracticeQuestions(PRACTICE_CATALOG, { topicId, subskill, difficulty: 'Board-level', search: '', status: 'all' });
    assert.equal(applications.length, 9, topicId);
    assert(applications.every(question => question.problemType === 'Application'), topicId);
  }
  for (const [topicId, subskill, count] of [
    ['top-geometric-seq', 'Geometric mean', 9],
    ['top-logarithms', 'Growth and decay', 7],
    ['top-functions', 'Piecewise functions', 9],
    ['top-simultaneous-linear', 'Nonlinear systems', 10],
    ['top-matrices', 'Solving systems', 7],
    ['top-partial-fractions', 'Mixed-factor setup', 10],
  ]) {
    assert.equal(filterPracticeQuestions(PRACTICE_CATALOG, { topicId, subskill, difficulty: '', search: '', status: 'all' }).length, count, topicId);
  }
  for (const [subskill, count] of [
    ['Polar conversion', 5], ['Polar multiplication', 2], ['De Moivre’s theorem', 5], ['Nth roots', 6],
    ['Complex quadratic roots', 9], ['ECE application', 10],
  ]) {
    assert.equal(filterPracticeQuestions(PRACTICE_CATALOG, { topicId: 'top-complex-numbers', subskill, difficulty: '', search: '', status: 'all' }).length, count, subskill);
  }
  const appliedLogarithms = filterPracticeQuestions(PRACTICE_CATALOG, {
    topicId: 'top-logarithms', subskill: 'ECE application', difficulty: '', search: '', status: 'all',
  });
  assert.equal(appliedLogarithms.length, 7);
  assert(appliedLogarithms.some(q => q.key === 'reference:top-logarithms:q-log-6'));
  const replacements = new Map([
    ['algebra-expansion-v1034:alge34-011', 'logarithm-fractional-exponent'],
    ['reference:top-matrices:q-mat-11', 'matrix-dimensions-both-orders'],
    ['algebra-expansion-v1034:alge34-075', 'common-factor-and-sum-of-cubes'],
    ['reference:top-rational-radical-eqs:q-rreq-9', 'extraneous-root-after-two-squarings'],
  ]);
  const retiredKeys = new Set(['reference:top-laws-exponents:q-exp-8', 'reference:top-inequalities:q-ineq-9', 'reference:top-rational-radical-eqs:q-rreq-10', 'reference:top-simultaneous-linear:q-sys-11', 'reference:top-logarithms:q-log-15', 'algebra-expansion-v1034:alge34-015', ...replacements.keys()]);
  for (const key of retiredKeys) {
    assert(PRACTICE_QUESTIONS_BY_KEY.has(key), `Saved sets require ${key}`);
    assert(!PRACTICE_CATALOG.some(q => q.key === key), `Retired question still offered: ${key}`);
  }
  for (const [retiredKey, id] of replacements) {
    const retired = PRACTICE_QUESTIONS_BY_KEY.get(retiredKey);
    const active = PRACTICE_CATALOG.find(q => q.key === `algebra-practice-replacements:${id}`);
    assert(active, `Replacement is missing: ${id}`);
    assert.deepEqual([active.topicId, active.subskill, active.difficulty], [retired.topicId, retired.subskill, retired.difficulty]);
    assert.notEqual(active.revision, retired.revision);
  }
  assert.equal(PRACTICE_CATALOG.filter(q=>!q.key.startsWith('trigonometry-pilot:TRI40-')&&!q.key.startsWith('trigonometry-pilot:TRI41-')&&!q.key.startsWith('trigonometry-pilot:TRI42-')&&!q.key.startsWith('trigonometry-pilot:TRI43-')&&!q.key.startsWith('trigonometry-pilot:TRI44-')&&!q.key.startsWith('trigonometry-pilot:TRI45-')&&!q.key.startsWith('trigonometry-pilot:TRI46-')&&!q.key.startsWith('trigonometry-pilot:TRI47-')&&!q.key.startsWith('trigonometry-pilot:TRI48-')&&!q.key.startsWith('trigonometry-pilot:TRI49-')).length,1322); // Algebra plus Trigonometry through v10.39
  assert.equal(new Set(PRACTICE_CATALOG.map(q=>q.key)).size,PRACTICE_CATALOG.length);
  assert.equal(new Set(original.map(q=>q.familyId)).size,50);
  const topicIds=[...new Set(original.map(q=>q.topicId))];
  assert.equal(topicIds.length,10);
  assert(original.every(q=>q.reviewStatus==='automated-checked'&&q.legacyId.startsWith('alge34-')&&
    q.revision&&q.options.length===4&&q.explanation&&q.objectiveId&&q.familyId&&
    new Set(q.options.map(o=>o.text)).size===4));
  const actualCounts={};
  for(const topicId of topicIds){
    const meta=ALGEBRA_REFERENCE_CONTENT[topicId];
    assert(meta,`Missing existing topic ${topicId}`);
    const bank=original.filter(q=>q.topicId===topicId);
    assert.equal(bank.length,10,`Wrong count for ${topicId}`);
    const validIds=new Set(meta.objectives.map(objective=>objective.id));
    assert(bank.every(q=>validIds.has(q.objectiveId)),`Invalid objective mapping ${topicId}`);
    assert(bank.every(q=>q.topic===meta.title&&q.group===meta.groupLabel));
    assert.equal(filterPracticeQuestions(PRACTICE_CATALOG,{topicId,subskill:'',difficulty:'',search:'',status:'all'})
      .filter(q=>q.bankId==='algebra-expansion-v1034').length,bank.filter(q=>!retiredKeys.has(q.key)).length);
    const one=bank[0];
    assert.equal(filterPracticeQuestions(PRACTICE_CATALOG,{topicId,subskill:one.subskill,difficulty:'',search:'',status:'all'})
      .filter(q=>q.subskill===one.subskill).length>=2,true);
    actualCounts[topicId]=PRACTICE_CATALOG.filter(q=>q.topicId===topicId).length;
  }
  // Published questions keep their IDs and remain available to existing sets.
  assert.equal(PRACTICE_CATALOG.filter(q=>q.bankId==='quadratic-expansion').length,40);
  assert.equal(PRACTICE_CATALOG.filter(q=>q.topicId==='top-quadratics').length,75);
  const q=original[0];
  const store=createPracticeSession(emptyPracticeStore(),original.slice(0,12).map(q=>({key:q.key,revision:q.revision})),
    'v1034-exercise-session','2026-10-11T07:00:00.000Z','independent');
  const response=recordSessionAnswer(store,'v1034-exercise-session',q.key,q.correctOptionId,q.correctOptionId,q.revision,'2026-10-11T07:01:00.000Z');
  assert(response.accepted);
  assert(!recordSessionAnswer(response.store,'v1034-exercise-session',q.key,q.correctOptionId,q.correctOptionId,q.revision,'2026-10-11T07:02:00.000Z').accepted);
  const closed=endPracticeSession(response.store,'v1034-exercise-session','2026-10-11T07:03:00.000Z');
  class MemoryStore {
    data=new Map();get length(){return this.data.size}key(n){return [...this.data.keys()][n]??null}
    getItem(k){return this.data.get(k)??null}setItem(k,v){this.data.set(k,v)}removeItem(k){this.data.delete(k)}
  }
  const memory=new MemoryStore();savePracticeStore(memory,closed);
  const archive=exportLearnerArchive(memory);previewLearnerImport(archive);
  const restored=new MemoryStore();restoreLearnerArchive(restored,archive);
  assert.deepEqual(loadPracticeStore(restored),closed,'Migration/restore changed saved answer');
  assert.equal(loadPracticeStore(restored).sessions[0].revisions[q.key],q.revision);
  const priorRevisions=req(join(temp,'data/practice/algebraPracticePriorRevisions.json'));
  assert(priorRevisions.length>0);
  const revisionKey=question=>`${question.key}:${question.revision}`;
  assert.equal(new Set(priorRevisions.map(revisionKey)).size,priorRevisions.length);
  for (const prior of priorRevisions) {
    const current=PRACTICE_QUESTIONS_BY_KEY.get(prior.key);
    assert(current && current.revision!==prior.revision,prior.key);
    assert.equal(getPracticeQuestionRevision(prior.key,current.revision),current);
    assert.equal(getPracticeQuestionRevision(prior.key,'unknown'),undefined);
    const id=`resume-${prior.revision}`;
    const bookmarks=[prior.key];
    const before=createPracticeSession({...emptyPracticeStore(),bookmarks},[prior],id,'2026-10-11T07:00:00.000Z','guided');
    before.sessions[0].drafts[prior.key]=prior.correctOptionId;
    const storage=new MemoryStore();
    savePracticeStore(storage,before);
    const loaded=loadPracticeStore(storage);
    assert.deepEqual(loaded,before);
    const resumed=getPracticeQuestionRevision(prior.key,loaded.sessions[0].revisions[prior.key]);
    assert.deepEqual(resumed,{...current,...prior,equation:prior.equation});
    const submitted=recordSessionAnswer(loaded,id,resumed.key,loaded.sessions[0].drafts[prior.key],
      resumed.correctOptionId,resumed.revision,'2026-10-11T07:01:00.000Z');
    assert(submitted.accepted,prior.key);
    assert.equal(submitted.store.firstAttempts[prior.key].correct,true);
    assert.deepEqual(submitted.store.bookmarks,bookmarks);
  }
  console.log(`v10.34 Practice source QA PASS: ${PRACTICE_CATALOG.length} combined catalog listings, ${original.length} new Algebra exercises in ${topicIds.length} topics / ${new Set(original.map(q=>q.familyId)).size} families, objective mapping, filters, deduplicated answers, persistence & backup. Counts by topic: ${JSON.stringify(actualCounts)}`);
} finally{rmSync(temp,{recursive:true,force:true});}
