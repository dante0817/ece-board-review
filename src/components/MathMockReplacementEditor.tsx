import { useRef, useState } from 'react';
import {
  attachReplacementReview, blindReplacementPacket, isReplacementComplete, MATH_MOCK_DRAFT_STORAGE_KEY,
  newReplacementDraft, readMathMockReplacementDrafts, replacementHandoff, replacementReviewPasses,
  REPLACEMENT_TEXT_LIMIT, type ReplacementContent, type ReplacementDraft, type ReplacementSource,
} from '../domain/exam/mathMockReplacementDrafts';
import { exportReviewerJson } from '../mobile/nativeBoundary';
import { saveLearnerStorage } from '../utils/mobileStorageHealth';

const labels = ['A', 'B', 'C', 'D'];
const readDrafts = () => readMathMockReplacementDrafts(localStorage.getItem(MATH_MOCK_DRAFT_STORAGE_KEY));
const emptyContent: ReplacementContent = { prompt: '', choices: ['', '', '', ''], correctIndex: -1, explanation: '' };

function contentOf(draft?: ReplacementDraft): ReplacementContent {
  if (!draft) return emptyContent;
  const { prompt, choices, correctIndex, explanation } = draft;
  return { prompt, choices, correctIndex, explanation };
}

export function MathMockReplacementEditor({ revision, questionId }: ReplacementSource) {
  const belongsHere = (draft: ReplacementDraft) => draft.revision === revision && draft.questionId === questionId;
  const [saved, setSaved] = useState(() => {
    try { return readDrafts().find(belongsHere); } catch { return undefined; }
  });
  const [content, setContent] = useState(() => contentOf(saved));
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const changed = JSON.stringify(content) !== JSON.stringify(contentOf(saved));
  const ready = !!saved && !changed && isReplacementComplete(saved);
  const passed = !!saved && replacementReviewPasses(saved);

  function persist(next: ReplacementDraft) {
    const all = readDrafts();
    const current = all.find(belongsHere);
    if (current?.packetId !== saved?.packetId) throw new Error('This draft changed in another tab. Reopen it before saving.');
    const drafts = [...all.filter(draft => !belongsHere(draft)), next];
    if (!saveLearnerStorage(MATH_MOCK_DRAFT_STORAGE_KEY, JSON.stringify(drafts))) {
      throw new Error('Could not save the draft to this browser.');
    }
    setSaved(next);
  }

  async function perform(action: () => Promise<string>) {
    setBusy(true);
    setNotice('');
    try { setNotice(await action()); }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Unable to complete this action.'); }
    finally { setBusy(false); }
  }

  async function download(name: string, data: unknown) {
    const result = await exportReviewerJson(name, JSON.stringify(data, null, 2));
    return result === 'shared' ? 'Share sheet closed.' : 'Download requested.';
  }

  const field = 'w-full rounded-lg border border-stone-300 bg-white p-2 text-sm font-normal';
  const button = 'rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold disabled:opacity-50';
  return (
    <section className="space-y-3 border-t border-stone-200 pt-4" aria-label="Replacement draft">
      <div>
        <h3 className="font-bold">Replacement draft</h3>
        <p className="text-xs text-stone-700">
          {revision} · {questionId}. The current form keeps its scored question.
        </p>
      </div>
      <form className="space-y-3"
        onSubmit={event => {
          event.preventDefault();
          if (!changed) return;
          void perform(async () => {
            persist(newReplacementDraft({ revision, questionId }, content));
            return saved?.review ? 'Draft saved. Export a new packet for independent review.' : 'Draft saved.';
          });
        }}>
        <label className="block space-y-1 text-xs font-bold">
          <span>Replacement wording</span>
          <textarea className={field} rows={3} maxLength={REPLACEMENT_TEXT_LIMIT} value={content.prompt}
            onChange={event => setContent({ ...content, prompt: event.target.value })} />
        </label>
        <div className="grid gap-2 sm:grid-cols-2">
          {content.choices.map((choice, i) => (
            <label key={i} className="space-y-1 text-xs font-bold">
              <span>Choice {labels[i]}</span>
              <input className={field} maxLength={REPLACEMENT_TEXT_LIMIT} value={choice}
                onChange={event => setContent({
                  ...content, choices: content.choices.map((value, index) => index === i ? event.target.value : value),
                })} />
            </label>
          ))}
        </div>
        <label className="block space-y-1 text-xs font-bold">
          <span>Correct choice</span>
          <select className={field} value={content.correctIndex}
            onChange={event => setContent({ ...content, correctIndex: Number(event.target.value) })}>
            <option value={-1}>Choose the correct answer</option>
            {labels.map((label, i) => <option key={label} value={i}>Choice {label}</option>)}
          </select>
        </label>
        <label className="block space-y-1 text-xs font-bold">
          <span>Replacement worked solution</span>
          <textarea className={field} rows={4} maxLength={REPLACEMENT_TEXT_LIMIT} value={content.explanation}
            onChange={event => setContent({ ...content, explanation: event.target.value })} />
        </label>
        <button type="submit" className={button} disabled={busy || !changed}>Save draft</button>
      </form>

      <div className="space-y-2 rounded-lg bg-stone-50 p-3">
        <h4 className="text-sm font-bold">Independent verification</h4>
        <p className="text-xs text-stone-700">
          Export the questions-only packet for a separate agent, then load the JSON report it returns.
          The packet omits the key and solution. Release still requires a separately approved form revision.
        </p>
        {!ready && <p className="text-xs text-stone-700">Save completed wording, four distinct choices, the key and worked solution to start verification.</p>}
        {ready && saved.review && (
          <div className="space-y-1 text-xs">
            <p className="font-bold">{passed ? 'Answer matched · ready for release handoff' : 'Review needs attention'}</p>
            <p className="break-words">{saved.review.reviewer} · {saved.review.selectedChoice ?? 'No choice selected'}</p>
            <p className="whitespace-pre-wrap break-words">{saved.review.findings}</p>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={button} disabled={!ready || busy}
            onClick={() => saved && void perform(() => download('BSECE-Blind-Replacement.json', blindReplacementPacket(saved)))}>
            Export blind packet
          </button>
          <input ref={fileInput} type="file" accept=".json,application/json" hidden
            onChange={event => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = '';
              if (!file || !ready) return;
              void perform(async () => {
                if (file.size > 32_000) throw new Error('The review report exceeds 32 KB.');
                const next = await attachReplacementReview(saved, JSON.parse(await file.text()));
                persist(next);
                return replacementReviewPasses(next) ? 'Matching report saved.' : 'Report saved for further revision.';
              });
            }} />
          <button type="button" className={button} disabled={!ready || busy} onClick={() => fileInput.current?.click()}>
            Load agent report
          </button>
          <button type="button" className={button} disabled={!ready || !passed || busy}
            onClick={() => saved && void perform(async () => download('BSECE-Replacement-Handoff.json', await replacementHandoff(saved)))}>
            Export release handoff
          </button>
        </div>
      </div>
      {notice && <p role="status" className="break-words text-xs font-semibold text-stone-700">{notice}</p>}
    </section>
  );
}
