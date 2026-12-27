/** Core learner writes must never fail silently on storage quota/private-mode errors. */
export const STORAGE_WRITE_FAILED = 'bsece:learner-storage-failed';
export const STORAGE_WRITE_FAILED_SESSION = 'bsece:learner-storage-failed-session';

export function saveLearnerStorage(key:string, value:string):boolean {
  try {
    if (typeof localStorage === 'undefined') throw new Error('Storage unavailable');
    localStorage.setItem(key,value);
    return true;
  } catch {
    if (typeof window !== 'undefined') {
      try { window.dispatchEvent(new Event(STORAGE_WRITE_FAILED)); } catch { /* Non-DOM test environment */ }
    }
    return false;
  }
}

export function canSaveLearnerStorage():boolean {
  const key = '__bsece_mobile_storage_probe__';
  try {
    // Do not overwrite an existing key or learner data.
    if (typeof localStorage === 'undefined' || localStorage.getItem(key) !== null) return false;
    localStorage.setItem(key,'ok');
    return localStorage.getItem(key) === 'ok';
  } catch { return false; }
  finally { try { if (typeof localStorage !== 'undefined' && localStorage.getItem(key) === 'ok') localStorage.removeItem(key); } catch { /* inaccessible */ } }
}
