const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const serverDir = path.resolve(__dirname, '..');
const prismaBin = require.resolve('prisma/build/index.js', { paths: [serverDir] });

const res = spawnSync(process.execPath, [prismaBin, 'generate'], {
  cwd: serverDir,
  encoding: 'utf8',
});

if (res.stdout) process.stdout.write(res.stdout);
if (res.stderr) process.stderr.write(res.stderr);

if (res.status === 0) {
  process.exit(0);
}

const combinedOutput = `${res.stdout || ''}\n${res.stderr || ''}`;
const generatedClientPath = path.join(
  serverDir,
  'node_modules/.prisma/client/index.js'
);
const engineDllPath = path.join(
  serverDir,
  'node_modules/.prisma/client/query_engine-windows.dll.node'
);

if (
  process.platform === 'win32' &&
  combinedOutput.includes('EPERM') &&
  combinedOutput.includes('query_engine-windows.dll.node') &&
  fs.existsSync(generatedClientPath) &&
  fs.existsSync(engineDllPath)
) {
  console.warn(
    '[prisma:generate] Windows DLL lock detected (likely running dev server); reusing existing Prisma Client binary.'
  );
  process.exit(0);
}

process.exit(res.status || 1);
