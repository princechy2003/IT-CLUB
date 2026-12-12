import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { isSqlite, sqliteFile } from '../config/db.js';

/**
 * Repeatable database backup.
 *
 * - SQLite deploy: copies the live database file (and removes pause for WAL).
 * - MySQL: runs mysqldump, as before.
 *
 * `runBackup` is safe to call by hand (`npm run db:backup`) and from the
 * in-process schedule that server.js starts.
 */

export const backupDir = () =>
  process.env.BACKUP_DIR ||
  path.resolve(process.env.DATA_DIR || path.resolve(process.cwd(), 'data'), 'backups');

export const backupName = (date = new Date()) => {
  const stamp = date.toISOString().replace(/[:.]/g, '-');
  return isSqlite() ? `kitc-${stamp}.sqlite` : `kitc-${stamp}.sql`;
};

/** Keep the newest `keep` files, delete older ones. Returns the kept paths. */
export const pruneBackups = async (dir, keep = 14) => {
  let names = [];
  try {
    names = await fs.readdir(dir);
  } catch {
    return [];
  }

  const files = names
    .filter((name) => /^kitc-.*\.(sqlite|sql)$/.test(name))
    .sort()
    .reverse();

  const kept = files.slice(0, keep);
  for (const name of files.slice(keep)) {
    await fs.unlink(path.join(dir, name)).catch(() => {});
  }
  return kept.map((name) => path.join(dir, name));
};

const copySqlite = async (target) => {
  const source = sqliteFile();
  if (!(await fs.stat(source).catch(() => null))) {
    throw new Error(`SQLite database not found at ${source}`);
  }
  await fs.copyFile(source, target);
  return target;
};

const dumpMysql = (file) =>
  new Promise((resolve, reject) => {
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
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    const out = [];
    let stderr = '';
    child.stdout.on('data', (chunk) => out.push(chunk));
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    child.on('error', (error) => reject(new Error(`could not run mysqldump: ${error.message}`)));
    child.on('close', async (code) => {
      if (code !== 0) {
        reject(new Error(`mysqldump exited with ${code}: ${stderr.trim()}`));
        return;
      }
      await fs.writeFile(file, Buffer.concat(out));
      resolve(file);
    });
  });

/** Write one backup and prune the folder. Returns the new file path. */
export const runBackup = async ({ now = new Date(), keep } = {}) => {
  const dir = backupDir();
  await fs.mkdir(dir, { recursive: true });

  const file = path.join(dir, backupName(now));
  if (isSqlite()) await copySqlite(file);
  else await dumpMysql(file);

  const retention = Number(keep ?? process.env.BACKUP_KEEP ?? 14) || 14;
  await pruneBackups(dir, retention);

  const { size } = await fs.stat(file);
  return { file, size };
};

/**
 * Start the daily backup loop. The first copy runs shortly after boot, then
 * once every BACKUP_INTERVAL_HOURS (default 24).
 */
export const startBackupSchedule = (log = console) => {
  if (process.env.BACKUP_DISABLED === '1') {
    log.log('[backup] schedule disabled by BACKUP_DISABLED');
    return null;
  }

  const hours = Number(process.env.BACKUP_INTERVAL_HOURS || 24) || 24;
  const everyMs = hours * 60 * 60 * 1000;

  const tick = async () => {
    try {
      const { file, size } = await runBackup();
      log.log(`[backup] wrote ${file} (${(size / 1024).toFixed(1)} kB)`);
    } catch (error) {
      log.warn(`[backup] failed: ${error.message}`);
    }
  };

  const first = setTimeout(() => {
    tick();
    const interval = setInterval(tick, everyMs);
    if (typeof interval.unref === 'function') interval.unref();
  }, 15000);
  if (typeof first.unref === 'function') first.unref();

  return { everyMs, tick };
};
