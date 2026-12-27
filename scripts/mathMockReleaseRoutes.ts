import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import type { Express, Request } from 'express';
import { isLoopbackHost, isLoopbackRemote, sameOrigin } from '../src/domain/runtime/requestSafety';

export function installMathMockReleaseRoutes(app: Express, invalidateClient: () => void) {
  const script = resolve('scripts/mathMockRelease.ts');
  const base = '/api/math-mock-release';
  const localRequest = (req: Request) => isLoopbackRemote(req.socket.remoteAddress) && isLoopbackHost(req.get('host'));
  app.get(base + '/status', (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!localRequest(req)) return res.sendStatus(403);
    res.json({ available: true });
  });

  for (const mode of ['preview', 'approve', 'history', 'reactivate'] as const) {
    app.post(base + '/' + mode, (req, res) => {
      res.set('Cache-Control', 'no-store');
      const origin = req.get('origin');
      if (!localRequest(req) || !origin || !sameOrigin(origin, req.get('host')) || !req.is('application/json')) {
        return res.status(403).json({ error: 'Use the release screen on the local maintainer server.' });
      }
      const child = execFile(process.execPath, ['--import', 'tsx', script, 'screen-' + mode], {
        timeout: 90_000, maxBuffer: 256_000, windowsHide: true,
      }, (error, stdout) => {
        try {
          const result = JSON.parse(stdout);
          if (error || result.error) {
            return res.status(400).json({ error: result.error || 'The release check failed.' });
          }
          if (mode === 'approve' || mode === 'reactivate') invalidateClient();
          return res.json(result);
        } catch {
          return res.status(500).json({ error: 'The release process did not return a result. Check the workspace registry before retrying.' });
        }
      });
      child.stdin?.on('error', () => { /* The process callback handles an early exit. */ });
      child.stdin?.end(JSON.stringify(req.body ?? null));
    });
  }
}
