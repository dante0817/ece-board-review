/** MOB-06: exact hash-locked GUI-only changes, no question/lesson/assessment edits. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { reviewedSource, reviewedMath, reviewFixes, reviewedAdditions, shaFile } from './mob06ReviewedUi.mjs';

const original = JSON.parse(fs.readFileSync('scripts/MOB04_SOURCE_BASELINE_SHA256.json','utf8'));
const uiFiles = new Set([
  'src/App.tsx','src/components/Header.tsx','src/components/mobile/MobileTabBar.tsx',
  'src/components/mobile/MobileSubjectsScreen.tsx','src/components/TodayScreen.tsx',
  'src/components/PracticeScreen.tsx','src/components/TestsScreen.tsx',
  'src/components/Sidebar.tsx','src/components/TreeMenuHeader.tsx',
  'src/components/learn-reader/LearnReaderLayout.tsx','src/index.css',
]);
const visited = new Set(Object.keys(reviewedSource));
assert.equal(original && Object.keys(original).length,405,'MOB-04 baseline must remain pinned');
assert.deepEqual([...visited].sort(), [...uiFiles].sort(),'Only approved UI files can differ from MOB-04');
const walk = (dir) => fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry => {
  const next = path.join(dir,entry.name);
  return entry.isDirectory() ? walk(next) : entry.isFile() ? [next.replaceAll('\\','/')] : [];
});
const additions = reviewedAdditions(original);
assert.deepEqual(walk('src').sort(), [...Object.keys(original), ...additions.map(([file]) => file)].sort(),
  'Source files must match the baseline and pinned additions');
for (const [file, hash] of additions) assert.equal(shaFile(file), hash, `Unapproved change to added source: ${file}`);
for (const [file,hash] of Object.entries(original)) {
  const currentHash = shaFile(file);
  if (uiFiles.has(file)) {
    assert.notEqual(currentHash,hash,`Missing reviewed GUI change: ${file}`);
    assert.equal(currentHash,reviewFixes[file] ?? reviewedMath[file] ?? reviewedSource[file],`Unapproved change to GUI: ${file}`);
  } else {
    assert.equal(currentHash,reviewFixes[file] ?? reviewedMath[file] ?? hash,`Protected/non-UI file changed: ${file}`);
  }
}
const read = file => fs.readFileSync(file,'utf8');
const require=createRequire(import.meta.url);
let ts;
try{ts=require('typescript');}catch{ts=require(execFileSync('npm',['root','-g'],{encoding:'utf8'}).trim()+'/typescript');}
for(const file of uiFiles){
  if(!file.endsWith('.tsx')) continue;
  const ast=ts.createSourceFile(file,read(file),ts.ScriptTarget.ES2022,true,ts.ScriptKind.TSX);
  assert.equal(ast.parseDiagnostics.length,0,`Syntax error in ${file}: ${ast.parseDiagnostics.map(d=>d.messageText).join('; ')}`);
}
const css=read('src/index.css');
// Prefer actual PostCSS parsing when installed; fallback is basic balanced-brace validation.
let postcss;
try{postcss=require('postcss');}catch{}
if(postcss)postcss.parse(css,{from:'src/index.css'});
else {
  const withoutComments=css.replace(/\/\*[\s\S]*?\*\//g,'');
  assert.equal((withoutComments.match(/\{/g)||[]).length,(withoutComments.match(/\}/g)||[]).length,'Unbalanced CSS rule blocks');
}
assert.match(read('src/components/Header.tsx'),/mobile-header-search-panel/);
assert.match(read('src/components/Sidebar.tsx'),/sidebarRef\.current\.inert/);
assert.match(read('src/components/Sidebar.tsx'),/event.key !== 'Tab'/);
assert.match(read('src/components/Header.tsx'),/setMobileSearchOpen\(false\)/);
assert.match(read('src/components/mobile/MobileSubjectsScreen.tsx'),/mobile-subject-search-input/);
assert.match(read('src/components/mobile/MobileSubjectsScreen.tsx'),/setCurrentScreen\(screen\)/);
assert.match(read('src/components/mobile/MobileTabBar.tsx'),/subjectScreens\.has\(currentScreen\)/);
assert.match(read('src/components/mobile/MobileTabBar.tsx'),/setCurrentScreen\(screen\)/);
assert.match(read('src/App.tsx'),/compactSubjects \? <MobileSubjectsScreen onSearchLessons=\{onSearchLessons\} \/> : <SubjectsScreen \/>/);
assert.match(read('src/App.tsx'),/const showMobileTabs = !strictLocked && !isFocusMode && !isLearnReaderActive/);
assert.match(read('src/App.tsx'),/\['study-active', 'strict-active', 'finalizing'\]/);
assert.match(read('src/components/practice/PracticeLibrary.tsx'),/recordSessionAnswer\(/);
assert.match(read('src/components/practice/PracticeLibrary.tsx'),/isNarrowPracticeScreen\(\)/);
assert.match(read('src/components/learn-reader/LearnReaderLayout.tsx'),/commitReaderChange\(change\)/);
assert.match(read('src/components/TestsScreen.tsx'),/assessmentSession\.status!=='strict-active'/);
assert.match(css,/\.mobile-tab--active/);
assert.match(css,/safe-area-inset-bottom/);
assert.match(css,/prefers-reduced-motion/);
assert.match(css,/main \.katex-display/);
console.log(`PASS MOB-06 GUI: ${uiFiles.size} UI files and ${additions.length} pinned source additions; TSX/CSS and navigation/integrity checks`);
console.log('Note: no physical Android screen, browser rendering, or compiled APK has been tested by this source check.');
