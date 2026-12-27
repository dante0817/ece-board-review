/** MOB-05 Android build readiness. No network activity and no state changes. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';

const strict = process.argv.includes('--strict');
const checks=[];
function check(id, ok, detail, required=true) { checks.push({id,ok:!!ok,required,detail}); }
const root=process.cwd();
const [major, minor] = process.versions.node.split('.').map(Number);
check('Node.js >=22.12',major > 22 || (major === 22 && minor >= 12),process.version);
check('Original lockfile',fs.existsSync('package-lock.json'),'package-lock.json must accompany package.json.');
check('Vite installed',fs.existsSync('node_modules/vite/bin/vite.js'),'Run npm ci if missing.');
const deps=['@capacitor/core','@capacitor/android','@capacitor/cli','@capacitor/app','@capacitor/filesystem','@capacitor/share','@capacitor/status-bar'];
check('Capacitor 8 plugins',deps.every(dep=>fs.existsSync(path.join(root,'node_modules',dep,'package.json'))),
  'Run npm run mobile:android:setup to install the Android plugins.',false);
let sdkCandidates=[process.env.ANDROID_HOME,process.env.ANDROID_SDK_ROOT];
if(process.platform==='win32'){
  if(process.env.LOCALAPPDATA)sdkCandidates.push(path.join(process.env.LOCALAPPDATA,'Android','Sdk'));
} else {
  sdkCandidates.push(path.join(os.homedir(),'Android','Sdk'));
}
const sdk=sdkCandidates.find(dir=>dir&&fs.existsSync(dir));
check('Android SDK',!!sdk,sdk || 'Install SDK via Android Studio and set ANDROID_HOME.',false);
const gradleVariables = 'android/variables.gradle';
const compileSdk = fs.existsSync(gradleVariables)
  ? fs.readFileSync(gradleVariables,'utf8').match(/^\s*compileSdkVersion\s*=\s*(\d+)/m)?.[1] : undefined;
const sdkPlatform = compileSdk && `android-${compileSdk}`;
const platformInstalled = Boolean(sdk && sdkPlatform && fs.existsSync(path.join(sdk,'platforms',sdkPlatform,'android.jar')));
check('Android SDK platform', platformInstalled, platformInstalled ? sdkPlatform :
  sdkPlatform ? `Install SDK Platform ${sdkPlatform} in Android Studio.` : `Could not read compileSdkVersion from ${gradleVariables}.`);
const buildTools=sdk && fs.existsSync(path.join(sdk,'build-tools'))?fs.readdirSync(path.join(sdk,'build-tools')):[];
check('SDK build-tools',buildTools.length>0,buildTools.join(', ')||'Install Android SDK Build-Tools.',false);
const javaName=process.platform==='win32'?'java.exe':'java';
const javaCommand=process.env.JAVA_HOME?path.join(process.env.JAVA_HOME,'bin',javaName):javaName;
const java=spawnSync(javaCommand,['-version'],{encoding:'utf8'});
const javaVersion=(java.stderr||java.stdout||'').split('\n')[0].trim();
const javaMajor=Number(javaVersion.match(/version "(\d+)/)?.[1]);
// The checked-in Gradle 8.14 wrapper runs on Java through 24.
// Capacitor's Android project compiles against Java 21.
check('JDK 21–24 for Gradle 8.14',java.status===0 && javaMajor>=21 && javaMajor<=24,
  javaVersion ? `${javaVersion} (set JAVA_HOME to a JDK in the supported range)` : 'Set JAVA_HOME to an installed JDK 21–24.');
const python=spawnSync(process.platform==='win32'?'python':'python3',['--version'],{encoding:'utf8'});
check('Python for APK verification',python.status===0,
  python.status===0?python.stdout.trim():'Install Python 3 and enable python on PATH.',false);
const gradlew=process.platform==='win32'?'android/gradlew.bat':'android/gradlew';
check('Android project / Gradle wrapper',fs.existsSync(gradlew), 'Run npm run mobile:android:setup before compiling.',false);
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
const lock=JSON.parse(fs.readFileSync('package-lock.json','utf8'));
const lockedRoot = lock.packages?.[''];
const sameDependencies = section => {
  const manifest = pkg[section] ?? {};
  const locked = lockedRoot?.[section] ?? {};
  return Object.keys(manifest).length === Object.keys(locked).length &&
    Object.entries(manifest).every(([name, version]) => locked[name] === version);
};
check('Package lock matches manifest',pkg.name===lockedRoot?.name && pkg.version===lockedRoot?.version &&
    sameDependencies('dependencies') && sameDependencies('devDependencies'),
    'Verify package.json and package-lock.json are from the same project.');
for(const c of checks)console.log(`${c.ok?'PASS':'MISSING'} ${c.id} — ${c.detail}`);
if(strict && checks.some(c=>!c.ok)) process.exitCode=1;
console.log(strict?'Strict preflight complete.':'Readiness report complete (run with --strict to require all tools).');
