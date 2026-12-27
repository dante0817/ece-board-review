/** One-time local Android platform setup. Run on the user's Windows development PC. */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 12)) {
  console.error('Node.js 22.12 or newer is required for the Android toolchain.'); process.exit(1);
}
const cli = 'node_modules/@capacitor/cli/bin/capacitor';
if (!fs.existsSync(cli)) {
  console.error('Run npm ci to install the pinned Android dependencies.'); process.exit(1);
}
const run = args => {
  console.log(`> node ${args.join(' ')}`);
  const result = spawnSync(process.execPath,args,{stdio:'inherit'});
  if (result.error) { console.error(result.error.message); process.exit(1); }
  if (result.status !== 0) process.exit(result.status || 1);
};
run(['scripts/buildMobileWeb.mjs','mobile']);
if (!fs.existsSync('android')) run([cli,'add','android']);
run([cli,'sync','android']);
console.log('Android project ready. Run npm run mobile:android:open to open Android Studio.');
