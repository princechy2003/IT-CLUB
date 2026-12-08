/**
 * Nightly/manual MySQL backup: `npm run db:backup`.
 * Writes server/backups/kitc-<timestamp>.sql using mysqldump (must be on PATH).
 */
import 'dotenv/config';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';

const dir = path.resolve(process.cwd(), 'backups');
await fs.mkdir(dir, { recursive: true });

const file = path.join(dir, `kitc-${new Date().toISOString().replace(/[:.]/g, '-')}.sql`);
const handle = await fs.open(file, 'w');

const args = [
  `--host=${process.env.DB_HOST || '127.0.0.1'}`,
  `--port=${process.env.DB_PORT || 3306}`,
  `--user=${process.env.DB_USER || 'root'}`,
  '--single-transaction',
  '--routines',
  '--no-tablespaces',
  process.env.DB_NAME || 'kitc_hackfest',
];

const child = spawn('mysqldump', args, {
  env: { ...process.env, MYSQL_PWD: process.env.DB_PASSWORD || '' },
  stdio: ['ignore', handle.fd, 'inherit'],
});

child.on('error', async (error) => {
  await handle.close();
  console.error('[backup] could not run mysqldump:', error.message);
  process.exit(1);
});

child.on('close', async (code) => {
  await handle.close();
  if (code !== 0) {
    console.error(`[backup] mysqldump exited with ${code}`);
    process.exit(code || 1);
  }
  const { size } = await fs.stat(file);
  console.log(`[backup] wrote ${file} (${(size / 1024).toFixed(1)} kB)`);
});
