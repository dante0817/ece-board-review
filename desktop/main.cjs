const { app, BrowserWindow, dialog, shell, utilityProcess } = require('electron');
const { randomUUID } = require('node:crypto');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');

// Chromium associates the learner's local storage with this origin.
const origin = 'http://127.0.0.1:43169';
let reviewerWindow;
let server;
let quitting = false;

function showStartupError(error) {
  if (quitting) return;
  quitting = true;
  console.error(error);
  server?.kill();
  dialog.showErrorBox(app.name, error.message);
  app.exit(1);
}

async function startReviewer() {
  const appPath = path.join(process.resourcesPath, 'reviewer');
  const nonce = randomUUID();
  server = utilityProcess.fork(path.join(appPath, 'server.cjs'), [], {
    cwd: appPath,
    serviceName: 'ECE Board Reviewer local server',
    env: {
      ...process.env,
      NODE_ENV: 'production',
      HOST: '127.0.0.1',
      PORT: new URL(origin).port,
      BSECE_QA_NONCE: nonce,
      BSECE_API_TOKEN: '',
      BSECE_MOBILE_AI_ACCESS_CODE: '',
    },
  });
  server.once('exit', () => {
    server = undefined;
    showStartupError(new Error('The local reviewer server stopped. Close any other app using port 43169 and try again.'));
  });

  const deadline = Date.now() + 15_000;
  let ready = false;
  while (!ready && !quitting && Date.now() < deadline) {
    const health = await fetch(`${origin}/api/health`, {
      signal: AbortSignal.timeout(750),
      redirect: 'error',
    }).then(response => response.ok ? response.json() : null).catch(() => null);
    ready = health?.qaNonce === nonce;
    if (!ready) await delay(150);
  }
  if (quitting) return;
  if (!ready) throw new Error('The local reviewer server did not start in time. Try opening the app again.');

  reviewerWindow = new BrowserWindow({
    width: 1360,
    height: 900,
    show: false,
    autoHideMenuBar: true,
    icon: path.join(appPath, 'dist', 'icons', 'mobile', 'icon-192.png'),
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false },
  });
  reviewerWindow.once('ready-to-show', () => reviewerWindow.show());
  reviewerWindow.once('closed', () => { reviewerWindow = undefined; });
  reviewerWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) void shell.openExternal(url).catch(console.error);
    return { action: 'deny' };
  });
  const blockExternalNavigation = (event, url) => {
    if (new URL(url).origin !== origin) event.preventDefault();
  };
  reviewerWindow.webContents.on('will-navigate', blockExternalNavigation);
  reviewerWindow.webContents.on('will-redirect', blockExternalNavigation);
  await reviewerWindow.loadURL(origin);
}

if (app.requestSingleInstanceLock()) {
  app.on('second-instance', () => {
    if (reviewerWindow?.isMinimized()) reviewerWindow.restore();
    reviewerWindow?.focus();
  });
  app.on('window-all-closed', () => app.quit());
  app.on('before-quit', () => {
    quitting = true;
    server?.kill();
  });
  app.whenReady().then(startReviewer).catch(showStartupError);
} else {
  app.quit();
}
