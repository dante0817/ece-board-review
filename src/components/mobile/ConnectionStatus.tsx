import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

// navigator.onLine measures network interface availability, not backend health.
export const ConnectionStatus: React.FC = () => {
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); };
  }, []);
  if (online) return null;
  return <div className="flex shrink-0 items-center gap-2 border-b border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-950" role="status">
    <WifiOff aria-hidden="true" className="h-4 w-4 shrink-0"/>
    Offline — use locally bundled Android content or a fully installed offline PWA. A regular web page may not have lessons cached. AI chat and voice need a connection.
  </div>;
};
