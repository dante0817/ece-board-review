# Release a PRC Mathematics mock revision

## Release screen

From the repository root, run `npm run dev:release` and open the app on localhost. Choose **Mock Exams → Form releases**. The screen lists passing drafts saved in that browser and accepts exported handoff JSON from other reviewers.

1. Select the form and replacements, then choose **Preview coverage**. Review the proposed revision, all 32 allocation rows, and the reviewer findings.
2. Enter the approver's name, confirm the exact proposal, and choose **Approve for scoring**. The server reruns the checks and writes and verifies the scoring backup before enabling the revision. The confirmation shows the backup path.
3. Choose **Reload app** to use the approved form locally. Deploy a rebuilt copy to make it available elsewhere.

The release server is a local maintainer mode. The learner build has no source-writing release controls.

## Release history and reactivation

Select a form and open **Release history**. Each revision shows its source revision, available approval details, and the replaced questions. Open a change to compare the two question versions. **Scoring activity** lists releases and reactivations in order.

To switch scoring to an earlier approved snapshot, choose **Reactivate revision**, enter the approver’s name, and confirm. The server checks the archived bank against its approved digest and PRC blueprint before changing the active revision. Reload to use it locally. Rebuild to deploy the selection elsewhere. Saved attempts and item statistics continue to use their recorded revision.

Form 2 Revision 1 is available for review and historical results. Its complete approved scoring snapshot is unavailable, so it cannot be reactivated. A new release after reactivation uses the selected active revision as its base and the next unused revision number.

## Command-line workflow

The same release checks are available from the repository root. Releases are prepared locally and become available when the approved source is rebuilt and deployed.

### Prepare

Collect the release handoff files exported after each replacement's independent answer check. Keep handoffs for one form together.

```powershell
node --import tsx scripts/mathMockRelease.ts prepare form2 proposal.json replacement-a.json replacement-b.json
```

Use `form1` or `form2`. Preparation verifies the handoffs, rejects repeated replacements and exact prompt reuse, and checks all 100 items against the 32 PRC subtopic and cognitive-level allocations. Each replacement inherits its source slot, and the form remains four hours. A handoff from an earlier revision is accepted if its original item is still present in the active form.

Inspect the proposal's `bank`, `cells`, and `handoffs` before approving. Confirm that the reviewer was independent and that each replacement fits the inherited topic and cognitive level. The validation checks the reviewer report against the supplied packet and key. Reviewer identity and actual student difficulty require editorial judgment.

### Approve and build

Use the proposal SHA-256 printed by preparation, along with the approver's name.

```powershell
node --import tsx scripts/mathMockRelease.ts approve proposal.json <proposal-sha256> "Approver Name"
npm run build
```

Approval reruns validation against the active revision and records the exact proposal and approver in `math-mock-release-audit`. If another release has advanced the active form, prepare a fresh proposal. The new revision becomes the scored preset for its form. Earlier question wording and answer keys remain available for review, and Test History and item comparisons continue using the revision recorded on each attempt.

Check in the approved registry, released bank, mobile source manifest, scoring backup, and audit record together. A reactivation updates the registry’s scoring activity and the mobile source manifest. Keep unapproved proposals and handoff files out of the deployed app.

## Scoring backups and recovery

Each approved revision has its own file in `math-mock-release-backups/`. It contains all 100 questions, the canonical choice order and keys, worked solutions, the duration, and the approved scoring digest. New release files also carry the approver, approval time, and proposal fingerprint. Copy the backup files and their corresponding approval records to separate storage so they survive loss of the workspace. The learner backup export covers learner data.

The backups for Form 1 Revision 1 and Form 2 Revision 2 come from their existing verified banks. Run `node --import tsx scripts/mathMockRelease.ts backup-approved` to backfill any approved revision from its verified bank or check that the existing backup matches it. This command skips review-only revisions and preserves existing backup files.

From a checkout with the trusted approval registry and policy, verify a backup and then restore its bank if needed.

```powershell
node --import tsx scripts/mathMockRelease.ts verify-backup math-held-out-form-2-v2
node --import tsx scripts/mathMockRelease.ts restore-backup math-held-out-form-2-v2
```

Both commands accept a backup file path after the revision if the copy is stored elsewhere. They check the claimed revision, original scoring fingerprint, and PRC blueprint against the existing approval. If the approval registry or policy was lost, recover the trusted version from Git first. If the shared released-bank file contains invalid JSON, preserve a copy and recover it from Git before restoring individual revisions.

Restoring writes the selected bank and refreshes its mobile integrity check. Scoring still follows the active revision in the registry. To switch scoring to a restored earlier revision, use **Release history** and explicitly reactivate it. Saved attempts retain their original revision.
