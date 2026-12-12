const { spawn } = require('child_process');
const path = require('path');

const serverDir = path.join(__dirname, 'server');
const clientDir = path.join(__dirname, 'client');
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const startProcess = (name, cwd, args) => {
  const child = spawn(npmCmd, args, {
    cwd,
    stdio: 'inherit',
    shell: true,
  });

  child.on('error', (err) => {
    console.error(`[${name}] Failed to start:`, err.message);
  });

  child.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      console.error(`[${name}] Exited with code ${code}`);
    }
  });

  return child;
};

console.log('Starting EventEase Backend (port 5000) and Frontend (port 5173)...');
const serverProc = startProcess('server', serverDir, ['run', 'dev']);
const clientProc = startProcess('client', clientDir, ['run', 'dev']);

const shutdown = () => {
  serverProc.kill();
  clientProc.kill();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
