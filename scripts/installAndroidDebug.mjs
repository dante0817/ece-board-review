/** MOB-05 optional USB device installation. Never uninstalls or clears learner data. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
const apk='android/app/build/outputs/apk/debug/app-debug.apk';
const receipt='MOB05_ANDROID_BUILD_RECEIPT.json';
const sdk=[process.env.ANDROID_HOME,process.env.ANDROID_SDK_ROOT,
  process.platform==='win32' && process.env.LOCALAPPDATA?path.join(process.env.LOCALAPPDATA,'Android','Sdk'):path.join(os.homedir(),'Android','Sdk')].find(x=>x&&fs.existsSync(x));
const adb=(sdk&&fs.existsSync(path.join(sdk,'platform-tools',process.platform==='win32'?'adb.exe':'adb')))
  ?path.join(sdk,'platform-tools',process.platform==='win32'?'adb.exe':'adb'):'adb';
function call(args){const p=spawnSync(adb,args,{encoding:'utf8'});
  if(p.error||p.status!==0)throw Error(`adb ${args[0]} failed: ${p.error?.message||p.stderr||p.stdout}`);
  return p.stdout.trim();}
try{
  if(!fs.existsSync(apk)||!fs.existsSync(receipt))throw Error('Build and verify the APK with npm run mobile:android:debug first.');
  const info=JSON.parse(fs.readFileSync(receipt,'utf8'));
  const digest=crypto.createHash('sha256').update(fs.readFileSync(apk)).digest('hex');
  if(!info.contentHashesVerified||info.signature!=='verified using Android SDK apksigner'||digest!==info.apkSHA256)
    throw Error('Build receipt missing or APK changed; rebuild and reverify before installing.');
  const lines=call(['devices']).split(/\r?\n/).slice(1).map(s=>s.trim()).filter(Boolean);
  const available=lines.filter(s=>/\tdevice$/.test(s));
  const serial=process.argv[2]||null;
  if(serial && !available.some(s=>s.split('\t')[0]===serial))throw Error('Requested serial is not connected/authorized.');
  if(!serial && available.length!==1)throw Error(`Connect exactly one authorized Android device; found ${available.length}. Optionally provide an adb serial.`);
  const device=serial||available[0].split('\t')[0];
  console.log(`Target: ${device}. Installing without uninstalling/clearing existing user data.`);
  console.log(call(['-s',device,'install','-r',apk]));
  console.log('Installed on device; installation alone is not evidence of offline or backup correctness.');
  console.log('Device model: '+call(['-s',device,'shell','getprop','ro.product.model']));
  console.log('Android version: '+call(['-s',device,'shell','getprop','ro.build.version.release']));
}catch(error){console.error('MOB-05 device install refused/failed:',error.message);process.exitCode=1;}
