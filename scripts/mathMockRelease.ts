import { closeSync, existsSync, mkdirSync, openSync, readFileSync, readdirSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { join } from 'node:path';
import ts from 'typescript';
import {
  approvedMathMockReleases, getHeldOutRevision, getMathMockRevisionItemIds, hasMathMockScoringSnapshot,
  mathMockReleaseRegistry, readMathMockReleaseRegistry, MATH_MOCK_REVISIONS, MATH_TOS_HELD_OUT_FORM_2_ID,
  MATH_TOS_HELD_OUT_MOCK_ID, HELD_OUT_REVISION, HELD_OUT_FORM_2_REVISION, verifyHeldOutForm,
  ORIGINAL_FORM_2_REVISION, type ApprovedMathMockRelease, type MathMockActivation,
} from '../src/domain/exam/mathTosPracticePolicy';
import { verifyReplacementHandoff } from '../src/domain/exam/mathMockReplacementDrafts';
import { assembleMathTosForm, MATH_TOS_PRACTICE_MINUTES, type MathTosDraftQuestion, type ReviewedMathQuestion } from '../src/features/mathematics/coreMathPractice';

const registryPath = 'src/domain/exam/approvedMathMockReleases.json';
const bankPath = 'src/features/mathematics/mathMockReleasedBanks.json';
const mobilePath = 'scripts/MOBILE_MATH_HELD_OUT_MOCK_SHA256.json';
const backupDirectory = 'math-mock-release-backups';
const formScopes = { form1: MATH_TOS_HELD_OUT_MOCK_ID, form2: MATH_TOS_HELD_OUT_FORM_2_ID };
const baselinePaths = {
  [HELD_OUT_REVISION]: 'src/features/mathematics/mathHeldOutMock.json',
  [HELD_OUT_FORM_2_REVISION]: 'src/features/mathematics/mathHeldOutMockForm2.json',
};
const readJson = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n';
const sha = (content: string) => createHash('sha256').update(content).digest('hex');
const normalized = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const activateBank = (bank: readonly (MathTosDraftQuestion | ReviewedMathQuestion)[]): ReviewedMathQuestion[] =>
  bank.map(item => ({ ...item, status: 'reviewed', scoredEligible: true }));

function readBank(revision: string): ReviewedMathQuestion[] | undefined {
  const path = baselinePaths[revision as keyof typeof baselinePaths];
  return path ? readJson(path) : readJson(bankPath)[revision];
}

function assertUnseen(prompts: Map<string, string>) {
  const inspect = (text: string, file: string) => {
    if (text.length < 8) return;
    const id = prompts.get(normalized(text));
    if (id) throw new Error('Replacement for ' + id + ' repeats content in ' + file + '.');
  };
  function scanJson(value: unknown, file: string) {
    if (typeof value === 'string') inspect(value, file);
    else if (value && typeof value === 'object') Object.values(value).forEach(child => scanJson(child, file));
  }
  function walk(directory: string) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const file = join(directory, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (file.endsWith('.json')) scanJson(readJson(file), file);
      else if (/\.tsx?$/.test(file)) {
        const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest);
        function visit(node: ts.Node) {
          if (ts.isStringLiteralLike(node)) inspect(node.text, file);
          ts.forEachChild(node, visit);
        }
        visit(source);
      }
    }
  }
  ['src/data', 'src/features', 'src/components'].forEach(walk);
}

async function prepare(scope: string, submitted: unknown[]) {
  if (!Object.values<string>(formScopes).includes(scope) || submitted.length < 1 || submitted.length > 100) {
    throw new Error('Select Form 1 or Form 2 and provide between 1 and 100 replacement handoffs.');
  }
  const baseRevision = getHeldOutRevision(scope)!;
  const number = Math.max(...MATH_MOCK_REVISIONS.filter(entry => entry.scope === scope).map(entry => entry.number)) + 1;
  const revision = baseRevision.replace(/-v\d+$/, '-v' + number);
  const original = readBank(baseRevision);
  if (!original || !(await verifyHeldOutForm(assembleMathTosForm(original, true), scope)).length) {
    throw new Error('The active form bank failed its approval or blueprint check.');
  }

  const handoffs = await Promise.all(submitted.map(verifyReplacementHandoff));
  const replaced = new Map<string, MathTosDraftQuestion>();
  const prompts = new Map<string, string>();
  for (const { original: source, candidate } of handoffs) {
    const sourceForm = MATH_MOCK_REVISIONS.find(entry => entry.revision === source.revision);
    if (sourceForm?.scope !== scope) throw new Error('Replacement belongs to a different form.');
    const item = original.find(q => q.id === source.questionId);
    if (!item) throw new Error(source.questionId + ' is no longer on the active revision. Review its current replacement first.');
    if (replaced.has(item.id)) throw new Error('Multiple handoffs replace ' + item.id + '.');
    const stem = normalized(candidate.prompt);
    if (stem.length < 8 || prompts.has(stem)) throw new Error('Duplicate or empty replacement wording for ' + item.id + '.');
    prompts.set(stem, item.id);
    replaced.set(item.id, {
      ...item, ...candidate,
      id: item.id.replace(/-r\d+$/, '') + '-r' + number,
      status: 'draft', scoredEligible: false,
    });
  }
  assertUnseen(prompts);
  const bank = original.map(item => replaced.get(item.id) ?? item);
  const form = assembleMathTosForm(activateBank(bank), true);
  if (!form.length || new Set(form.map(q => normalized(q.question))).size !== form.length) {
    throw new Error('The proposed bank fails the PRC topic and difficulty allocations or contains repeated wording.');
  }
  const cells: Record<string, Record<string, number>> = {};
  for (const item of form) {
    const levels = cells[item.tosCompetency] ??= {};
    levels[item.cognitiveLevel] = (levels[item.cognitiveLevel] ?? 0) + 1;
  }
  const proposal = {
    format: 'bsece-math-mock-release-v1', scope, baseRevision, revision, number,
    itemCount: form.length, durationMinutes: MATH_TOS_PRACTICE_MINUTES, cells,
    handoffs, bank, digest: sha(JSON.stringify(form)),
  };
  return { ...proposal, proposalDigest: sha(JSON.stringify(proposal)) };
}

function writeAtomically(path: string, contents: string) {
  const temporary = path + '.' + randomUUID() + '.tmp';
  writeFileSync(temporary, contents, { flag: 'wx' });
  try { renameSync(temporary, path); }
  catch (error) { unlinkSync(temporary); throw error; }
}

interface ScoringBackup {
  format: 'bsece-math-scoring-backup-v1';
  scope: string;
  revision: string;
  durationMinutes: number;
  digest: string;
  approval: ApprovedMathMockRelease['approval'] | null;
  bank: ReviewedMathQuestion[];
}

const backupPath = (revision: string) => backupDirectory + '/' + revision + '.json';

function scoringBackup(scope: string, revision: string, digest: string, approval: ScoringBackup['approval'], bank: ReviewedMathQuestion[]): ScoringBackup {
  return { format: 'bsece-math-scoring-backup-v1', scope, revision, durationMinutes: MATH_TOS_PRACTICE_MINUTES, digest, approval, bank };
}

function saveBackup(snapshot: ScoringBackup) {
  mkdirSync(backupDirectory, { recursive: true });
  const path = backupPath(snapshot.revision);
  const contents = json(snapshot);
  if (existsSync(path)) {
    if (json(readJson(path)) !== contents) throw new Error('A different backup already exists at ' + path + '.');
    return { path, created: false };
  }
  writeAtomically(path, contents);
  try {
    if (readFileSync(path, 'utf8') !== contents) throw new Error('Could not verify the written scoring backup.');
  } catch (error) {
    unlinkSync(path);
    throw error;
  }
  return { path, created: true };
}

async function backUpApprovedRevisions() {
  return withReleaseLock(async () => {
    const paths = [];
    for (const { scope, revision } of MATH_MOCK_REVISIONS) {
      if (!hasMathMockScoringSnapshot(scope, revision)) continue;
      const bank = readBank(revision);
      const form = bank && await verifyHeldOutForm(assembleMathTosForm(bank, true), scope, revision);
      if (!bank || !form?.length) throw new Error('The approved bank could not be verified for ' + revision + '.');
      const approval = approvedMathMockReleases.find(entry => entry.revision === revision)?.approval ?? null;
      paths.push(saveBackup(scoringBackup(scope, revision, sha(JSON.stringify(form)), approval, bank)).path);
    }
    return paths;
  });
}

async function verifyBackup(revision: string, file = backupPath(revision)): Promise<ScoringBackup> {
  const entry = MATH_MOCK_REVISIONS.find(candidate => candidate.revision === revision);
  if (!entry || !hasMathMockScoringSnapshot(entry.scope, revision)) {
    throw new Error('This revision has no trusted scoring approval.');
  }
  const backup = readJson(file) as ScoringBackup | null;
  const approval = approvedMathMockReleases.find(candidate => candidate.revision === revision)?.approval ?? null;
  if (!backup || backup.format !== 'bsece-math-scoring-backup-v1' || backup.revision !== revision ||
      backup.scope !== entry.scope || backup.durationMinutes !== MATH_TOS_PRACTICE_MINUTES ||
      JSON.stringify(backup.approval) !== JSON.stringify(approval) || !Array.isArray(backup.bank)) {
    throw new Error('The backup metadata does not match the scoring approval.');
  }
  const form = await verifyHeldOutForm(assembleMathTosForm(backup.bank, true), entry.scope, revision);
  if (!form.length || sha(JSON.stringify(form)) !== backup.digest) {
    throw new Error('The backup failed its scoring fingerprint or PRC blueprint check.');
  }
  return backup;
}

async function restoreBackup(revision: string, file?: string) {
  return withReleaseLock(async () => {
    const { bank } = await verifyBackup(revision, file);
    const baselinePath = baselinePaths[revision as keyof typeof baselinePaths];
    const path = baselinePath ?? bankPath;
    const previous = existsSync(path) ? readFileSync(path, 'utf8') : undefined;
    let contents = json(bank);
    if (!baselinePath) {
      const archived = previous === undefined ? {} : JSON.parse(previous);
      if (!archived || typeof archived !== 'object' || Array.isArray(archived)) {
        throw new Error('The released bank file must be a JSON object to preserve the other revisions.');
      }
      contents = json({ ...archived, [revision]: bank });
    }
    const pins = readJson(mobilePath);
    pins[path] = sha(contents);
    writeAtomically(path, contents);
    try {
      writeAtomically(mobilePath, json(pins));
    } catch (error) {
      if (previous === undefined) unlinkSync(path);
      else writeAtomically(path, previous);
      throw error;
    }
  });
}

async function withReleaseLock<T>(work: () => Promise<T>): Promise<T> {
  const lock = '.math-mock-release.lock';
  const fd = openSync(lock, 'wx');
  try {
    const existing = readMathMockReleaseRegistry(readJson(registryPath));
    if (JSON.stringify(existing) !== JSON.stringify(mathMockReleaseRegistry)) {
      throw new Error('The release registry changed. Reload and try again.');
    }
    return await work();
  } finally {
    closeSync(fd);
    unlinkSync(lock);
  }
}

async function approve(submitted: unknown, digest: string, by: string, exactProposal: boolean) {
  if (!/^[a-f0-9]{64}$/.test(digest) || !by.trim() || by.length > 120) {
    throw new Error('Approval requires the proposal SHA-256 and an approver name.');
  }
  return withReleaseLock(async () => {
    const request = releaseRequest(submitted);
    if (request.baseRevision !== getHeldOutRevision(request.scope)) {
      throw new Error('The proposal is stale. Prepare it again against the current revision.');
    }
    const proposal = await prepare(request.scope, request.handoffs);
    if (proposal.proposalDigest !== digest || (exactProposal && JSON.stringify(submitted) !== JSON.stringify(proposal))) {
      throw new Error('The approval fingerprint does not match the validated proposal.');
    }
    const { scope, revision, baseRevision, number } = proposal;
    const approval = { by: by.trim(), at: new Date().toISOString(), proposalDigest: digest };
    const entry: ApprovedMathMockRelease = {
      scope, revision, baseRevision, number, approval, digest: proposal.digest,
      itemIds: proposal.bank.map(q => q.id),
    };
    const activation: MathMockActivation = { scope, previousRevision: baseRevision, revision, kind: 'release', by: approval.by, at: approval.at };
    const registryContents = json({
      releases: [...approvedMathMockReleases, entry],
      activations: [...mathMockReleaseRegistry.activations, activation],
    });
    const bank = activateBank(proposal.bank);
    const bankContents = json({ ...readJson(bankPath), [revision]: bank });
    const pins = readJson(mobilePath);
    pins[registryPath] = sha(registryContents);
    pins[bankPath] = sha(bankContents);
    const beforeBanks = readFileSync(bankPath, 'utf8');
    const beforePins = readFileSync(mobilePath, 'utf8');
    const auditPath = join('math-mock-release-audit', revision + '.json');
    const backup = saveBackup(scoringBackup(scope, revision, entry.digest, approval, bank));
    try {
      mkdirSync('math-mock-release-audit', { recursive: true });
      writeFileSync(auditPath, json({ proposal, approval }), { flag: 'wx' });
      try {
        writeAtomically(bankPath, bankContents);
        writeAtomically(mobilePath, json(pins));
        // Writing the registry last makes this revision eligible in the next build.
        writeAtomically(registryPath, registryContents);
      } catch (error) {
        writeAtomically(bankPath, beforeBanks);
        writeAtomically(mobilePath, beforePins);
        unlinkSync(auditPath);
        throw error;
      }
    } catch (error) {
      if (backup.created) unlinkSync(backup.path);
      throw error;
    }
    return { revision, scope, approval, backupPath: backup.path };
  });
}

function releaseHistory(scope: string) {
  const activeRevision = getHeldOutRevision(scope);
  if (!activeRevision) throw new Error('Select a Mathematics form.');
  const slot = (id: string) => id.replace(/-r\d+$/, '');
  const revisions = MATH_MOCK_REVISIONS.filter(r => r.scope === scope).map(revision => {
    const release = approvedMathMockReleases.find(r => r.revision === revision.revision);
    const baseRevision = release?.baseRevision ??
      (revision.revision === HELD_OUT_FORM_2_REVISION ? ORIGINAL_FORM_2_REVISION : null);
    const prior = new Map(getMathMockRevisionItemIds(scope, baseRevision ?? undefined).map(id => [slot(id), id]));
    return {
      ...revision,
      baseRevision,
      approval: release?.approval ?? null,
      hasSnapshot: hasMathMockScoringSnapshot(scope, revision.revision),
      changes: baseRevision ? getMathMockRevisionItemIds(scope, revision.revision).flatMap(id => {
        const previous = prior.get(slot(id));
        return previous && previous !== id ? [{ previous, current: id }] : [];
      }) : [],
    };
  }).reverse();
  return {
    activeRevision,
    revisions,
    activations: mathMockReleaseRegistry.activations.filter(entry => entry.scope === scope).reverse(),
  };
}

async function reactivate(scope: string, expected: string, revision: string, by: string) {
  if (!by.trim() || by.length > 120) throw new Error('Enter the name of the approver.');
  return withReleaseLock(async () => {
    const active = getHeldOutRevision(scope);
    if (!active || active !== expected) throw new Error('The active revision changed. Reload release history and confirm again.');
    if (active === revision) throw new Error('That revision is already active.');
    if (!hasMathMockScoringSnapshot(scope, revision)) {
      throw new Error('That revision has no complete approved scoring snapshot for this form.');
    }
    const bank = readBank(revision);
    if (!bank || !(await verifyHeldOutForm(assembleMathTosForm(bank, true), scope, revision)).length) {
      throw new Error('The archived bank failed its approval or blueprint check.');
    }
    const activation: MathMockActivation = {
      scope, previousRevision: active, revision, kind: 'reactivation', by: by.trim(), at: new Date().toISOString(),
    };
    const registryContents = json({
      releases: approvedMathMockReleases,
      activations: [...mathMockReleaseRegistry.activations, activation],
    });
    const beforePins = readFileSync(mobilePath, 'utf8');
    const pins = JSON.parse(beforePins);
    pins[registryPath] = sha(registryContents);
    writeAtomically(mobilePath, json(pins));
    try { writeAtomically(registryPath, registryContents); }
    catch (error) { writeAtomically(mobilePath, beforePins); throw error; }
    return activation;
  });
}

function releaseRequest(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid release proposal.');
  const request = value as Record<string, unknown>;
  if (typeof request.scope !== 'string' || !Array.isArray(request.handoffs)) throw new Error('Invalid release proposal.');
  return { scope: request.scope, handoffs: request.handoffs, baseRevision: request.baseRevision };
}

async function runScreenCommand(mode: string) {
  try {
    const body: unknown = JSON.parse(readFileSync(0, 'utf8'));
    if (mode === 'screen-history' || mode === 'screen-reactivate') {
      const input = body as Record<string, unknown> | null;
      if (!input || typeof input.scope !== 'string') throw new Error('Select a Mathematics form.');
      if (mode === 'screen-history') console.log(JSON.stringify(releaseHistory(input.scope)));
      else {
        if (input.confirmed !== true || typeof input.expected !== 'string' ||
            typeof input.revision !== 'string' || typeof input.approver !== 'string') {
          throw new Error('Explicit confirmation and an approver name are required to reactivate a revision.');
        }
        console.log(JSON.stringify(await reactivate(input.scope, input.expected, input.revision, input.approver)));
      }
      return;
    }
    const request = releaseRequest(body);
    if (mode === 'screen-preview') {
      const { scope, baseRevision, revision, number, itemCount, durationMinutes, cells, proposalDigest } =
        await prepare(request.scope, request.handoffs);
      console.log(JSON.stringify({ scope, baseRevision, revision, number, itemCount, durationMinutes, cells, proposalDigest }));
    } else {
      const input = body as Record<string, unknown>;
      if (input.confirmed !== true || typeof input.proposalDigest !== 'string' || typeof input.approver !== 'string') {
        throw new Error('Explicit approval and an approver name are required.');
      }
      console.log(JSON.stringify(await approve(request, input.proposalDigest, input.approver, false)));
    }
  } catch (error) {
    process.exitCode = 1;
    console.log(JSON.stringify({ error: error instanceof Error ? error.message : 'The release check failed.' }));
  }
}

const [mode, ...args] = process.argv.slice(2);
if (mode === 'prepare' && args.length >= 3 && Object.hasOwn(formScopes, args[0])) {
  const [form, out, ...files] = args;
  const proposal = await prepare(formScopes[form as keyof typeof formScopes], files.map(readJson));
  writeFileSync(out, json(proposal), { flag: 'wx' });
  console.log('Prepared ' + proposal.revision + ' with ' + proposal.itemCount + ' items and ' + Object.keys(proposal.cells).length + ' PRC subtopics.');
  console.log('Proposal SHA-256 ' + proposal.proposalDigest);
} else if (mode === 'approve' && args.length === 3) {
  const result = await approve(readJson(args[0]), args[1], args[2], true);
  console.log('Approved ' + result.revision + '. Backup verified at ' + result.backupPath + '. Rebuild the app to deliver the approved revision.');
} else if (mode === 'backup-approved' && args.length === 0) {
  for (const path of await backUpApprovedRevisions()) console.log('Verified ' + path);
} else if ((mode === 'verify-backup' || mode === 'restore-backup') && args.length >= 1 && args.length <= 2) {
  const [revision, file] = args;
  if (mode === 'verify-backup') {
    const snapshot = await verifyBackup(revision, file);
    console.log('Verified ' + snapshot.revision + ' scoring SHA-256 ' + snapshot.digest);
  } else {
    await restoreBackup(revision, file);
    console.log('Restored ' + revision + '. Rebuild to deliver the restored snapshot.');
  }
} else if (args.length === 0 && ['screen-preview', 'screen-approve', 'screen-history', 'screen-reactivate'].includes(mode)) {
  await runScreenCommand(mode);
} else {
  throw new Error('Usage: mathMockRelease.ts prepare form1|form2 proposal.json handoff.json [...] | approve proposal.json proposal-sha256 approver | backup-approved | verify-backup revision [file] | restore-backup revision [file]');
}
