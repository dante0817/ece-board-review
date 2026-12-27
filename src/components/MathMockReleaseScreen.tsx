import { useEffect, useRef, useState } from 'react';
import { CORE_MATH_BLUEPRINT } from '../features/mathematics/coreMathPractice';
import { SHARED_MATH_BLUEPRINT, SHARED_MATH_LEVELS, type SharedMathLevel } from '../features/shared-math/sharedMathBlueprint';
import {
  MATH_MOCK_DRAFT_STORAGE_KEY, readMathMockReplacementDrafts, replacementHandoff,
  replacementReviewPasses, verifyReplacementHandoff,
} from '../domain/exam/mathMockReplacementDrafts';
import { MATH_MOCK_REVIEW_STORAGE_KEY, readMathMockReviewDecisions } from '../domain/exam/mathMockReviewDecisions';
import {
  getHeldOutRevision, getMathMockRevisionItemIds, MATH_MOCK_REVISIONS,
  MATH_TOS_HELD_OUT_FORM_2_ID, MATH_TOS_HELD_OUT_MOCK_ID,
} from '../domain/exam/mathTosPracticePolicy';
import { mathMockReleaseEndpoint, requestMathMockRelease } from '../services/mathMockReleaseClient';
import { MathMockReleaseHistory } from './MathMockReleaseHistory';

type Handoff = Awaited<ReturnType<typeof verifyReplacementHandoff>>;
interface Preview {
  baseRevision: string;
  revision: string;
  number: number;
  itemCount: number;
  durationMinutes: number;
  cells: Record<string, Partial<Record<SharedMathLevel, number>>>;
  proposalDigest: string;
}

type ReleaseResult = { revision: string; kind: 'approved'; backupPath: string } |
  { revision: string; kind: 'reactivated' };

const blueprint = [...CORE_MATH_BLUEPRINT, ...SHARED_MATH_BLUEPRINT];
const secondary = 'rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold disabled:opacity-50';
const primary = 'rounded-lg bg-stone-900 px-4 py-2 text-sm font-bold text-white disabled:opacity-50';

function uniqueHandoffs(previous: Handoff[], incoming: Handoff[]) {
  const ids = new Set(previous.map(candidate => candidate.packet.packetId));
  return [...previous, ...incoming.filter(candidate => {
    if (ids.has(candidate.packet.packetId)) return false;
    ids.add(candidate.packet.packetId);
    return true;
  })];
}

export function MathMockReleaseScreen() {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [scope, setScope] = useState<string>(MATH_TOS_HELD_OUT_MOCK_ID);
  const [candidates, setCandidates] = useState<Handoff[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [approver, setApprover] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [released, setReleased] = useState<ReleaseResult>();
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const picker = useRef<HTMLInputElement>(null);
  const activeRevision = getHeldOutRevision(scope);
  const activeIds = new Set(getMathMockRevisionItemIds(scope, activeRevision));
  const visible = candidates.filter(candidate => MATH_MOCK_REVISIONS.some(revision =>
    revision.scope === scope && revision.revision === candidate.original.revision));
  const handoffs = visible.filter(candidate => selected.includes(candidate.packet.packetId));

  useEffect(() => {
    let open = true;
    fetch(mathMockReleaseEndpoint + '/status', { cache: 'no-store' })
      .then(async response => response.ok && (await response.json()).available === true)
      .catch(() => false)
      .then(enabled => { if (open) setAvailable(enabled); });
    async function loadDrafts() {
      try {
        const drafts = readMathMockReplacementDrafts(localStorage.getItem(MATH_MOCK_DRAFT_STORAGE_KEY));
        const decisions = readMathMockReviewDecisions(localStorage.getItem(MATH_MOCK_REVIEW_STORAGE_KEY));
        const selectedForRevision = (draft: typeof drafts[number]) => decisions.some(decision =>
          decision.status === 'revise' && decision.revision === draft.revision && decision.questionId === draft.questionId);
        const checked = await Promise.allSettled(drafts.filter(draft => selectedForRevision(draft) && replacementReviewPasses(draft)).map(replacementHandoff));
        if (!open) return;
        setCandidates(previous => uniqueHandoffs(previous, checked.flatMap(result => result.status === 'fulfilled' ? [result.value] : [])));
        if (checked.some(result => result.status === 'rejected')) {
          setNotice({ text: 'Some saved replacements no longer match their review. Open those drafts to check their reports.', error: true });
        }
      } catch {
        if (open) setNotice({ text: 'Saved drafts could not be read. You can still load verified handoff files.', error: true });
      }
    }
    void loadDrafts();
    return () => { open = false; };
  }, []);

  function clearPreview() {
    setConfirmed(false);
    setPreview(null);
    setNotice(undefined);
  }

  async function perform(action: () => Promise<void>) {
    setBusy(true);
    setNotice(undefined);
    try { await action(); }
    catch (error) { setNotice({ text: error instanceof Error ? error.message : 'Could not complete the release action.', error: true }); }
    finally { setBusy(false); }
  }

  async function importHandoffs(files: File[]) {
    if (!files.length) return;
    const added: Handoff[] = [];
    const failures: string[] = [];
    for (const file of files) {
      try {
        if (file.size > 100_000) throw new Error('The handoff exceeds 100 KB.');
        added.push(await verifyReplacementHandoff(JSON.parse(await file.text())));
      } catch (error) {
        failures.push(file.name + ' — ' + (error instanceof Error ? error.message : 'Invalid handoff.'));
      }
    }
    setCandidates(previous => uniqueHandoffs(previous, added));
    setNotice({ text: [added.length + ' handoffs passed validation.', ...failures].join(' '), error: failures.length > 0 });
  }

  return (
    <section className="space-y-5 rounded-xl border border-stone-300 bg-white p-4 sm:p-6" aria-labelledby="math-release-heading">
      <header>
        <h2 id="math-release-heading" className="text-xl font-bold">PRC Mathematics releases</h2>
        <p className="mt-1 text-sm text-stone-700">Select verified replacements and preview the complete form before approving it for scoring.</p>
      </header>
      {available === null && <p role="status" className="text-sm">Checking the local release service…</p>}
      {available === false && <p className="rounded-lg bg-stone-100 p-3 text-sm">
        Start the maintainer server with <code>npm run dev:release</code> on localhost, then open this screen there.
      </p>}
      {released ? (
        <div className="space-y-3 rounded-lg border border-emerald-300 bg-emerald-50 p-4">
          <p role="status" className="font-bold">{released.revision} {released.kind} for scoring.</p>
          {released.kind === 'approved' && <p className="break-words text-sm">
            Verified scoring backup saved to <code>{released.backupPath}</code>.
          </p>}
          <p className="text-sm">Reload the local app to start new attempts on this revision. Deployed copies pick it up on their next build.</p>
          <button type="button" className={primary} onClick={() => window.location.reload()}>Reload app</button>
        </div>
      ) : (
        <>
          <fieldset disabled={busy} className="space-y-3">
            <label className="block max-w-sm space-y-1 text-xs font-bold">
              <span>Form to release</span>
              <select className="w-full rounded-lg border border-stone-300 p-2 text-sm" value={scope}
                onChange={event => { setScope(event.target.value); setSelected([]); clearPreview(); }}>
                <option value={MATH_TOS_HELD_OUT_MOCK_ID}>Form 1</option>
                <option value={MATH_TOS_HELD_OUT_FORM_2_ID}>Form 2</option>
              </select>
            </label>
            <p className="text-xs text-stone-700">Active revision <code>{activeRevision}</code></p>
            <input ref={picker} type="file" accept=".json,application/json" multiple hidden
              onChange={event => {
                const files = Array.from(event.currentTarget.files ?? []);
                event.currentTarget.value = '';
                void perform(() => importHandoffs(files));
              }} />
            <button type="button" className={secondary} onClick={() => picker.current?.click()}>Load verified handoffs</button>
            {visible.length === 0 ? (
              <p className="text-sm text-stone-700">No verified replacements for this form. Load handoffs or return after a draft passes its blind check.</p>
            ) : (
              <ul className="max-h-72 divide-y divide-stone-200 overflow-auto rounded-lg border border-stone-200">
                {visible.map(candidate => {
                  const { revision, questionId } = candidate.original;
                  const valid = activeIds.has(questionId);
                  return (
                    <li key={candidate.packet.packetId} className="space-y-1 p-3">
                      <label className="flex items-start gap-2 text-sm">
                        <input type="checkbox" className="mt-1" checked={selected.includes(candidate.packet.packetId)} disabled={!valid}
                          onChange={event => {
                            const checked = event.target.checked;
                            setSelected(previous => checked ? [...previous, candidate.packet.packetId] : previous.filter(id => id !== candidate.packet.packetId));
                            clearPreview();
                          }} />
                        <span className="min-w-0 break-words">
                          <strong className="block">{questionId} · {revision}</strong>
                          {candidate.candidate.prompt}
                        </span>
                      </label>
                      {valid ? <details className="ml-5 text-xs">
                        <summary className="cursor-pointer font-semibold">Reviewer finding and solution</summary>
                        <p className="mt-1 whitespace-pre-wrap break-words">{candidate.review?.reviewer} · {candidate.review?.findings}</p>
                        <p className="mt-1 whitespace-pre-wrap break-words">Key {candidate.candidate.options[candidate.candidate.correctIndex]}</p>
                        <p className="mt-1 whitespace-pre-wrap break-words">{candidate.candidate.work.join('\n')}</p>
                      </details> : <p className="ml-5 text-xs text-stone-700">This source item has been superseded.</p>}
                    </li>
                  );
                })}
              </ul>
            )}
            <button type="button" className={primary} disabled={!available || !handoffs.length}
              onClick={() => {
                clearPreview();
                void perform(async () => setPreview(await requestMathMockRelease<Preview>('preview', { scope, handoffs })));
              }}>{busy && !preview ? 'Checking…' : 'Preview coverage (' + handoffs.length + ' selected)'}</button>
          </fieldset>
          {available && <MathMockReleaseHistory key={scope} scope={scope}
            onReactivated={revision => setReleased({ revision, kind: 'reactivated' })} />}
          {preview && (
            <section className="space-y-3 border-t border-stone-200 pt-4" aria-label="Proposed PRC coverage">
              <h3 className="font-bold">{scope === MATH_TOS_HELD_OUT_MOCK_ID ? 'Form 1' : 'Form 2'} · Proposed revision {preview.number}</h3>
              <p className="text-sm">{preview.itemCount} questions · {preview.durationMinutes} minutes · {Object.keys(preview.cells).length} PRC subtopics checked</p>
              <div className="max-h-80 overflow-auto rounded-lg border border-stone-200">
                <table className="w-full min-w-[31rem] text-left text-xs">
                  <caption className="sr-only">Proposed PRC topic and difficulty allocations</caption>
                  <thead className="sticky top-0 bg-stone-100">
                    <tr>
                      <th scope="col" className="p-2">Subtopic</th>
                      {SHARED_MATH_LEVELS.map(level => <th key={level} scope="col" className="p-2 capitalize">{level}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {blueprint.map(row => (
                      <tr key={row.id} className="border-t border-stone-200 even:bg-stone-50">
                        <th scope="row" className="p-2 font-semibold">{row.id} · {row.title}</th>
                        {SHARED_MATH_LEVELS.map(level => <td key={level} className="p-2 tabular-nums">{preview.cells[row.id]?.[level] ?? 0}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-stone-700">Proposal fingerprint <code className="break-all">{preview.proposalDigest}</code></p>
              <form className="space-y-3"
                onSubmit={event => {
                  event.preventDefault();
                  if (!confirmed || !approver.trim()) return;
                  void perform(async () => {
                    const result = await requestMathMockRelease<{ revision: string; backupPath: string }>('approve', {
                      scope, baseRevision: preview.baseRevision, proposalDigest: preview.proposalDigest,
                      approver: approver.trim(), confirmed, handoffs,
                    });
                    setReleased({ ...result, kind: 'approved' });
                  });
                }}>
                <fieldset className="space-y-3" disabled={busy}>
                  <label className="block max-w-sm space-y-1 text-xs font-bold">
                    <span>Approver name</span>
                    <input value={approver} onChange={event => setApprover(event.target.value)} required maxLength={120}
                      className="w-full rounded-lg border border-stone-300 p-2 text-sm font-normal" />
                  </label>
                  <label className="flex items-start gap-2 text-sm">
                    <input type="checkbox" className="mt-1" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />
                    <span>I reviewed this exact proposal and approve revision {preview.number} for scoring.</span>
                  </label>
                  <button type="submit" className={primary} disabled={!confirmed || !approver.trim()}>
                    {busy ? 'Validating approval…' : 'Approve for scoring'}
                  </button>
                </fieldset>
              </form>
            </section>
          )}
        </>
      )}
      {notice && <p role={notice.error ? 'alert' : 'status'} className="break-words text-sm text-stone-800">{notice.text}</p>}
    </section>
  );
}
