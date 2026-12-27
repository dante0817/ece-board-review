import { isNativeReviewer } from './services/apiEndpoint';

export type OfflineStudyState =
  | {mode:'native'; ready:boolean; detail:string}
  | {mode:'pwa'; ready:boolean; detail:string; buildId?:string}
  | {mode:'browser'; ready:false; detail:string};

/** Reports verified PWA cache completion, rather than assuming network-offline = cached. */
export async function getOfflineStudyState(): Promise<OfflineStudyState> {
  if (isNativeReviewer()) {
    try {
      const manifest = await fetch(`${import.meta.env.BASE_URL}study-assets.json`, {cache:'no-store'});
      const data = await manifest.json();
      if (!manifest.ok || data.format !== 'BSECE-offline-study-assets' || data.count < 2) throw new Error('Invalid inventory');
      return {mode:'native', ready:true, detail:'Bundled study asset inventory found in this app installation.'};
    } catch { return {mode:'native', ready:false, detail:'Bundled study assets could not be verified in this installation.'}; }
  }
  if (import.meta.env.VITE_PWA_BUILD !== 'true' || !('serviceWorker' in navigator)) {
    return {mode:'browser',ready:false,detail:'Use the installed offline PWA build for offline web access. Ordinary development pages require a server.'};
  }
  try {
    const registration = await navigator.serviceWorker.getRegistration(import.meta.env.BASE_URL);
    if (!registration?.active) throw new Error('Offline installation is not active yet.');
    const state = await new Promise<{ready:boolean; missing?:number; expected?:number; buildId?:string}>((resolve,reject)=>{
      const channel = new MessageChannel();
      const timeout = window.setTimeout(()=>{channel.port1.close();reject(new Error('Offline cache check timed out.'));},3500);
      channel.port1.onmessage = event => {
        window.clearTimeout(timeout);
        channel.port1.close();
        if (event.data?.type !== 'BSECE_OFFLINE_STATUS') reject(new Error('Unexpected offline cache response'));
        else resolve(event.data);
      };
      registration.active!.postMessage({type:'BSECE_OFFLINE_STATUS'},[channel.port2]);
    });
    return {mode:'pwa',ready:state.ready,buildId:state.buildId,
      detail:state.ready ? `${state.expected} study files are cached for offline access.` :
        `${state.missing ?? 'Some'} offline study files are missing. Reconnect and reload the app.`};
  } catch(error){return {mode:'pwa',ready:false,detail:error instanceof Error?error.message:'Offline study cache unavailable.'};}
}

/** Register only from production PWA; never from the Capacitor WebView. */
export function registerReviewerPwa(): void {
  if (import.meta.env.VITE_PWA_BUILD !== 'true' || import.meta.env.DEV || isNativeReviewer() ||
      !('serviceWorker' in navigator) || !['https:', 'http:'].includes(location.protocol)) return;
  const secure = location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname);
  if (!secure) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, {scope:import.meta.env.BASE_URL})
      .catch(error => console.warn('Offline app installation unavailable:',error));
  }, {once:true});
}
