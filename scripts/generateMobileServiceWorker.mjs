/** PWA-only, release-specific, static study assets. Never caches AI/API responses. */
import fs from 'node:fs/promises';
import path from 'node:path';
const dist = path.resolve(process.argv[2] || 'dist');
const inventory = JSON.parse(await fs.readFile(path.join(dist,'study-assets.json'),'utf8'));
if (inventory.format !== 'BSECE-offline-study-assets' || inventory.schema !== 1 ||
    !Array.isArray(inventory.assets) || inventory.assets.length !== inventory.count ||
    !/^[a-f0-9]{20}$/.test(inventory.buildId)) throw new Error('Invalid study-asset inventory');
const entries = [...inventory.assets.map(asset=>`./${asset.path}`),'./study-assets.json'];
if (new Set(entries).size !== entries.length || entries.some(x=>x.includes('..') || /[?#]/.test(x))) throw new Error('Invalid study asset path');
// Safety: the SW and server output must never be part of a cached study bundle.
if (entries.some(x=>/\/(?:sw\.js|server\.cjs(?:\.map)?)$/.test(x))) throw new Error('Non-static script in inventory');
const cacheName = `bsece-study-v2-${inventory.buildId}`;
const script = `/* Generated offline study worker; does not cache learner data or online AI. */
const CACHE = ${JSON.stringify(cacheName)};
const CORE = ${JSON.stringify(entries)};
const CONTENT = new Set(CORE.map(name => new URL(name, self.registration.scope).href));
self.addEventListener('install', (event) => {
  // Atomic install: if any study asset fails, do not activate an incomplete cache.
  // Do not skipWaiting: a study session should not be swapped mid-exam.
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try { await cache.addAll(CORE); }
    catch (error) { await caches.delete(CACHE); throw error; }
  })());
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => /^(bsece-study-v1-|bsece-study-v2-)/.test(key) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', (event) => {
  if (event.data?.type !== 'BSECE_OFFLINE_STATUS' || !event.ports?.[0]) return;
  event.waitUntil((async () => {
    const port = event.ports[0];
    try {
      const cache = await caches.open(CACHE);
      let missing = 0;
      for (const name of CORE) if (!(await cache.match(new URL(name, self.registration.scope)))) missing++;
      port.postMessage({type:'BSECE_OFFLINE_STATUS',ready:missing===0,missing,expected:CORE.length,buildId:${JSON.stringify(inventory.buildId)}});
    } catch { port.postMessage({type:'BSECE_OFFLINE_STATUS',ready:false,missing:CORE.length,expected:CORE.length}); }
  })());
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Never intercept AI, voice or any remote-origin request.
  if (url.origin !== self.location.origin || /(?:^|\\/)api\\//.test(url.pathname)) return;
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).catch(async () => {
      const cache = await caches.open(CACHE);
      const shell = await cache.match(new URL('./index.html', self.registration.scope));
      return shell || Response.error();
    }));
    return;
  }
  // Static allowlist only; no dynamic GET, credentials or private user data.
  if (!CONTENT.has(url.href)) return;
  event.respondWith(caches.open(CACHE).then(cache => cache.match(req).then(hit => hit || fetch(req))));
});
`;
await fs.writeFile(path.join(dist,'sw.js'),script);
console.log(`Generated offline study worker: ${entries.length} files, cache ${cacheName}`);
