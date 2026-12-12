import 'dotenv/config';
import app from './app.js';
import { connectDB, closeDB } from './config/db.js';
import PageView from './models/PageView.js';
import EventRegistration from './models/EventRegistration.js';
import Feedback from './models/Feedback.js';
import { startBackupSchedule } from './utils/backup.js';

// An empty or "0" PORT must not make the API listen on a random port.
const PORT = Number(process.env.PORT) || 5000;

const required = ['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`[boot] Missing required environment variables: ${missing.join(', ')}`);
  console.error('[boot] Copy server/.env.example to server/.env and set them.');
  process.exit(1);
}

const start = async () => {
  try {
    await connectDB();
    // Older databases may not have this table yet; create it without a reset.
    await PageView.ensureTable();
    await EventRegistration.ensureTable();
    await Feedback.ensureTable();
  } catch (err) {
    console.error('[boot] Could not connect to the database:', err.message);
    console.error('[boot] Check DB_* values in server/.env and that MySQL is running (XAMPP → Start MySQL).');
    process.exit(1);
  }

  const server = app.listen(PORT, () => {
    console.log(`[boot] KITC API listening on http://localhost:${PORT}/api`);
  });

  // A mysqldump copy of the database shortly after boot, then daily.
  startBackupSchedule();

  const shutdown = async (signal) => {
    console.log(`\n[shutdown] ${signal} received, closing…`);
    server.close(async () => {
      await closeDB();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

process.on('unhandledRejection', (reason) => {
  console.error('[unhandledRejection]', reason);
});
process.on('uncaughtException', (err) => {
  console.error('[uncaughtException]', err);
});

start();

export default app;
