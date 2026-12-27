/**
 * Browser-safe boundary: all Capacitor imports live in nativeRuntime.ts, which
 * is used ONLY by the dedicated mobile build entry. Web/PWA never needs them.
 */
import { isNativeReviewer } from '../services/apiEndpoint';
export type NativeBackDecision = 'handled' | 'blocked' | 'minimize';
type NativeBackHandler = () => NativeBackDecision;
let exportBackupNative: ((fileName: string, content: string) => Promise<void>) | null = null;
let backHandler: NativeBackHandler | null = null;

export function registerNativeBackupShare(callback: (fileName: string, content: string) => Promise<void>): () => void {
  exportBackupNative = callback;
  return () => { if (exportBackupNative === callback) exportBackupNative = null; };
}
export function registerNativeBackHandler(callback: NativeBackHandler): () => void {
  backHandler = callback;
  return () => { if (backHandler === callback) backHandler = null; };
}
export function handleNativeBack(): NativeBackDecision {
  // Fail closed if the React navigation is not mounted yet.
  return backHandler?.() ?? 'blocked';
}

/** Native export always uses Android's share sheet; never claim it was saved. */
export async function exportReviewerJson(fileName: string, content: string): Promise<'shared' | 'downloaded'> {
  if (!/^BSECE-[A-Za-z0-9._-]+\.json$/.test(fileName)) throw new Error('Invalid backup file name.');
  if (content.length > 8_000_000) throw new Error('Backup exceeds the 8 MB limit.');
  if (isNativeReviewer()) {
    if (!exportBackupNative) throw new Error('Native backup sharing is not ready. Reopen Settings and retry.');
    await exportBackupNative(fileName, content);
    // This means ONLY that the Android share sheet returned, not that a copy was saved.
    return 'shared';
  }
  const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
  try {
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = fileName;
    document.body.appendChild(anchor); anchor.click(); anchor.remove();
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  return 'downloaded';
}
