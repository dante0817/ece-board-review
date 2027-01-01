import { spawnSync } from 'node:child_process';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Arch, Platform, build as packageDesktop } from 'electron-builder';
import { build as bundleServer } from '../node_modules/esbuild/lib/main.js';

const desktopDir = import.meta.dirname;
const root = path.dirname(desktopDir);
const appDir = path.join(root, 'build', 'windows-app');
const outputDir = path.join(root, 'build', 'windows-installer');
const { name, version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const productName = 'TopNotch ECE Board Reviewer';

await mkdir(appDir, { recursive: true });
const web = spawnSync(process.execPath, [
  'node_modules/vite/bin/vite.js', 'build', '--outDir', path.join(appDir, 'dist'), '--emptyOutDir',
], {
  cwd: root,
  env: { ...process.env, VITE_NATIVE_APP: 'false', VITE_PWA_BUILD: 'false' },
  stdio: 'inherit',
});
if (web.error) throw web.error;
if (web.status !== 0) throw new Error(`The production web build exited with ${web.status}.`);

await bundleServer({
  absWorkingDir: root,
  entryPoints: ['server.ts'],
  outfile: path.join(appDir, 'server.cjs'),
  bundle: true,
  platform: 'node',
  format: 'cjs',
  define: { 'process.env.NODE_ENV': '"production"' },
});
await copyFile(path.join(desktopDir, 'main.cjs'), path.join(appDir, 'main.cjs'));
await writeFile(path.join(appDir, 'package.json'), JSON.stringify({
  name, version, productName, description: 'Electronics Engineering board exam reviewer', main: 'main.cjs',
}, null, 2));

await packageDesktop({
  projectDir: desktopDir,
  targets: Platform.WINDOWS.createTarget('nsis', Arch.x64),
  config: {
    appId: 'ph.topnotch.eceboardreviewer',
    productName,
    electronVersion: '45.8.3',
    directories: { app: appDir, output: outputDir },
    // The server is already bundled, so there are no runtime npm packages to collect.
    beforeBuild: async () => false,
    files: ['main.cjs'],
    extraResources: [{ from: appDir, to: 'reviewer', filter: ['server.cjs', 'dist/**/*'] }],
    win: {
      icon: path.join(root, 'public', 'icons', 'mobile', 'icon-512.png'),
      artifactName: 'TopNotch-ECE-Board-Reviewer-${version}-Windows-${arch}-Setup.${ext}',
    },
    nsis: { oneClick: false, perMachine: false, allowElevation: false, allowToChangeInstallationDirectory: true },
  },
});
