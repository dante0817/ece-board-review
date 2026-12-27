/** MOB-05 source reproducibility and negative verification, no Android build claims. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import { matchesOriginalOrReviewed, reviewedAdditions, shaFile } from './mob06ReviewedUi.mjs';
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
const base=JSON.parse(fs.readFileSync('scripts/MOB04_SOURCE_BASELINE_SHA256.json','utf8'));
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
  const file=path.join(dir,entry.name);
  return entry.isDirectory()?walk(file):entry.isFile()?[file.replaceAll('\\','/')]:[];
});}
assert.equal(Object.keys(base).length,405);
const additions = reviewedAdditions(base);
assert.deepEqual(walk('src').sort(), [...Object.keys(base), ...additions.map(([file]) => file)].sort(),
  'Source files must match the baseline and pinned additions');
for (const [file, hash] of additions) assert.equal(shaFile(file), hash, `Unapproved change to added source: ${file}`);
for(const [file,hash] of Object.entries(base))assert.ok(matchesOriginalOrReviewed(file,hash),`MOB-04 content unexpectedly modified: ${file}`);
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
const config=JSON.parse(fs.readFileSync('capacitor.config.json','utf8'));
assert.equal(config.appId,'ph.topnotch.eceboardreviewer');
assert.equal(config.android.allowMixedContent,false);
assert.equal(config.plugins.App.disableBackButtonHandler,true);
assert.match(pkg.scripts['mobile:android:debug'],/buildAndroidDebug/);
assert.match(pkg.scripts['mobile:android:doctor:strict'],/--strict/);
const apktest=spawnSync(process.platform==='win32'?'python':'python3',['scripts/testMobileApkVerifier.py'],{encoding:'utf8'});
assert.equal(apktest.status,0,apktest.stdout+'\n'+apktest.stderr);
process.stdout.write(apktest.stdout);
const gradleLaunch=spawnSync(process.execPath,['scripts/testAndroidGradleCommand.mjs'],{encoding:'utf8'});
assert.equal(gradleLaunch.status,0,gradleLaunch.stdout+'\n'+gradleLaunch.stderr);
process.stdout.write(gradleLaunch.stdout);
const manifest=JSON.parse(fs.readFileSync('MOB05_ANDROID_DEVICE_ACCEPTANCE_TEMPLATE.json','utf8'));
assert.equal(manifest.schema,1);
assert.ok(Object.keys(manifest.scenarios).length>=12);
assert.ok(Object.values(manifest.scenarios).every(c=>c.status==='PENDING'));
const blocked=spawnSync(process.execPath,['scripts/checkMobileRelease.mjs'],{encoding:'utf8'});
assert.notEqual(blocked.status,0,'Release gate must fail when no evidence is supplied');
console.log(`PASS MOB-05: 405 pinned predecessor files plus ${additions.length} pinned additions, conservative release gate, pending device checklist`);
