/** MOB-05R3: invocation safe when project directory contains spaces. */
import path from 'node:path';

export function getAndroidGradleInvocation(platform, projectRoot, comspec='') {
  const cwd=path.resolve(projectRoot, 'android');
  if(platform==='win32') {
    // No path or nested quotes in /c's command string. cmd.exe inherits cwd.
    return {command:comspec||'cmd.exe', args:['/d','/c','gradlew.bat','--no-daemon',':app:assembleDebug'], cwd};
  }
  return {command:'sh', args:['./gradlew','--no-daemon',':app:assembleDebug'], cwd};
}
