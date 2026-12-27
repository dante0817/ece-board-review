/**
 * VITE_API_BASE_URL is a trusted, HTTPS server origin (e.g. https://api.example.com).
 * Never put a Gemini API key in a Vite env variable: VITE_* values are public.
 * The Capacitor WebView is NOT the bundled Express server.
 */
type CapacitorBridge = { isNativePlatform?: () => boolean };
let mobileAccessCode = '';
export const hasConfiguredMobileAi = () => isNativeReviewer() && Boolean(import.meta.env.VITE_API_BASE_URL?.trim());
export const getMobileAiAccessCode = () => mobileAccessCode;
export function setMobileAiAccessCode(value: string): void {
  const code = value.trim();
  if (code && !/^[A-Za-z0-9_-]{24,128}$/.test(code)) {
    throw new Error('Enter the 24–128 character AI access code supplied by your administrator.');
  }
  mobileAccessCode = code;
}
export function mobileAiHeaders(): Record<string, string> {
  return hasConfiguredMobileAi() && mobileAccessCode ? { Authorization: `Bearer ${mobileAccessCode}` } : {};
}
export function mobileAiProtocols(): string[] {
  return hasConfiguredMobileAi() && mobileAccessCode ? ['bsece.mobile.v1', `auth.${mobileAccessCode}`] : [];
}
export const isNativeReviewer = () => {
  if (import.meta.env.VITE_NATIVE_APP === 'true') return true;
  if (typeof window === 'undefined') return false;
  const bridge = (window as Window & { Capacitor?: CapacitorBridge }).Capacitor;
  return bridge?.isNativePlatform?.() === true;
};

export const apiEndpoint = (pathname: string, websocket = false): string => {
  if (!/^\/api\/[a-zA-Z0-9/_-]+$/.test(pathname)) throw new Error('Invalid API path');
  const rawBase = (import.meta.env.VITE_API_BASE_URL || '').trim();
  if (!rawBase) {
    if (isNativeReviewer()) {
      throw new Error('Online AI requires a configured HTTPS backend (VITE_API_BASE_URL). Offline reviewing is still available.');
    }
    if (!websocket) return pathname;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${window.location.host}${pathname}`;
  }
  let origin: URL;
  try { origin = new URL(rawBase); } catch { throw new Error('Invalid VITE_API_BASE_URL'); }
  if (origin.protocol !== 'https:' || origin.username || origin.password ||
      origin.pathname !== '/' || origin.search || origin.hash) {
    throw new Error('VITE_API_BASE_URL must be an HTTPS origin with no path or credentials');
  }
  if (isNativeReviewer() && !mobileAccessCode) {
    throw new Error('Enter the online AI access code in Settings to use the configured backend.');
  }
  const target = new URL(pathname, origin);
  if (websocket) target.protocol = 'wss:';
  return target.toString();
};
