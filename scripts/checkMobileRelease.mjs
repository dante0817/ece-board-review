/** Conservative Android release-candidate gate, requires actual signed release and device evidence. */
import fs from 'node:fs';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
const [reportFile, signedReleaseFile] = process.argv.slice(2);
try{
  if(!reportFile || !signedReleaseFile)throw Error('Usage: node scripts/checkMobileRelease.mjs <completed-device-test.json> <signed-release.apk>');
  const receiptFile='MOB05_ANDROID_BUILD_RECEIPT.json';
  const receipt=JSON.parse(fs.readFileSync(receiptFile,'utf8'));
  if(receipt.signature!=='verified using Android SDK apksigner' || !receipt.contentHashesVerified)
    throw Error('APK source-content and signature receipt is not verified.');
  const test=spawnSync(process.execPath,['scripts/verifyAndroidAcceptance.mjs',reportFile,receiptFile],{stdio:'inherit'});
  if(test.error || test.status!==0)throw Error('Physical device acceptance evidence is incomplete or invalid.');
  const releasePath=signedReleaseFile;
  if(!fs.existsSync(releasePath))throw Error('No signed release APK exists. Use Android Studio Generate Signed APK.');
  const releaseVerify=spawnSync(process.platform==='win32'?'python':'python3',
      ['scripts/verifyAndroidApk.py','--apk',releasePath,'--dist','dist','--require-signature','--different-certificate-from',receiptFile],{stdio:'inherit'});
  if(releaseVerify.error || releaseVerify.status!==0)throw Error('Release APK assets or signature validation failed.');
  console.log('PASS MOB-05 candidate gate: device-tested debug APK and signed release artifact inspected.');
  console.log('The signed APK still needs dedicated installation/update, permission and store-policy review before publication.');
}catch(err){console.error('BLOCKED MOB-05 release gate:',err.message);process.exitCode=1;}
