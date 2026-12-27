/** MOB-05R1 read-only source comparison and regression stage diagnostics.
 * Does not repair files, relax baseline rules, delete data, or issue an APK receipt.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {isReviewedChange,reviewedMath,reviewedAdditions} from './mob06ReviewedUi.mjs';

const root=path.resolve(new URL('..',import.meta.url).pathname);
// Use the current working directory: all official MOB-05 checks also run from it.
const project=process.cwd();
const baselinePath=path.join(project,'scripts/MOB04_SOURCE_BASELINE_SHA256.json');
const srcDir=path.join(project,'src');
const expectedRoot=path.join(project,'package.json');
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const normalize=file=>file.replaceAll('\\','/');
function walk(dir){
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
    const file=path.join(dir,entry.name);
    return entry.isDirectory()?walk(file):entry.isFile()?[normalize(path.relative(project,file))]:[];
  }).sort();
}
function diagnosticList(label,items){
  console.log(`${label}: ${items.length}`);
  for(const item of items.slice(0,30))console.log(`  ${item}`);
  if(items.length>30)console.log(`  ... and ${items.length-30} more`);
}
console.log('=== MOB-05R1 REGRESSION DIAGNOSTIC (READ ONLY) ===');
console.log(`Node: ${process.version} | OS: ${process.platform}`);
console.log(`Project: ${project}`);
if(!fs.existsSync(expectedRoot) || !fs.existsSync(baselinePath) || !fs.existsSync(srcDir)){
  console.error('Missing package.json, src or scripts/MOB04_SOURCE_BASELINE_SHA256.json. Open PowerShell inside the extracted ece-board-review-v10.69.0 folder.');
  process.exit(2);
}
const baseline=JSON.parse(fs.readFileSync(baselinePath,'utf8'));
const expectedFiles=Object.keys(baseline).sort();
const actualFiles=walk(srcDir);
const expectedSet=new Set(expectedFiles);
const actualSet=new Set(actualFiles);
const additions = new Map(reviewedAdditions(baseline));
const added = actualFiles.filter(file => !expectedSet.has(file) && !additions.has(file));
const approvedAdditions = actualFiles.filter(file => additions.has(file) && sha(path.join(project,file)) === additions.get(file));
const alteredAdditions = actualFiles.filter(file => additions.has(file) && sha(path.join(project,file)) !== additions.get(file));
const missingAdopted = [...additions.keys()].filter(file => !actualSet.has(file));
const missing=expectedFiles.filter(file=>!actualSet.has(file));
const reviewed=expectedFiles.filter(file=>actualSet.has(file)&&sha(path.join(project,file))!==baseline[file]&&(isReviewedChange(file)||sha(path.join(project,file))===reviewedMath[file]));
const changed=expectedFiles.filter(file=>actualSet.has(file)&&sha(path.join(project,file))!==baseline[file]&&!isReviewedChange(file)&&sha(path.join(project,file))!==reviewedMath[file]);
console.log(`Pinned MOB-04 source files: ${expectedFiles.length}; observed: ${actualFiles.length}`);
diagnosticList('Approved added files',approvedAdditions);
diagnosticList('Unexpected files', [...added,...alteredAdditions]);
diagnosticList('Missing pinned additions',missingAdopted);
diagnosticList('Missing files',missing);
diagnosticList('Changed file hashes',changed);
diagnosticList('Approved MOB-06/MOB-07 modifications',reviewed);
if(added.length||alteredAdditions.length||missingAdopted.length||missing.length||changed.length){
  console.log('SOURCE DRIFT DETECTED. Common cause: extracting over an existing project, or local edits.');
  console.log('Do not delete changed files or change hash baselines to force PASS.');
  console.log('Preserve the current project, then extract the complete MOB-05 ZIP into a NEW empty folder for a clean comparison.');
}else console.log(reviewed.length?'SOURCE BASELINE + REVIEWED GUI/MATH DELTAS: MATCH. Checking regression stages.':'SOURCE BASELINE: MATCH. Checking regression stages.');
const stages=[
  ['MOB-01 foundation','node',['scripts/verifyMobileFoundation.mjs']],
  ['MOB-03 offline and source','node',['scripts/verifyMobileMOB03.mjs']],
  ['MOB-04 native integration','node',['scripts/verifyMobileMOB04.mjs']],
  ['Probability & Statistics JS integrity','node',['scripts/validateProbabilityStatisticsV10690.mjs']],
  ['Probability & Statistics Python verification','python',['scripts/verifyProbabilityStatisticsV10690.py']],
  ['MOB-05 APK gate and baseline','node',['scripts/verifyMobileMOB05.mjs']],
  ['MOB-06 mobile GUI approval','node',['scripts/verifyMobileMOB06.mjs']],
  ['MOB-07 GM11 Mathematics restoration','node',['scripts/verifyMobileMOB07.mjs']]
];
for(const [label,command,args] of stages){
  console.log(`\n=== ${label} ===`);
  const exe=command==='node'?process.execPath:command;
  const result=spawnSync(exe,args,{cwd:project,encoding:'utf8',stdio:'pipe',maxBuffer:32*1024*1024});
  if(result.stdout)process.stdout.write(result.stdout);
  if(result.stderr)process.stderr.write(result.stderr);
  if(result.error){
    console.error(`FAILED: ${label}: ${result.error.message}`);
    process.exit(1);
  }
  if(result.status!==0){
    console.error(`FAILED: ${label} (exit ${result.status??'unknown'}). The error above is the relevant failure, not the final PowerShell throw.`);
    process.exit(1);
  }
  console.log(`PASS: ${label}`);
}
if(added.length||alteredAdditions.length||missingAdopted.length||missing.length||changed.length){
  console.error('SOURCE DRIFT: stage checks unexpectedly passed but source baseline still differs. Do not continue to APK build.');
  process.exit(1);
}
console.log('\nPASS: all MOB-05 source/regression checks. Next run the normal Android build script.');
