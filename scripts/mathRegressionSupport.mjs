import fs from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';

const reviewedGeometrySource = [
  'MOB04_SOURCE_BASELINE_SHA256.json',
  'MOBILE_REVIEW_FIXES_SHA256.json',
].map(file => JSON.parse(fs.readFileSync(new URL(file, import.meta.url), 'utf8')));

export function matchesGeometryBaseline(file, originalHash) {
  const data = fs.readFileSync(new URL('../' + file, import.meta.url));
  const actual = createHash('sha256').update(data).digest('hex');
  return actual === originalHash || (file.endsWith('.tsx') && reviewedGeometrySource.some(map => map[file] === actual));
}

// The historical suites also guard the current 10.x release.
export function isMathReleaseAtLeast(version, minimum) {
  const match = /^10\.(\d+)\.(\d+)$/.exec(version);
  if (!match) return false;
  const [, minor, patch] = match.map(Number);
  const [, minimumMinor, minimumPatch] = minimum.split('.').map(Number);
  return minor > minimumMinor || (minor === minimumMinor && patch >= minimumPatch);
}

export function loadMathRegressionTs(file, globals = {}) {
  const cache = new Map();
  const load = url => {
    if (cache.has(url.href)) return cache.get(url.href).exports;
    const require = createRequire(url);
    const ts = require('typescript');
    const { outputText } = ts.transpileModule(fs.readFileSync(url, 'utf8'), {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
    });
    const module = { exports: {} };
    cache.set(url.href, module);
    const requireDependency = id => id.startsWith('.') ? load(new URL(id + '.ts', url)) : require(id);
    const evaluate = new Function('module', 'exports', 'require', ...Object.keys(globals), outputText);
    evaluate(module, module.exports, requireDependency, ...Object.values(globals));
    return module.exports;
  };
  return load(new URL('../' + file, import.meta.url));
}
