/** MOB-05: local Android debug build, with mandatory APK content and signature receipt. */
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import {getAndroidGradleInvocation} from './androidGradleCommand.mjs';

const platform=process.platform;
const root=process.cwd();
function mustExist(file,hint){if(!fs.existsSync(file))throw new Error(`${file} is missing. ${hint}`);}
function run(cmd,args,environment=process.env,workingDirectory=root){
  console.log(`> ${cmd} ${args.join(' ')}`);
  const child=spawnSync(cmd,args,{cwd:workingDirectory,env:environment,stdio:'inherit',shell:false});
  if(child.error)throw new Error(child.error.message);
  if(child.status!==0)throw new Error(`${cmd} exited with ${child.status}`);
}
try{
  run(process.execPath,['scripts/mobileAndroidDoctor.mjs','--strict']);
  run(process.execPath,['scripts/verifyMobileMOB07.mjs']);
  mustExist('node_modules/vite/bin/vite.js','Run npm ci.');
  mustExist('node_modules/@capacitor/cli/bin/capacitor','Run npm run mobile:android:setup.');
  const gradlew=platform==='win32'?'android/gradlew.bat':'android/gradlew';
  mustExist(gradlew,'Run npm run mobile:android:setup to generate the native Android project.');
  run(process.execPath,['scripts/buildMobileWeb.mjs','mobile']);
  // Never download a different CLI version: use the locally installed Capacitor executable.
  run(process.execPath,['node_modules/@capacitor/cli/bin/capacitor','sync','android']);
  // The native Gradle project is the working directory. On Windows invoke the
  // wrapper by its simple filename via cmd.exe, not a nested quoted absolute
  // path (Node's Windows argument quoting can otherwise break cmd.exe /c).
  const gradle=getAndroidGradleInvocation(platform,root,process.env.ComSpec);
  run(gradle.command,gradle.args,process.env,gradle.cwd);
  const apk='android/app/build/outputs/apk/debug/app-debug.apk';
  mustExist(apk,'Gradle did not produce the expected debug artifact; inspect its output.');
  const verifyArgs=['scripts/verifyAndroidApk.py','--apk',apk,'--dist','dist','--receipt','MOB05_ANDROID_BUILD_RECEIPT.json','--require-signature'];
  const py=platform==='win32'?'python':'python3';
  run(py,verifyArgs);
  console.log(`Built and verified debug APK: ${apk}`);
  console.log('This is a debug build, NOT a production-signed or device-qualified release.');
}catch(err){console.error(`MOB-05 build failed: ${err.message}`);process.exitCode=1;}
