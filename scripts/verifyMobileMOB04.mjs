/** MOB-04 source continuity, native share/back mock and no-content-edit guards. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import { matchesOriginalOrReviewed, reviewedAdditions, shaFile } from './mob06ReviewedUi.mjs';
const read=file=>fs.readFileSync(file,'utf8');
const sha=value=>crypto.createHash('sha256').update(value).digest('hex');
const require=createRequire(import.meta.url);
let ts;try{ts=require('typescript')}catch{ts=require(execFileSync('npm',['root','-g'],{encoding:'utf8'}).trim()+'/typescript')}
const base=JSON.parse(read('scripts/MOB03_SOURCE_BASELINE_SHA256.json'));
const changed=['src/App.tsx','src/components/SettingsModal.tsx','src/components/mobile/OfflineStudySettings.tsx'];
const added=['src/mobile/nativeRuntime.ts','src/mobile/nativeBoundary.ts','src/mobile/mainNative.tsx'];
assert.equal(Object.keys(base).length,402,'MOB-03 source file count must match');
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{const f=path.join(dir,e.name);return e.isDirectory()?walk(f):e.isFile()?[f.replaceAll(path.sep,'/')]:[];})}
const observed=walk('src');
const additions = reviewedAdditions(base).filter(([file]) => !added.includes(file));
assert.deepEqual(observed.sort(), [...Object.keys(base), ...added, ...additions.map(([file]) => file)].sort(),
  'Source files must match the baseline, native modules, and pinned additions');
for(const [file,hash] of Object.entries(base)){
  assert.ok(fs.existsSync(file),`Missing source: ${file}`);
  if(!changed.includes(file))assert.ok(matchesOriginalOrReviewed(file,hash),`Unauthorized MOB-03 content change: ${file}`);
}
for(const file of changed)assert.notEqual(sha(fs.readFileSync(file)),base[file],`Missing MOB-04 implementation in ${file}`);
for (const [file, hash] of additions) assert.equal(shaFile(file), hash, `Unapproved change to added source: ${file}`);
for(const file of [...changed,...added,'vite.config.ts']){
  const source=ts.createSourceFile(file,read(file),ts.ScriptTarget.ES2022,true,file.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
  assert.equal(source.parseDiagnostics.length,0,`Syntax error in ${file}: ${source.parseDiagnostics.map(d=>d.messageText).join('; ')}`);
}
const pkg=JSON.parse(read('package.json'));
const cap=JSON.parse(read('capacitor.config.json'));
assert.equal(cap.server.androidScheme,'https');
assert.equal(cap.android.allowMixedContent,false);
assert.equal(cap.plugins.App.disableBackButtonHandler,true);
assert.match(read('vite.config.ts'),/src\/mobile\/mainNative\.tsx/);
assert.match(read('vite.config.ts'),/name: 'bsece-native-entry',\s*transformIndexHtml: \{\s*order: 'pre'/);
const lockedRoot=JSON.parse(read('package-lock.json')).packages[''];
for(const name of ['core','android','app','filesystem','share','status-bar']) {
  const dependency=`@capacitor/${name}`;
  assert.match(pkg.dependencies[dependency],/^8\.\d+\.\d+$/);
  assert.equal(pkg.dependencies[dependency],lockedRoot.dependencies[dependency]);
}
assert.equal(pkg.devDependencies['@capacitor/cli'],lockedRoot.devDependencies['@capacitor/cli']);
assert.match(read('src/components/SettingsModal.tsx'),/previewLearnerImport\(JSON\.parse\(await file\.text\(\)\)\)/);
assert.match(read('src/components/SettingsModal.tsx'),/if\(!importCandidate \|\| !confirmRestore\)return/);
assert.match(read('src/App.tsx'),/\['study-active', 'strict-active', 'finalizing'\]/);
assert.match(read('src/mobile/nativeRuntime.ts'),/Directory\.Cache/);
assert.match(read('src/mobile/nativeRuntime.ts'),/App\.minimizeApp\(\)/);
assert.match(read('src/mobile/nativeRuntime.ts'),/appRestoredResult/);
assert.match(read('src/services/apiEndpoint.ts'),/origin\.protocol !== 'https:'/);
assert.ok(pkg.scripts['mobile:android:setup']);

// Execute source using only mock platform APIs: no npm/Android SDK prerequisites.
const transpile=(file,req,extras={})=>{
  const output=ts.transpileModule(read(file),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
  const mod={exports:{}};
  vm.runInNewContext(`(function(require,module,exports){${output}\n})`,{...extras}, {filename:file})(req,mod,mod.exports);
  return mod.exports;
};
let native=true;let downloaded=false;
const temporaryRevoke=[];
const boundary=transpile('src/mobile/nativeBoundary.ts',name=>{
  assert.equal(name,'../services/apiEndpoint');return {isNativeReviewer:()=>native};
},{URL:{createObjectURL:()=> 'blob:mock',revokeObjectURL:x=>temporaryRevoke.push(x)},Blob,document:{createElement:()=>({click(){downloaded=true},remove(){},set href(v){},set download(v){}}),body:{appendChild(){}}},window:{setTimeout:(f)=>{f();}}});
assert.equal(boundary.handleNativeBack(),'blocked');
let count=0;const unregister=boundary.registerNativeBackHandler(()=>{count++;return 'handled';});
assert.equal(boundary.handleNativeBack(),'handled');assert.equal(count,1);
unregister();assert.equal(boundary.handleNativeBack(),'blocked');
await assert.rejects(()=>boundary.exportReviewerJson('BSECE-Backup.json','{}'),/not ready/);
await assert.rejects(()=>boundary.exportReviewerJson('../bad.json','{}'),/Invalid backup file name/);
let shared='';const unregisterShare=boundary.registerNativeBackupShare(async(f,t)=>{shared=`${f}:${t}`;});
assert.equal(await boundary.exportReviewerJson('BSECE-Backup.json','{"ok":true}'),'shared');
assert.equal(shared,'BSECE-Backup.json:{"ok":true}');unregisterShare();
native=false;
assert.equal(await boundary.exportReviewerJson('BSECE-Backup.json','{}'),'downloaded');
assert.equal(downloaded,true);assert.deepEqual(temporaryRevoke,['blob:mock']);

const handlers={};const actions=[];let savedExport;
const app={addListener:async(type,cb)=>{handlers[type]=cb;return {remove:async()=>{}};},minimizeApp:async()=>{actions.push('minimize');}};
const fsMock={writeFile:async(o)=>{actions.push('write');assert.equal(o.directory,'CACHE');},getUri:async(o)=>{actions.push('getUri');return {uri:'file:///cached.json'};},deleteFile:async()=>{actions.push('delete')}};
let shareFail=false;
const share={share:async(o)=>{actions.push('share');assert.deepEqual([...o.files],['file:///cached.json']);if(shareFail)throw new Error('chooser cancelled');}};
const runtime=transpile('src/mobile/nativeRuntime.ts',name=>({
  '@capacitor/app':{App:app},
  '@capacitor/filesystem':{Directory:{Cache:'CACHE'},Encoding:{UTF8:'utf8'},Filesystem:fsMock},
  '@capacitor/share':{Share:share},
  '@capacitor/status-bar':{StatusBar:{show:async()=>{},setStyle:async()=>{}},Style:{Light:'LIGHT'}},
  './nativeBoundary':{registerNativeBackupShare:cb=>{savedExport=cb;},handleNativeBack:()=>count===2?'minimize':'blocked'}
})[name],{window:{dispatchEvent:e=>actions.push(`event:${e.type}`)},Event:class{constructor(type){this.type=type}},console});
await runtime.startReviewerNativeRuntime();
assert.ok(handlers.backButton && handlers.appStateChange && handlers.appRestoredResult);
await savedExport('BSECE-Backup.json','{}');
assert.deepEqual(actions.slice(0,4),['write','getUri','share','delete']);
actions.length=0;shareFail=true;
await assert.rejects(()=>savedExport('BSECE-Backup.json','{}'),/chooser cancelled/);
assert.deepEqual(actions,['write','getUri','share','delete']);
actions.length=0;
handlers.backButton();assert.equal(actions.length,0,'Blocked OS back must not exit');
count=2;handlers.backButton();await Promise.resolve();assert.deepEqual(actions,['minimize']);
handlers.appStateChange({isActive:true});handlers.appRestoredResult({});
assert.ok(actions.includes('event:bsece:native-resumed'));
console.log('PASS MOB-04: 402 predecessor files verified with exact reviewed GUI exceptions; 3 native modules parsed');
console.log('PASS MOB-04: native share (success/cancel cleanup), system Back gating, lifecycle and web download mocks');
