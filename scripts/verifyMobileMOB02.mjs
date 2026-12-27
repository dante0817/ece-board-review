/** MOB-02 UI-only guard. Protects the complete remaining MOB-01 src tree (not only PS). */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';

const excluded=new Set(["src/components/BoardSubjectScreen.tsx", "src/components/MathFormula.tsx", "src/components/PracticeScreen.tsx", "src/components/learn-reader/LearnReaderLayout.tsx", "src/components/learn-reader/LearnSectionRenderer.tsx", "src/components/practice/PracticeLibrary.tsx", "src/features/analytic-geometry/AnalyticPracticePanel.tsx", "src/features/plane-geometry/PlanePracticePanel.tsx", "src/features/probability-statistics/PSPracticePanel.tsx", "src/features/solid-mensuration/SolidPracticePanel.tsx", "src/index.css"]);
const expectedCount=388;
const expectedSha='62c1305c22de27f6783954e8fe3fbc32101d8cb501322cd39416fe9283e6a825';
const sha=b=>createHash('sha256').update(b).digest('hex');
const list=(dir)=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>{
  const f=path.join(dir,d.name);
  return d.isDirectory()?list(f):d.isFile()?[f]:[];
});
const all=list('src').map(f=>f.replaceAll(path.sep,'/')).filter(f=>!excluded.has(f)).sort();
assert.equal(all.length,expectedCount,'A previously protected source file was added or removed');
assert.equal(sha(all.map(f=>f+'\0'+sha(fs.readFileSync(f))+'\n').join('')),expectedSha,
  'Unexpected modification in the existing reviewer source outside the MOB-02 UI allowlist');
const read=f=>fs.readFileSync(f,'utf8');
const reader=read('src/components/learn-reader/LearnReaderLayout.tsx');
const practice=read('src/components/practice/PracticeLibrary.tsx');
const ps=read('src/features/probability-statistics/PSPracticePanel.tsx');
const math=read('src/components/MathFormula.tsx');
assert.match(reader,/sectionHeadingRef/);
assert.match(reader,/mobile-reader-pager/);
assert.match(reader,/commitReaderChange\(change\)/);
assert.match(practice,/isNarrowPracticeScreen\(\)/);
assert.match(practice,/sessionQuestions\.map\(\(question,i\)/);
assert.match(practice,/recordSessionAnswer\(/);
assert.match(practice,/isPracticeExpired\(/);
assert.match(practice,/hasChanged/);
assert.match(practice,/currentSession\.mode===['"]guided['"]/);
assert.match(math,/mobile-math-display/);
assert.match(math,/scroll sideways if it does not fit/);
assert.match(ps,/PS_QUESTION_REVIEW\[q\.id\]/);
assert.match(ps,/not certified for scored board examinations/);
assert.match(read('src/index.css'),/MOB-02/);
const require=createRequire(import.meta.url);
let ts;try {ts=require('typescript')}catch {ts=require(execFileSync('npm',['root','-g'],{encoding:'utf8'}).trim()+'/typescript')}
for(const file of [...excluded].filter(f=>f.endsWith('.tsx'))){
  const parsed=ts.createSourceFile(file,read(file),ts.ScriptTarget.ES2022,true,ts.ScriptKind.TSX);
  assert.equal(parsed.parseDiagnostics.length,0,`TSX parse failed for ${file}: ${parsed.parseDiagnostics.map(d=>d.messageText)}`);
}
console.log(`PASS MOB-02: ${expectedCount} untouched source files verified against MOB-01, 10 TSX modules parse, phone UI and assessment guards retained`);
