/** Require explicit evidence for every real-device workflow. No automatic PASS. */
import fs from 'node:fs';
import crypto from 'node:crypto';
const [reportFile, receiptFile='MOB05_ANDROID_BUILD_RECEIPT.json']=process.argv.slice(2);
if(!reportFile){console.error('Usage: node scripts/verifyAndroidAcceptance.mjs <completed-test-report.json> [apk-receipt.json]');process.exit(2);}
try{
  const report=JSON.parse(fs.readFileSync(reportFile,'utf8'));
  const receipt=JSON.parse(fs.readFileSync(receiptFile,'utf8'));
  const template=JSON.parse(fs.readFileSync('MOB05_ANDROID_DEVICE_ACCEPTANCE_TEMPLATE.json','utf8'));
  if(report.schema!==1 || receipt.schema!==1 || receipt.artifactKind!=='Android debug APK (not production release)')throw Error('Invalid device evidence or APK receipt schema.');
  if(report.apkSha256!==receipt.apkSHA256 || !/^[a-f0-9]{64}$/.test(report.apkSha256))throw Error('Device test must identify the exact verified APK SHA256.');
  const apk=receipt.apkPath;
  if(!fs.existsSync(apk))throw Error('Verified APK artifact is no longer present.');
  const actual=crypto.createHash('sha256').update(fs.readFileSync(apk)).digest('hex');
  if(actual!==report.apkSha256)throw Error('APK has changed since the receipt/device test.');
  if(!report.tester || report.tester.trim().length<2)throw Error('Identify the physical-device tester.');
  if(!report.device?.model?.trim() || !report.device?.androidVersion?.trim())throw Error('Record actual device model and Android version.');
  if(!report.device.testedAtUTC || !/^\d{4}-\d\d-\d\dT/.test(report.device.testedAtUTC) || Number.isNaN(Date.parse(report.device.testedAtUTC)))throw Error('Record an ISO UTC date and time for the real test.');
  for(const name of Object.keys(template.scenarios)){
    const evidence=report.scenarios?.[name];
    if(evidence?.status!=='PASS')throw Error(`Physical test not passed: ${name}`);
    if(typeof evidence.notes!=='string' || evidence.notes.trim().length<12)throw Error(`Add actual observed evidence (12+ characters) for ${name}`);
  }
  console.log('PASS MOB-05: all required real-device scenarios documented for this exact APK.');
  console.log('This does not certify production release signing or Google Play acceptance.');
}catch(err){console.error('FAIL MOB-05 device acceptance:',err.message);process.exitCode=1;}
