/** MOB-05R3: reject the Windows batch path-quoting regression. */
import assert from 'node:assert/strict';
import path from 'node:path';
import {getAndroidGradleInvocation} from './androidGradleCommand.mjs';

const project=path.resolve('BSECE Board Reviewer project with spaces');
const expectedCwd=path.resolve(project,'android');
const win=getAndroidGradleInvocation('win32',project,'C:/Windows/System32/cmd.exe');
assert.equal(win.command,'C:/Windows/System32/cmd.exe');
assert.equal(win.cwd,expectedCwd);
assert.deepEqual(win.args,['/d','/c','gradlew.bat','--no-daemon',':app:assembleDebug']);
assert.ok(win.args.every(arg=>!arg.includes(project)), 'Windows cmd arguments must not contain the spaced project path');
assert.ok(win.args.every(arg=>!arg.includes('\"')), 'Windows cmd arguments must not embed quotes');
const winDefault=getAndroidGradleInvocation('win32',project);
assert.equal(winDefault.command,'cmd.exe');
const unix=getAndroidGradleInvocation('linux',project);
assert.equal(unix.cwd,expectedCwd);
assert.deepEqual(unix.args,['./gradlew','--no-daemon',':app:assembleDebug']);
console.log('PASS MOB-05R3: Windows Gradle wrapper invoked from android cwd without nested path quoting');
