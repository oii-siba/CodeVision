import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

const viteProc = spawn(process.execPath, [path.join(ROOT_DIR, 'node_modules/vite/bin/vite.js')], {
  cwd: ROOT_DIR,
  stdio: 'inherit',
  env: process.env,
});

function shutdown() {
  if (viteProc && viteProc.exitCode === null) viteProc.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
viteProc.on('exit', (code) => process.exit(code ?? 0));
