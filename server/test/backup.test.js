import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { backupName, pruneBackups } from '../utils/backup.js';

test('backup names sort by date', () => {
  const older = backupName(new Date('2026-01-02T03:04:05.000Z'));
  const newer = backupName(new Date('2026-02-03T04:05:06.000Z'));
  assert.match(older, /^kitc-2026-01-02T03-04-05-000Z\.(sqlite|sql)$/);
  assert.ok(newer > older);
});

test('prune keeps the newest files and ignores other files', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'kitc-backup-test-'));
  const names = [
    'kitc-2026-01-01T00-00-00-000Z.sqlite',
    'kitc-2026-01-02T00-00-00-000Z.sqlite',
    'kitc-2026-01-03T00-00-00-000Z.sqlite',
    'notes.txt',
  ];
  for (const name of names) await fs.writeFile(path.join(dir, name), 'x');

  const kept = await pruneBackups(dir, 2);
  assert.equal(kept.length, 2);
  assert.ok(kept[0].endsWith('2026-01-03T00-00-00-000Z.sqlite'));
  assert.ok(kept[1].endsWith('2026-01-02T00-00-00-000Z.sqlite'));

  const left = (await fs.readdir(dir)).sort();
  assert.deepEqual(left, [
    'kitc-2026-01-02T00-00-00-000Z.sqlite',
    'kitc-2026-01-03T00-00-00-000Z.sqlite',
    'notes.txt',
  ]);

  await fs.rm(dir, { recursive: true, force: true });
});
