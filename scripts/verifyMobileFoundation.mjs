import fs from 'node:fs';
import assert from 'node:assert/strict';
const read = p => fs.readFileSync(p,'utf8');
const pkg=JSON.parse(read('package.json'));
const config=JSON.parse(read('capacitor.config.json'));
const manifest=JSON.parse(read('public/manifest.webmanifest'));
const app=read('src/App.tsx');
const nav=read('src/components/mobile/MobileTabBar.tsx');
assert.equal(config.webDir,'dist');
assert.match(config.appId,/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$/);
assert.equal(manifest.display,'standalone');
for (const [sizes, purpose] of [['192x192', 'any'], ['512x512', 'any'], ['512x512', 'maskable']]) {
  assert.ok(manifest.icons.some(icon => icon.sizes === sizes && icon.purpose === purpose), `${sizes} ${purpose} icon`);
}
for (const i of manifest.icons) assert.ok(fs.existsSync(`public${i.src}`));
assert.match(app,/!strictLocked && !isFocusMode && !isLearnReaderActive/);
assert.match(nav,/setCurrentScreen\(screen\)/);
assert.match(read('src/context/ReviewContext.tsx'),/\| 'mobile-subjects'/);
assert.match(read('src/services/apiEndpoint.ts'),/VITE_API_BASE_URL/);
for (const key of ['build:mobile','build:pwa','mobile:android:setup','mobile:android:sync']) assert.ok(pkg.scripts[key],key);
console.log('PASS MOB-01 source checks: navigation gates, PWA assets, Capacitor config, API separation');
