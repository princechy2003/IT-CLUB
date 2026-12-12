/**
 * Manual database backup: `npm run db:backup`.
 *
 * SQLite deploys copy the database file; MySQL deploys use mysqldump.
 * server.js also runs this on a daily schedule, so a manual run is optional.
 */
import 'dotenv/config';
import { runBackup, backupDir } from '../utils/backup.js';

try {
  const { file, size } = await runBackup();
  console.log(`[backup] wrote ${file} (${(size / 1024).toFixed(1)} kB)`);
  console.log(`[backup] folder: ${backupDir()}`);
} catch (error) {
  console.error('[backup] failed:', error.message);
  process.exit(1);
}
