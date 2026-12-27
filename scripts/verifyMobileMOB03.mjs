/** MOB-03 regression: pin every predecessor source file, except reviewed mobile integration points. */
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync,spawnSync} from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import { matchesOriginalOrReviewed, reviewedAdditions, shaFile } from './mob06ReviewedUi.mjs';
const read=p=>fs.readFileSync(p,'utf8');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const baseline=JSON.parse(read('scripts/MOB02_SOURCE_BASELINE_SHA256.json'));
const expectedCount=399;
assert.equal(Object.keys(baseline).length,expectedCount,'MOB-02 baseline must be pinned');
const changed=new Set(['src/App.tsx','src/context/ReviewContext.tsx','src/components/SettingsModal.tsx',
  'src/mobilePwa.ts','src/components/mobile/ConnectionStatus.tsx',
  'src/domain/learn/readerProgress.ts','src/domain/learn/manualLearnTracking.ts','src/domain/practice/practiceStorage.ts']);
for(const [file,hash] of Object.entries(baseline)) {
  assert.ok(fs.existsSync(file),`Lost predecessor source: ${file}`);
  if(!changed.has(file))assert.ok(matchesOriginalOrReviewed(file,hash),`Unexpected source change: ${file}`);
}
for(const file of changed)assert.notEqual(sha(fs.readFileSync(file)),baseline[file],`MOB-03 expected change missing: ${file}`);
const offlineAdded = ['src/components/mobile/StorageHealthBanner.tsx','src/components/mobile/OfflineStudySettings.tsx','src/utils/mobileStorageHealth.ts'];
for(const file of offlineAdded){
  assert.ok(fs.existsSync(file),`New MOB-03 source missing: ${file}`);
}
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
  const name=path.join(dir,entry.name);
  return entry.isDirectory()?walk(name):entry.isFile()?[name.replaceAll(path.sep,'/')]:[];
});}
const observed=walk('src');
const mobileAdded = [...offlineAdded, 'src/mobile/mainNative.tsx', 'src/mobile/nativeBoundary.ts', 'src/mobile/nativeRuntime.ts'];
const additions = reviewedAdditions(baseline).filter(([file]) => !mobileAdded.includes(file));
assert.deepEqual(observed.sort(), [...Object.keys(baseline), ...mobileAdded, ...additions.map(([file]) => file)].sort(),
  'Source files must match the baseline, mobile modules, and pinned additions');
for (const [file, hash] of additions) assert.equal(shaFile(file), hash, `Unapproved change to added source: ${file}`);
const require=createRequire(import.meta.url);
let ts; try{ts=require('typescript')}catch{ts=require(execFileSync('npm',['root','-g'],{encoding:'utf8'}).trim()+'/typescript')}
for(const file of [...changed,'src/components/mobile/StorageHealthBanner.tsx','src/components/mobile/OfflineStudySettings.tsx','src/utils/mobileStorageHealth.ts']){
  const source=ts.createSourceFile(file,read(file),ts.ScriptTarget.ES2022,true,file.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
  assert.equal(source.parseDiagnostics.length,0,`Syntax error in ${file}: ${source.parseDiagnostics.map(diag=>diag.messageText)}`);
}
// Existing MOB-02 touch UI, math and assessment safeguards are still present.
assert.match(read('src/components/practice/PracticeLibrary.tsx'),/isNarrowPracticeScreen\(\)/);
assert.match(read('src/components/practice/PracticeLibrary.tsx'),/recordSessionAnswer\(/);
assert.match(read('src/components/learn-reader/LearnReaderLayout.tsx'),/mobile-reader-pager/);
assert.match(read('src/features/probability-statistics/PSPracticePanel.tsx'),/not certified for scored board examinations/);
assert.match(read('src/App.tsx'),/const showMobileTabs = !strictLocked && !isFocusMode && !isLearnReaderActive/);
assert.match(read('src/utils/learnerBackup.ts'),/previewLearnerImport\(archive\)/);
assert.match(read('src/context/ReviewContext.tsx'),/saveLearnerStorage\(STORAGE_KEYS\.SUBJECTS/);
assert.match(read('src/domain/learn/readerProgress.ts'),/saveLearnerStorage\(LEARN_READER_STORAGE_KEY/);
assert.match(read('src/domain/learn/manualLearnTracking.ts'),/saveLearnerStorage\(MANUAL_LEARN_STORAGE_KEY/);
assert.match(read('src/domain/practice/practiceStorage.ts'),/window\.dispatchEvent\(new Event\(STORAGE_WRITE_FAILED\)\)/);
assert.match(read('src/components/SettingsModal.tsx'),/loadPreRestoreRecovery/);
assert.match(read('src/mobilePwa.ts'),/BSECE_OFFLINE_STATUS/);

// Test generator and worker on disposable synthetic build files; no network/Android runtime required.
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bsece-mob03-'));
try{
  fs.mkdirSync(path.join(dir,'assets'));
  for(const [p,value] of Object.entries({'index.html':'<html><main>Study</main></html>',
    'manifest.webmanifest':'{"display":"standalone"}','assets/index.js':'import "./study.css";',
    'assets/study.css':'body { color: black; }', 'server.cjs':'server secret', 'assets/index.js.map':'debug', 'PROMPTS.md':'developer notes'})){
    fs.writeFileSync(path.join(dir,p),value);
  }
  for(const script of ['scripts/generateStudyAssetManifest.mjs','scripts/generateMobileServiceWorker.mjs']){
    const result=spawnSync(process.execPath,[script,dir],{encoding:'utf8'});
    assert.equal(result.status,0,`${script}: ${result.stderr}`);
  }
  const inv=JSON.parse(read(path.join(dir,'study-assets.json')));
  assert.equal(inv.count,4);
  assert.equal(inv.assets.reduce((s,a)=>s+a.bytes,0),inv.totalBytes);
  assert.ok(inv.assets.every(a=>sha(fs.readFileSync(path.join(dir,a.path)))===a.sha256));
  const worker=read(path.join(dir,'sw.js'));
  assert.ok(!worker.includes('server secret'));
  const handlers={};
  const storage=new Map();
  let failInstall=false;
  const scope='https://example.org/reviewer/';
  const caches={
    open:async name=>{
      if(!storage.has(name))storage.set(name,new Map());
      const files=storage.get(name);
      return {
        addAll:async entries=>{
          if(failInstall){files.set(new URL(entries[0],scope).href,new Response('partial'));throw new Error('Simulated asset network failure')}
          for(const entry of entries)files.set(new URL(entry,scope).href,new Response('cached '+entry));
        },
        match:async req=>files.get(req instanceof URL?req.href:typeof req==='string'?new URL(req,scope).href:req.url)
      };
    },
    delete:async name=>storage.delete(name),keys:async()=>[...storage.keys()]
  };
  const ctx={
    caches,URL,Response,Set,Promise,
    fetch:async()=>{throw new Error('No network')},
    self:{registration:{scope},location:{origin:'https://example.org'},clients:{claim:async()=>{}},addEventListener:(type,listener)=>{handlers[type]=listener}}
  };
  vm.runInNewContext(worker,ctx);
  let event={waitUntil(p){this.complete=p;}};
  failInstall=true;handlers.install(event);
  await assert.rejects(event.complete,/Simulated asset network failure/);
  assert.equal(storage.size,0,'Failed install cannot leave a partial bundle');
  failInstall=false;event={waitUntil(p){this.complete=p;}};handlers.install(event);await event.complete;
  const installed=[...storage.keys()][0];assert.match(installed,/^bsece-study-v2-/);
  event={waitUntil(p){this.complete=p;}};handlers.activate(event);await event.complete;
  let posted;
  event={data:{type:'BSECE_OFFLINE_STATUS'},ports:[{postMessage(value){posted=value}}],waitUntil(p){this.complete=p;}};
  handlers.message(event);await event.complete;assert.equal(posted.ready,true);assert.equal(posted.expected,5);
  let response;
  event={request:{method:'GET',url:scope+'algebra',mode:'navigate'},respondWith(p){this.response=p;}};
  handlers.fetch(event);assert.equal(await (await event.response).text(),'cached ./index.html');
  event={request:{method:'GET',url:scope+'assets/index.js',mode:'cors'},respondWith(p){this.response=p;}};
  handlers.fetch(event);assert.equal(await (await event.response).text(),'cached ./assets/index.js');
  event={request:{method:'GET',url:scope+'api/flashcards',mode:'cors'},respondWith(){throw Error('API wrongly intercepted')}};
  handlers.fetch(event);
  event={request:{method:'GET',url:'https://api.example.org/api/flashcards',mode:'cors'},respondWith(){throw Error('Remote API wrongly intercepted')}};
  handlers.fetch(event);
  event={request:{method:'GET',url:scope+'private-response',mode:'cors'},respondWith(){throw Error('Dynamic request wrongly intercepted')}};
  handlers.fetch(event);
  storage.get(installed).delete(scope+'index.html');
  event={data:{type:'BSECE_OFFLINE_STATUS'},ports:[{postMessage(value){posted=value}}],waitUntil(p){this.complete=p;}};
  handlers.message(event);await event.complete;assert.equal(posted.ready,false);assert.equal(posted.missing,1);

  // Core progress write failure surfaces a warning event and preserves previous data.
  const compiled=ts.transpileModule(read('src/utils/mobileStorageHealth.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const store=new Map();const events=[];let failWrites=false;
  const mockStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>{if(failWrites)throw new Error('QuotaExceededError');store.set(k,v)},removeItem:k=>store.delete(k)};
  const module={exports:{}};
  vm.runInNewContext(compiled,{module,exports:module.exports,localStorage:mockStorage,window:{localStorage:mockStorage,dispatchEvent:event=>events.push(event.type)},Event:class{constructor(type){this.type=type}}});
  const helper=module.exports;
  assert.equal(helper.canSaveLearnerStorage(),true);
  assert.equal(helper.saveLearnerStorage('progress','old'),true);
  failWrites=true;assert.equal(helper.saveLearnerStorage('progress','new'),false);
  assert.equal(store.get('progress'),'old');assert.equal(events.at(-1),'bsece:learner-storage-failed');
  assert.equal(helper.canSaveLearnerStorage(),false);
}finally{fs.rmSync(dir,{recursive:true,force:true});}
console.log(`PASS MOB-03: ${expectedCount-changed.size} predecessor source files verified (original or exact reviewed UI hashes), TS parse, offline cache install/failure/API isolation/status, core/reader/manual/practice save warning`);
