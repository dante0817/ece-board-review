import fs from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';

const reviewedGeometrySource = [
  'MOB04_SOURCE_BASELINE_SHA256.json',
  'MOBILE_REVIEW_FIXES_SHA256.json',
].map(file => JSON.parse(fs.readFileSync(new URL(file, import.meta.url), 'utf8')));

// Reviewed geometry content and study-workflow revisions. Keep the original release baselines.
const practiceSource = JSON.parse(fs.readFileSync(new URL('mathPracticeGeometrySha256.json', import.meta.url), 'utf8'));

const geometryStudyTools = {
  'src/features/plane-geometry/PlaneGeometryScreen.tsx': '     <MathModuleStudyTools track="plane-geometry" topicId={selected??initialPractice}/>',
  'src/features/solid-mensuration/SolidMensurationScreen.tsx': '   <MathModuleStudyTools track="solid-mensuration" topicId={selected??startTopic}/>',
};

export function matchesGeometryBaseline(file, originalHash) {
  const data = fs.readFileSync(new URL('../' + file, import.meta.url));
  const matches = bytes => {
    const actual = createHash('sha256').update(bytes).digest('hex');
    return actual === originalHash || (file.endsWith('.tsx') && reviewedGeometrySource.some(map => map[file] === actual));
  };
  if (matches(data)) return true;
  if (practiceSource[file] && createHash('sha256').update(data.toString('utf8').replace(/\r\n/g, '\n')).digest('hex') === practiceSource[file]) return true;
  // Allow only the study-toolbar wiring. Every other byte of the protected screen still matches.
  const mount = geometryStudyTools[file];
  if (!mount) return false;
  const source = data.toString('utf8');
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  const addedImport = "import {MathModuleStudyTools} from '../mathematics/MathModuleStudyTools';" + eol;
  const addedMount = mount + eol;
  if (!source.startsWith(addedImport) || source.split(addedMount).length !== 2) return false;
  return matches(source.slice(addedImport.length).replace(addedMount,''));
}

// Reproduce the shared catalog used by the historical Trigonometry releases.
export function catalogBeforeGraphExpansion({ PRACTICE_QUESTIONS_BY_KEY, filterPracticeQuestions }) {
  // These duplicate prompts were omitted by the original catalog. They now exist
  // in the lookup map only to resolve saved sessions.
  const historicalDuplicates = new Set([
    'reference:top-laws-exponents:q-exp-8',
    'reference:top-inequalities:q-ineq-9',
    'reference:top-rational-radical-eqs:q-rreq-10',
    'reference:top-simultaneous-linear:q-sys-11',
  ]);
  const additions = /^q-(func-(1[6-9]|[2345]\d|6[0-8])|sys-(1[6-9]|2\d|3[0-6])|expr-([1-9]|1\d|2[0-4])|order-([1-9]|1\d|2[0-4])|signed-([1-9]|1\d|2[0-4])|real-([1-9]|1\d|2[0-4])|quad-(1[6-9]|2\d|3[0-5])|lin-(1[6-9]|[23]\d|40)|rat-([1-9]|1\d|2[0-5])|exp-(1[1-9]|2\d|30)|rreq-(1[6-9]|2\d|3[0-5])|poly-(1[1-9]|2\d|30)|fac-(1[1-9]|2\d|30)|pfun-(1[1-9]|2\d|30)|log-(1[6-9]|[23]\d)|wp-(1[1-9]|2\d|30)|bin-(1[1-9]|2[0-6])|ap-(1[1-9]|2[0-4])|gp-(1[1-9]|2[0-6])|hp-(1[1-9]|2[0-2])|pf-(1[6-9]|[23]\d|4[0-2])|mat-(1[6-9]|[23]\d)|cx-(1[1-9]|[234]\d|5[0-2])|(inv|rfun)-(1[1-9]|2\d|30)|ineq-(1[1-9]|2\d|3[01])|abs-(1[1-9]|2[0-6]))$/;
  return {
    PRACTICE_CATALOG: [...PRACTICE_QUESTIONS_BY_KEY.values()].filter(q => !historicalDuplicates.has(q.key)
      && !['applied-logarithms', 'algebra-practice-replacements'].includes(q.bankId)
      && (q.bankId !== 'reference'
        || (!['top-ratios-proportions', 'top-scientific-notation'].includes(q.topicId) && !additions.test(q.legacyId)))),
    filterPracticeQuestions,
  };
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
