import React, {useEffect, useState} from 'react';
import {AlertTriangle} from 'lucide-react';
import {canSaveLearnerStorage, STORAGE_WRITE_FAILED} from '../../utils/mobileStorageHealth';

/** Only a failed write triggers this persistent warning; does not change grading. */
export const StorageHealthBanner:React.FC = () => {
  const [failed,setFailed] = useState(false);
  useEffect(()=>{
    const check = () => { if (!canSaveLearnerStorage()) setFailed(true); };
    const failure = () => setFailed(true);
    window.addEventListener(STORAGE_WRITE_FAILED,failure);
    window.addEventListener('pageshow',check);
    check();
    return ()=> {window.removeEventListener(STORAGE_WRITE_FAILED,failure);window.removeEventListener('pageshow',check);};
  },[]);
  if (!failed) return null;
  return <div role="alert" className="shrink-0 border-b border-red-300 bg-red-50 px-3 py-2 text-xs text-red-900 flex items-start gap-2">
    <AlertTriangle aria-hidden="true" className="h-4 w-4 shrink-0"/>
    <span><strong>Progress save warning:</strong> Local storage failed or was unavailable. Recent answers or settings may not survive a restart. Free device storage and use Settings to export a backup. Do not rely on unsaved scores.</span>
  </div>;
};
