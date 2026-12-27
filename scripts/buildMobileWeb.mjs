import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const target = process.argv[2];
if (!['mobile', 'pwa'].includes(target)) {
  console.error('Usage: node scripts/buildMobileWeb.mjs mobile|pwa'); process.exit(2);
}
const vite = path.resolve('node_modules/vite/bin/vite.js');
if (!fs.existsSync(vite)) {
  console.error('Vite is not installed. Run npm ci with network access, then retry.');
  process.exit(1);
}
const result = spawnSync(process.execPath,[vite,'build'],{
  env: {...process.env, VITE_NATIVE_APP: target === 'mobile' ? 'true' : 'false', VITE_PWA_BUILD: target === 'pwa' ? 'true' : 'false'},
  stdio:'inherit'
});
if (result.error) {console.error(result.error.message);process.exit(1)}
if (result.status !== 0) process.exit(result.status||1);
for (const script of ['scripts/generateStudyAssetManifest.mjs',...(target==='pwa' ? ['scripts/generateMobileServiceWorker.mjs']:[])]) {
  const generated = spawnSync(process.execPath,[script],{stdio:'inherit'});
  if (generated.error) {console.error(generated.error.message);process.exit(1)}
  if (generated.status !== 0) process.exit(generated.status||1);
}

