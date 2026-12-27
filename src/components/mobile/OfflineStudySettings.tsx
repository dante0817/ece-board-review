import React, {useEffect,useState} from 'react';
import {getOfflineStudyState,type OfflineStudyState} from '../../mobilePwa';
import {canSaveLearnerStorage} from '../../utils/mobileStorageHealth';

export const OfflineStudySettings:React.FC = () => {
  const [offline,setOffline] = useState<OfflineStudyState | null>(null);
  const [disk,setDisk] = useState<string>('Checking…');
  const [persistence,setPersistence] = useState<string>('Unknown');
  const [checking,setChecking] = useState(false);
  const refresh = async () => {
    setChecking(true);
    try {
      setOffline(await getOfflineStudyState());
      const localOk=canSaveLearnerStorage();
      const estimate=await navigator.storage?.estimate?.();
      const used=estimate?.usage===undefined?'':` · ~${(estimate.usage/1024/1024).toFixed(1)} MB origin storage used`;
      setDisk(`${localOk?'Writable':'Not writable'}${used}`);
      setPersistence(navigator.storage?.persisted ? ((await navigator.storage.persisted())?'Persistent storage granted':'Best-effort storage (may be cleared by device)'):'Browser does not report persistence');
    } catch {setDisk('Storage information unavailable');}
    finally {setChecking(false);}
  };
  useEffect(()=>{void refresh();const resume=()=>{void refresh();};window.addEventListener('bsece:native-resumed',resume);return()=>window.removeEventListener('bsece:native-resumed',resume);},[]);
  const requestPersistence = async () => {
    try {
      const result=await navigator.storage?.persist?.();
      setPersistence(result?'Persistent storage granted':'Persistence not granted; keep external learner backups.');
    }catch{setPersistence('Persistence request is unsupported. Keep external learner backups.');}
  };
  return <section className="border-t border-stone-200 pt-4 space-y-2" aria-label="Offline study readiness">
    <h4 className="font-bold text-xs text-stone-800">Offline study and storage</h4>
    <p role="status" className="text-[11px] text-stone-700">{offline ? <><strong>{offline.ready?'Offline study assets ready':'Offline readiness unverified'}:</strong> {offline.detail}</> : 'Checking study assets…'}</p>
    <p className="text-[11px] text-stone-600">Learner storage: {disk}. {persistence}.</p>
    <p className="text-[11px] text-stone-600">Learner progress stays on this device. Cache availability does not back up scores, and AI chat or voice always needs an online service.</p>
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={checking} onClick={()=>{void refresh();}} className="rounded border border-stone-300 bg-white px-3 py-2 text-xs font-semibold disabled:opacity-60">Check offline files</button>
      {typeof navigator !== 'undefined' && typeof navigator.storage?.persist === 'function' && <button type="button" onClick={()=>{void requestPersistence();}} className="rounded border border-stone-300 bg-white px-3 py-2 text-xs font-semibold">Request durable storage</button>}
    </div>
  </section>;
};
