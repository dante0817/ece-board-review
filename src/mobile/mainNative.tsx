/** Separate Vite entry for Capacitor builds only. */
import { Capacitor, registerPlugin } from '@capacitor/core';
import { initializeMathMockDraftStorage } from '../domain/exam/mathMockInProgress';
import { startReviewerNativeRuntime } from './nativeRuntime';

async function renderReviewer() {
  if (Capacitor.isPluginAvailable('MathMockDraft')) {
    try {
      await initializeMathMockDraftStorage(registerPlugin('MathMockDraft'));
    } catch (error) {
      console.error('Could not load the Android Math mock draft:', error);
    }
  }
  await import('../main');
}

void renderReviewer();
void startReviewerNativeRuntime().catch(error => {
  console.error('Native bridge unavailable; Android file sharing and back navigation are disabled:',error);
});
