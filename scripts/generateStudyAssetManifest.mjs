/** Create a deterministic inventory of client assets intended for offline study. */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const dist = path.resolve(process.argv[2] || 'dist');
const SKIP = new Set(['sw.js', 'study-assets.json', 'server.cjs', 'server.cjs.map']);
const allowedExtensions = new Set(['.html', '.js', '.css', '.json', '.webmanifest', '.png', '.jpg', '.jpeg', '.webp', '.svg', '.ico', '.woff', '.woff2', '.ttf', '.otf', '.gif', '.txt', '.wasm', '.mp3', '.ogg', '.wav']);
const assets = [];
async function scan(dir, prefix = '') {
  for (const entry of await fs.readdir(dir, {withFileTypes:true})) {
    if (entry.isSymbolicLink()) throw new Error(`Symbolic link is not a supported offline asset: ${entry.name}`);
    const relative = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) await scan(path.join(dir, entry.name), relative);
    else if (entry.isFile() && !SKIP.has(relative) && !relative.endsWith('.map') && !relative.endsWith('.md')) {
      if (!allowedExtensions.has(path.extname(relative).toLowerCase())) throw new Error(`Unrecognized dist file: ${relative}`);
      const bytes = await fs.readFile(path.join(dist, relative));
      assets.push({path:relative, bytes:bytes.byteLength, sha256:crypto.createHash('sha256').update(bytes).digest('hex')});
    }
  }
}
await scan(dist);
assets.sort((a,b)=>a.path.localeCompare(b.path,'en'));
for (const required of ['index.html', 'manifest.webmanifest']) {
  if (!assets.some(asset=>asset.path===required)) throw new Error(`Missing required offline asset ${required}`);
}
if (!assets.some(asset=>asset.path.endsWith('.js')) || !assets.some(asset=>asset.path.endsWith('.css'))) {
  throw new Error('Incomplete client build: missing JavaScript or CSS bundle.');
}
const bytes = assets.reduce((sum,entry)=>sum+entry.bytes,0);
if (bytes > 200_000_000) throw new Error(`Offline study bundle too large: ${bytes} bytes`);
const fingerprint = crypto.createHash('sha256').update(JSON.stringify(assets)).digest('hex');
const inventory = {format:'BSECE-offline-study-assets',schema:1,buildId:fingerprint.slice(0,20),count:assets.length,totalBytes:bytes,assets};
await fs.writeFile(path.join(dist,'study-assets.json'),JSON.stringify(inventory,null,2)+'\n');
console.log(`Offline study inventory: ${assets.length} assets, ${bytes} bytes, ${inventory.buildId}`);
