/** Capacitor-only initialization. Not reachable from web/PWA entry bundle. */
import { App } from '@capacitor/app';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { StatusBar, Style } from '@capacitor/status-bar';
import { registerNativeBackupShare, handleNativeBack } from './nativeBoundary';

export async function startReviewerNativeRuntime(): Promise<void> {
  registerNativeBackupShare(async (fileName, content) => {
    // Cache is private and is the only directory shared by default on Android.
    // A share target must explicitly save the file outside this app.
    const path = `exports/${fileName}`;
    await Filesystem.writeFile({ path, data: content, directory: Directory.Cache,
      encoding: Encoding.UTF8, recursive: true });
    try {
      const { uri } = await Filesystem.getUri({path, directory: Directory.Cache});
      await Share.share({ title: 'BSECE Learner Backup (JSON)',
        dialogTitle: 'Save a copy outside the BSECE app', files: [uri] });
    } finally {
      // The chooser may have been cancelled. Never store a permanent 'exported'
      // flag; temporary cache is not a durable learner backup.
      try { await Filesystem.deleteFile({path, directory: Directory.Cache}); } catch { /* cache cleanup best-effort */ }
    }
  });
  await App.addListener('backButton', () => {
    const decision = handleNativeBack();
    if (decision === 'minimize') void App.minimizeApp().catch(() => {});
    // 'blocked' and 'handled' intentionally DO NOT call App.exitApp or history.back.
  });
  await App.addListener('appStateChange', ({isActive}) => {
    if (isActive) window.dispatchEvent(new Event('bsece:native-resumed'));
  });
  await App.addListener('appRestoredResult', () => {
    // No automatic restoration: file selection/backup requires a new user gesture.
    window.dispatchEvent(new Event('bsece:native-resumed'));
  });
  try { await StatusBar.show(); await StatusBar.setStyle({style: Style.Light}); }
  catch (error) { console.warn('System status bar styling unavailable:', error); }
}
