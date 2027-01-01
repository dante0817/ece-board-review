import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { attachReplacementReview, replacementHandoff } from '../src/domain/exam/mathMockReplacementDrafts';
import { assembleMathTosForm } from '../src/features/mathematics/coreMathPractice';

test('CLI proposes, rejects altered approval, activates a new form and retains old history', async () => {
  const root = mkdtempSync(join(tmpdir(), 'math-mock-release-test-'));
  const run = (...args: string[]) => spawnSync(process.execPath, ['--import', 'tsx', ...args], {
    cwd: root, encoding: 'utf8',
  });
  const cli = (...args: string[]) => run('scripts/mathMockRelease.ts', ...args);
  const screen = (mode: string, body: unknown) => spawnSync(process.execPath, ['--import', 'tsx', 'scripts/mathMockRelease.ts', mode], {
    cwd: root, encoding: 'utf8', input: JSON.stringify(body),
  });
  const save = (name: string, value: unknown) => writeFileSync(join(root, name), JSON.stringify(value));
  const read = (name: string) => JSON.parse(readFileSync(join(root, name), 'utf8'));
  try {
    cpSync('src', join(root, 'src'), { recursive: true });
    // Exercise a first release in the isolated fixture regardless of live releases.
    save('src/domain/exam/approvedMathMockReleases.json', { releases: [], activations: [] });
    save('src/features/mathematics/mathMockReleasedBanks.json', {});
    cpSync('tsconfig.json', join(root, 'tsconfig.json'));
    cpSync('package.json', join(root, 'package.json'));
    mkdirSync(join(root, 'scripts'));
    for (const name of ['mathMockRelease.ts', 'MOBILE_MATH_HELD_OUT_MOCK_SHA256.json']) {
      cpSync(join('scripts', name), join(root, 'scripts', name));
    }
    symlinkSync(resolve('node_modules'), join(root, 'node_modules'), 'junction');
    const baseline = 'math-held-out-form-2-v2';
    const baselinePath = 'src/features/mathematics/mathHeldOutMockForm2.json';
    const originalBaseline = readFileSync(join(root, baselinePath), 'utf8');
    const backfill = cli('backup-approved');
    assert.equal(backfill.status, 0, backfill.stderr);
    assert.match(backfill.stdout, /math-held-out-v1\.json/);
    assert.match(backfill.stdout, /math-held-out-form-2-v2\.json/);
    assert.doesNotMatch(backfill.stdout, /math-held-out-form-2-v1\.json/);
    assert.equal(cli('backup-approved').status, 0);
    unlinkSync(join(root, baselinePath));
    const baselineRestore = cli('restore-backup', baseline);
    assert.equal(baselineRestore.status, 0, baselineRestore.stderr);
    assert.equal(readFileSync(join(root, baselinePath), 'utf8'), originalBaseline);
    assert.notEqual(cli('restore-backup', 'math-held-out-form-2-v1', 'math-mock-release-backups/' + baseline + '.json').status, 0);
    const draft = {
      revision: 'math-held-out-v1', questionId: 'math-mock-holdout-027',
      packetId: '860cb439-dd2b-44ba-a965-a9cca05b960c',
      prompt: 'A pump moves liquid at rate q(t)=6t−3t² liters per second over 0≤t≤3 seconds, where positive rate is flow into the tank. How much liquid does the pump move out of the tank during the interval?',
      choices: ['4 L', '5 L', '0 L', '9 L'], correctIndex: 0, choiceOrder: [0, 1, 2, 3],
      explanation: 'The flow changes sign at t=2. Outflow is the integral of 3t²−6t from 2 to 3, which equals 4 L.',
    };
    const report = {
      format: 'bsece-math-replacement-review-v1', packetId: draft.packetId,
      reviewer: 'replacement_blind_fixture', verdict: 'pass', selectedChoice: 'A',
      findings: 'The rate is negative after t=2. Integrating the outward rate gives 4 L.',
      packetFingerprint: '61de9b7aace4e2b75d69a6af1e365877ed56e14d9c7e6025b3bfd2698eca6081',
    };
    const handoff = await replacementHandoff(await attachReplacementReview(draft, report));
    save('handoff.json', handoff);
    const stage = cli('prepare', 'form1', 'proposal.json', 'handoff.json');
    assert.equal(stage.status, 0, stage.stderr);
    const proposal = read('proposal.json');
    assert.equal(proposal.revision, 'math-held-out-v2');
    assert.equal(Object.keys(proposal.cells).length, 32);
    assert.equal(proposal.bank.find((q: { id: string }) => q.id.endsWith('-r2')).scoredEligible, false);
    assert.deepEqual(read('src/domain/exam/approvedMathMockReleases.json'), { releases: [], activations: [] });
    const selection = { scope: proposal.scope, handoffs: [handoff] };
    const preview = screen('screen-preview', selection);
    assert.equal(preview.status, 0, preview.stdout || preview.stderr);
    assert.equal(JSON.parse(preview.stdout).proposalDigest, proposal.proposalDigest);
    const approvalRequest = { ...selection, baseRevision: proposal.baseRevision, proposalDigest: proposal.proposalDigest, approver: 'Screen approver' };
    assert.notEqual(screen('screen-approve', approvalRequest).status, 0);
    assert.notEqual(screen('screen-approve', { ...approvalRequest, confirmed: true, proposalDigest: '0'.repeat(64) }).status, 0);
    assert.deepEqual(read('src/domain/exam/approvedMathMockReleases.json'), { releases: [], activations: [] });

    assert.notEqual(cli('prepare', 'form2', 'wrong.json', 'handoff.json').status, 0);
    assert.notEqual(cli('prepare', 'form1', 'duplicate.json', 'handoff.json', 'handoff.json').status, 0);
    save('altered.json', { ...proposal, cells: {} });
    assert.notEqual(cli('approve', 'altered.json', proposal.proposalDigest, 'Test approver').status, 0);
    assert.notEqual(cli('approve', 'proposal.json', '0'.repeat(64), 'Test approver').status, 0);
    assert.deepEqual(read('src/domain/exam/approvedMathMockReleases.json'), { releases: [], activations: [] });

    const backupFile = 'math-mock-release-backups/math-held-out-v2.json';
    const confirmedApproval = { ...approvalRequest, confirmed: true };
    save(backupFile, { conflicting: true });
    assert.notEqual(screen('screen-approve', confirmedApproval).status, 0);
    assert.deepEqual(read(backupFile), { conflicting: true });
    assert.deepEqual(read('src/domain/exam/approvedMathMockReleases.json'), { releases: [], activations: [] });
    assert.deepEqual(read('src/features/mathematics/mathMockReleasedBanks.json'), {});
    unlinkSync(join(root, backupFile));
    const approved = screen('screen-approve', confirmedApproval);
    assert.equal(approved.status, 0, approved.stdout || approved.stderr);
    assert.equal(JSON.parse(approved.stdout).revision, 'math-held-out-v2');
    assert.equal(JSON.parse(approved.stdout).backupPath, backupFile);
    assert.equal(read('math-mock-release-audit/math-held-out-v2.json').approval.proposalDigest, proposal.proposalDigest);
    assert.notEqual(cli('approve', 'proposal.json', proposal.proposalDigest, 'Test approver').status, 0);
    const runtime = run('--input-type=module', '-e', `
      import assert from 'node:assert/strict';
      import { allowsMathRecord, canSaveTimedPractice, getHeldOutRevision, MATH_TOS_HELD_OUT_MOCK_ID as scope } from './src/domain/exam/mathTosPracticePolicy.ts';
      import { loadActiveMathMock, loadMathMockRevision } from './src/features/mathematics/mathMockRevisionLoader.ts';
      import { loadMathMockReviewQuestion } from './src/features/mathematics/mathMockQuestionReview.ts';
      import { summarizeMathMockAttempts } from './src/domain/exam/mathMockItemAnalysis.ts';
      const old = await loadMathMockRevision('math-held-out-v1');
      const active = await loadActiveMathMock(scope);
      assert.equal(old.length, 100);
      assert.equal(active.length, 100);
      assert.equal(getHeldOutRevision(scope), 'math-held-out-v2');
      assert.ok(canSaveTimedPractice(scope, active));
      assert.ok(!canSaveTimedPractice(scope, old));
      assert.ok(await loadMathMockReviewQuestion('math-held-out-v1', 'math-mock-holdout-027'));
      assert.ok(await loadMathMockReviewQuestion('math-held-out-v2', 'math-mock-holdout-027-r2'));
      assert.equal(await loadMathMockReviewQuestion('math-held-out-v2', 'math-mock-holdout-027'), null);
      for (const [revision, form] of [['math-held-out-v1', old], ['math-held-out-v2', active]]) {
        const itemResults = form.map(q => ({ questionId:q.id }));
        assert.ok(allowsMathRecord({ subjectId:scope, questions:100, provenance:'automatic', curriculumVersion:revision,itemResults }));
      }
      assert.ok(!allowsMathRecord({subjectId:scope,questions:100,provenance:'automatic',curriculumVersion:'math-held-out-v2',itemResults:old.map(q=>({questionId:q.id}))}));
      const rows = summarizeMathMockAttempts([
        { scope, revision:'math-held-out-v1', attemptId:'old', items:old.map(q=>({questionId:q.id,topicId:q.tosCompetency,outcome:'correct'})) },
        { scope, revision:'math-held-out-v2', attemptId:'new', items:active.map(q=>({questionId:q.id,topicId:q.tosCompetency,outcome:'skipped'})) },
      ]);
      assert.equal(rows.find(r=>r.revision==='math-held-out-v1').total.correct,100);
      assert.equal(rows.find(r=>r.revision==='math-held-out-v2').total.skipped,100);
    `);
    assert.equal(runtime.status, 0, runtime.stderr);

    const registryFile = 'src/domain/exam/approvedMathMockReleases.json';
    const banksFile = 'src/features/mathematics/mathMockReleasedBanks.json';
    const originalBanks = readFileSync(join(root, banksFile), 'utf8');
    const originalAudit = readFileSync(join(root, 'math-mock-release-audit/math-held-out-v2.json'), 'utf8');
    const originalRegistry = readFileSync(join(root, registryFile), 'utf8');
    const verify = cli('verify-backup', proposal.revision);
    assert.equal(verify.status, 0, verify.stderr);
    assert.match(verify.stdout, new RegExp(proposal.digest));
    const tampered = read(backupFile);
    tampered.bank[0].options.reverse();
    tampered.bank[0].correctIndex = 3 - tampered.bank[0].correctIndex;
    tampered.digest = createHash('sha256').update(JSON.stringify(assembleMathTosForm(tampered.bank, true))).digest('hex');
    save('tampered-backup.json', tampered);
    assert.notEqual(cli('restore-backup', proposal.revision, 'tampered-backup.json').status, 0);
    assert.equal(readFileSync(join(root, banksFile), 'utf8'), originalBanks);
    save('verified-copy.json', read(backupFile));
    unlinkSync(join(root, backupFile));
    unlinkSync(join(root, banksFile));
    const bankRestore = cli('restore-backup', proposal.revision, 'verified-copy.json');
    assert.equal(bankRestore.status, 0, bankRestore.stderr);
    assert.equal(readFileSync(join(root, banksFile), 'utf8'), originalBanks);
    assert.equal(readFileSync(join(root, registryFile), 'utf8'), originalRegistry);
    assert.equal(
      read('scripts/MOBILE_MATH_HELD_OUT_MOCK_SHA256.json')[banksFile],
      createHash('sha256').update(originalBanks).digest('hex'),
    );
    const history = JSON.parse(screen('screen-history', { scope: proposal.scope }).stdout);
    assert.equal(history.activeRevision, proposal.revision);
    assert.deepEqual(history.revisions[0].changes, [{ previous: 'math-mock-holdout-027', current: 'math-mock-holdout-027-r2' }]);
    const form2Scope = 'math-tos-held-out-mock-form-2';
    const form2 = JSON.parse(screen('screen-history', { scope: form2Scope }).stdout);
    assert.equal(form2.revisions[0].changes.length, 14);
    assert.equal(form2.revisions[1].hasSnapshot, false);
    assert.notEqual(screen('screen-reactivate', {
      scope: form2Scope, expected: form2.activeRevision, revision: 'math-held-out-form-2-v1', approver: 'Reviewer', confirmed: true,
    }).status, 0);

    const rollback = { scope: proposal.scope, expected: proposal.revision, revision: proposal.baseRevision, approver: 'Reviewer' };
    assert.notEqual(screen('screen-reactivate', rollback).status, 0);
    assert.notEqual(screen('screen-reactivate', { ...rollback, confirmed: true, expected: 'old-preview' }).status, 0);
    const restored = screen('screen-reactivate', { ...rollback, confirmed: true });
    assert.equal(restored.status, 0, restored.stdout || restored.stderr);
    const state = read(registryFile);
    assert.equal(state.releases.length, 1);
    assert.deepEqual(state.activations.map((row: { kind: string }) => row.kind), ['release', 'reactivation']);
    assert.equal(state.activations[1].by, 'Reviewer');
    assert.equal(readFileSync(join(root, banksFile), 'utf8'), originalBanks);
    assert.equal(readFileSync(join(root, 'math-mock-release-audit/math-held-out-v2.json'), 'utf8'), originalAudit);
    assert.equal(
      read('scripts/MOBILE_MATH_HELD_OUT_MOCK_SHA256.json')[registryFile],
      createHash('sha256').update(readFileSync(join(root, registryFile))).digest('hex'),
    );
    const rollbackRuntime = run('--input-type=module', '-e', `
      import assert from 'node:assert/strict';
      import { allowsMathRecord, canSaveTimedPractice, getHeldOutRevision, MATH_TOS_HELD_OUT_MOCK_ID as scope } from './src/domain/exam/mathTosPracticePolicy.ts';
      import { loadActiveMathMock, loadMathMockRevision } from './src/features/mathematics/mathMockRevisionLoader.ts';
      const original = await loadActiveMathMock(scope);
      const newer = await loadMathMockRevision('math-held-out-v2');
      assert.equal(getHeldOutRevision(scope), 'math-held-out-v1');
      assert.ok(canSaveTimedPractice(scope, original));
      assert.ok(!canSaveTimedPractice(scope, newer));
      assert.ok(canSaveTimedPractice(scope, newer, 'math-held-out-v2'));
      for (const [revision, form] of [['math-held-out-v1', original], ['math-held-out-v2', newer]]) {
        assert.ok(allowsMathRecord({subjectId:scope, questions:100, provenance:'automatic', curriculumVersion:revision,
          itemResults:form.map(q=>({ questionId:q.id }))}));
      }
    `);
    assert.equal(rollbackRuntime.status, 0, rollbackRuntime.stderr);
  } finally {
    const resolved = realpathSync(root);
    if (dirname(resolved) === realpathSync(tmpdir()) && basename(resolved).startsWith('math-mock-release-test-')) {
      rmSync(resolved, { recursive: true, force: true });
    }
  }
});
