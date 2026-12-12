-- =====================================================================
-- KITC — Kasturi IT Club / KITC Hackfest
-- SQLite schema, used when no MySQL server is available (single-process
-- deploys). Same tables and columns as schema.sql.
-- Dates are stored as UTC text: YYYY-MM-DD HH:MM:SS.
-- =====================================================================

CREATE TABLE IF NOT EXISTS users (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  name             TEXT NOT NULL,
  email            TEXT NOT NULL UNIQUE,
  password_hash    TEXT NOT NULL,
  role             TEXT NOT NULL DEFAULT 'participant',
  phone            TEXT,
  college          TEXT,
  avatar_url       TEXT,
  email_verified   INTEGER NOT NULL DEFAULT 0,
  is_active        INTEGER NOT NULL DEFAULT 1,
  opt_in_directory INTEGER NOT NULL DEFAULT 0,
  refresh_version  INTEGER NOT NULL DEFAULT 0,
  created_at       TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);

CREATE TABLE IF NOT EXISTS events (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  title            TEXT NOT NULL,
  slug             TEXT NOT NULL UNIQUE,
  summary          TEXT,
  description      TEXT,
  category         TEXT NOT NULL DEFAULT 'workshop',
  cover_url        TEXT,
  start_at         TEXT NOT NULL,
  end_at           TEXT,
  venue            TEXT,
  mode             TEXT NOT NULL DEFAULT 'offline',
  registration_url TEXT,
  capacity         INTEGER,
  status           TEXT NOT NULL DEFAULT 'draft',
  is_featured      INTEGER NOT NULL DEFAULT 0,
  tags             TEXT,
  created_by       INTEGER REFERENCES users (id) ON DELETE SET NULL,
  created_at       TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_events_status_start ON events (status, start_at);

CREATE TABLE IF NOT EXISTS hackathons (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  name                  TEXT NOT NULL,
  slug                  TEXT NOT NULL UNIQUE,
  tagline               TEXT,
  description           TEXT,
  theme                 TEXT,
  edition               TEXT,
  year                  INTEGER,
  start_at              TEXT NOT NULL,
  end_at                TEXT,
  registration_opens_at TEXT,
  registration_deadline TEXT,
  submission_deadline   TEXT,
  venue                 TEXT,
  mode                  TEXT NOT NULL DEFAULT 'offline',
  hero_url              TEXT,
  prize_pool            TEXT,
  prizes                TEXT,
  timeline              TEXT,
  tracks                TEXT,
  rules                 TEXT,
  faqs                  TEXT,
  sponsors              TEXT,
  min_team_size         INTEGER NOT NULL DEFAULT 2,
  max_team_size         INTEGER NOT NULL DEFAULT 4,
  registration_fee      INTEGER NOT NULL DEFAULT 0,
  registration_open     INTEGER NOT NULL DEFAULT 1,
  status                TEXT NOT NULL DEFAULT 'draft',
  contact_email         TEXT,
  contact_phone         TEXT,
  created_at            TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at            TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_hackathons_status_start ON hackathons (status, start_at);

CREATE TABLE IF NOT EXISTS teams (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  name             TEXT NOT NULL,
  hackathon_id     INTEGER NOT NULL REFERENCES hackathons (id) ON DELETE CASCADE,
  track            TEXT NOT NULL,
  leader_id        INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  invite_code      TEXT NOT NULL UNIQUE,
  status           TEXT NOT NULL DEFAULT 'pending',
  rejection_reason TEXT,
  table_no         TEXT,
  checked_in_at    TEXT,
  created_at       TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (hackathon_id, name)
);
CREATE INDEX IF NOT EXISTS idx_teams_status ON teams (status);

CREATE TABLE IF NOT EXISTS team_members (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id    INTEGER NOT NULL REFERENCES teams (id) ON DELETE CASCADE,
  user_id    INTEGER REFERENCES users (id) ON DELETE SET NULL,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  phone      TEXT,
  college    TEXT,
  is_leader  INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (team_id, email)
);
CREATE INDEX IF NOT EXISTS idx_member_user ON team_members (user_id);

CREATE TABLE IF NOT EXISTS submissions (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id        INTEGER NOT NULL UNIQUE REFERENCES teams (id) ON DELETE CASCADE,
  hackathon_id   INTEGER NOT NULL REFERENCES hackathons (id) ON DELETE CASCADE,
  submitted_by   INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  project_name   TEXT NOT NULL,
  tagline        TEXT,
  description    TEXT,
  problem_statement TEXT,
  tech_stack     TEXT,
  repo_url       TEXT,
  demo_url       TEXT,
  video_url      TEXT,
  screenshot_url TEXT,
  ppt_url        TEXT,
  status         TEXT NOT NULL DEFAULT 'submitted',
  average_score  REAL,
  rank_no        INTEGER,
  submitted_at   TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at     TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_submissions_hack_status ON submissions (hackathon_id, status);

CREATE TABLE IF NOT EXISTS judges (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  hackathon_id INTEGER NOT NULL REFERENCES hackathons (id) ON DELETE CASCADE,
  expertise    TEXT,
  bio          TEXT,
  organization TEXT,
  is_active    INTEGER NOT NULL DEFAULT 1,
  created_at   TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, hackathon_id)
);

CREATE TABLE IF NOT EXISTS scores (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  submission_id INTEGER NOT NULL REFERENCES submissions (id) ON DELETE CASCADE,
  judge_id      INTEGER NOT NULL REFERENCES judges (id) ON DELETE CASCADE,
  hackathon_id  INTEGER NOT NULL REFERENCES hackathons (id) ON DELETE CASCADE,
  innovation    INTEGER NOT NULL DEFAULT 0,
  technical     INTEGER NOT NULL DEFAULT 0,
  design        INTEGER NOT NULL DEFAULT 0,
  impact        INTEGER NOT NULL DEFAULT 0,
  presentation  INTEGER NOT NULL DEFAULT 0,
  total         REAL NOT NULL DEFAULT 0,
  feedback      TEXT,
  created_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (submission_id, judge_id)
);

CREATE TABLE IF NOT EXISTS announcements (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  title        TEXT NOT NULL,
  body         TEXT NOT NULL,
  category     TEXT NOT NULL DEFAULT 'general',
  hackathon_id INTEGER REFERENCES hackathons (id) ON DELETE SET NULL,
  is_pinned    INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1,
  author_id    INTEGER REFERENCES users (id) ON DELETE SET NULL,
  published_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at   TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_ann_published ON announcements (is_published, published_at);

CREATE TABLE IF NOT EXISTS contacts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL,
  subject       TEXT NOT NULL,
  message       TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'new',
  reply_message TEXT,
  replied_by    INTEGER REFERENCES users (id) ON DELETE SET NULL,
  created_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_contacts_status ON contacts (status);

CREATE TABLE IF NOT EXISTS settings (
  id            INTEGER PRIMARY KEY DEFAULT 1,
  club_name     TEXT NOT NULL DEFAULT 'KITC — Kasturi IT Club',
  tagline       TEXT NOT NULL DEFAULT 'Code. Create. Conquer.',
  about         TEXT,
  mission       TEXT,
  email         TEXT,
  phone         TEXT,
  address       TEXT,
  socials       TEXT,
  stats         TEXT,
  hero_image    TEXT,
  hero_title    TEXT,
  hero_subtitle TEXT,
  achievers     TEXT,
  moments       TEXT,
  wings         TEXT,
  team          TEXT,
  projects      TEXT,
  packages      TEXT,
  updated_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS page_views (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  path       TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_page_views_created ON page_views (created_at);

CREATE TABLE IF NOT EXISTS feedback (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  rating     TEXT,
  message    TEXT NOT NULL,
  page       TEXT,
  status     TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_feedback_created ON feedback (created_at);

CREATE TABLE IF NOT EXISTS event_registrations (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id      INTEGER NOT NULL REFERENCES events (id) ON DELETE CASCADE,
  user_id       INTEGER REFERENCES users (id) ON DELETE SET NULL,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL,
  phone         TEXT,
  college       TEXT,
  status        TEXT NOT NULL DEFAULT 'confirmed',
  checked_in_at TEXT,
  created_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (event_id, email)
);
CREATE INDEX IF NOT EXISTS idx_event_regs_event ON event_registrations (event_id);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  email           TEXT NOT NULL UNIQUE,
  subscribed_at   TEXT DEFAULT CURRENT_TIMESTAMP,
  unsubscribed_at TEXT
);

-- MySQL's "ON UPDATE CURRENT_TIMESTAMP" has no SQLite equivalent.
CREATE TRIGGER IF NOT EXISTS trg_users_updated AFTER UPDATE ON users
BEGIN UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS trg_events_updated AFTER UPDATE ON events
BEGIN UPDATE events SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS trg_hackathons_updated AFTER UPDATE ON hackathons
BEGIN UPDATE hackathons SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS trg_teams_updated AFTER UPDATE ON teams
BEGIN UPDATE teams SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS trg_submissions_updated AFTER UPDATE ON submissions
BEGIN UPDATE submissions SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS trg_judges_updated AFTER UPDATE ON judges
BEGIN UPDATE judges SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS trg_scores_updated AFTER UPDATE ON scores
BEGIN UPDATE scores SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS trg_announcements_updated AFTER UPDATE ON announcements
BEGIN UPDATE announcements SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS trg_contacts_updated AFTER UPDATE ON contacts
BEGIN UPDATE contacts SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS trg_settings_updated AFTER UPDATE ON settings
BEGIN UPDATE settings SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id; END;
