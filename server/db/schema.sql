-- =====================================================================
-- KITC — Kasturi IT Club / KITC Hackfest
-- MySQL 8 / MariaDB 10.4+ (XAMPP compatible). All tables are utf8mb4.
-- Dates are stored in UTC and rendered in the client's local timezone.
-- =====================================================================

CREATE TABLE IF NOT EXISTS users (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name            VARCHAR(120) NOT NULL,
  email           VARCHAR(190) NOT NULL,
  password_hash   VARCHAR(100) NOT NULL,
  role            ENUM('participant','judge','admin') NOT NULL DEFAULT 'participant',
  phone           VARCHAR(30) DEFAULT NULL,
  college         VARCHAR(160) DEFAULT NULL,
  avatar_url      VARCHAR(500) DEFAULT NULL,
  email_verified  TINYINT(1) NOT NULL DEFAULT 0,
  is_active       TINYINT(1) NOT NULL DEFAULT 1,
  opt_in_directory TINYINT(1) NOT NULL DEFAULT 0,
  refresh_version INT UNSIGNED NOT NULL DEFAULT 0,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS events (
  id               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  title            VARCHAR(180) NOT NULL,
  slug             VARCHAR(200) NOT NULL,
  summary          VARCHAR(300) DEFAULT NULL,
  description      MEDIUMTEXT,
  category         VARCHAR(40) NOT NULL DEFAULT 'workshop',
  cover_url        VARCHAR(500) DEFAULT NULL,
  start_at         DATETIME NOT NULL,
  end_at           DATETIME DEFAULT NULL,
  venue            VARCHAR(200) DEFAULT NULL,
  mode             ENUM('offline','online','hybrid') NOT NULL DEFAULT 'offline',
  registration_url VARCHAR(500) DEFAULT NULL,
  capacity         INT UNSIGNED DEFAULT NULL,
  status           ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  is_featured      TINYINT(1) NOT NULL DEFAULT 0,
  tags             LONGTEXT,
  created_by       BIGINT UNSIGNED DEFAULT NULL,
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_events_slug (slug),
  KEY idx_events_status_start (status, start_at),
  CONSTRAINT fk_events_author FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS hackathons (
  id                     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name                   VARCHAR(180) NOT NULL,
  slug                   VARCHAR(200) NOT NULL,
  tagline                VARCHAR(240) DEFAULT NULL,
  description            MEDIUMTEXT,
  theme                  VARCHAR(160) DEFAULT NULL,
  edition                VARCHAR(60) DEFAULT NULL,
  year                   SMALLINT UNSIGNED DEFAULT NULL,
  start_at               DATETIME NOT NULL,
  end_at                 DATETIME DEFAULT NULL,
  registration_opens_at  DATETIME DEFAULT NULL,
  registration_deadline  DATETIME DEFAULT NULL,
  submission_deadline    DATETIME DEFAULT NULL,
  venue                  VARCHAR(200) DEFAULT NULL,
  mode                   ENUM('offline','online','hybrid') NOT NULL DEFAULT 'offline',
  hero_url               VARCHAR(500) DEFAULT NULL,
  prize_pool             VARCHAR(120) DEFAULT NULL,
  prizes                 LONGTEXT,
  timeline               LONGTEXT,
  tracks                 LONGTEXT,
  rules                  LONGTEXT,
  faqs                   LONGTEXT,
  sponsors               LONGTEXT,
  min_team_size          TINYINT UNSIGNED NOT NULL DEFAULT 2,
  max_team_size          TINYINT UNSIGNED NOT NULL DEFAULT 4,
  registration_fee       INT UNSIGNED NOT NULL DEFAULT 0,
  registration_open      TINYINT(1) NOT NULL DEFAULT 1,
  status                 ENUM('draft','live','completed') NOT NULL DEFAULT 'draft',
  contact_email          VARCHAR(190) DEFAULT NULL,
  contact_phone          VARCHAR(30) DEFAULT NULL,
  created_at             DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at             DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_hackathons_slug (slug),
  KEY idx_hackathons_status_start (status, start_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS teams (
  id               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name             VARCHAR(120) NOT NULL,
  hackathon_id     BIGINT UNSIGNED NOT NULL,
  track            VARCHAR(120) NOT NULL,
  leader_id        BIGINT UNSIGNED NOT NULL,
  invite_code      CHAR(8) NOT NULL,
  status           ENUM('pending','approved','rejected','disqualified') NOT NULL DEFAULT 'pending',
  rejection_reason VARCHAR(300) DEFAULT NULL,
  table_no         VARCHAR(20) DEFAULT NULL,
  checked_in_at    DATETIME DEFAULT NULL,
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_teams_hack_name (hackathon_id, name),
  UNIQUE KEY uq_teams_invite (invite_code),
  KEY idx_teams_status (status),
  CONSTRAINT fk_teams_hackathon FOREIGN KEY (hackathon_id) REFERENCES hackathons (id) ON DELETE CASCADE,
  CONSTRAINT fk_teams_leader FOREIGN KEY (leader_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS team_members (
  id        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  team_id   BIGINT UNSIGNED NOT NULL,
  user_id   BIGINT UNSIGNED DEFAULT NULL,
  name      VARCHAR(120) NOT NULL,
  email     VARCHAR(190) NOT NULL,
  phone     VARCHAR(30) DEFAULT NULL,
  college   VARCHAR(160) DEFAULT NULL,
  is_leader TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_team_member_email (team_id, email),
  KEY idx_member_user (user_id),
  CONSTRAINT fk_members_team FOREIGN KEY (team_id) REFERENCES teams (id) ON DELETE CASCADE,
  CONSTRAINT fk_members_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS submissions (
  id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  team_id           BIGINT UNSIGNED NOT NULL,
  hackathon_id      BIGINT UNSIGNED NOT NULL,
  submitted_by      BIGINT UNSIGNED NOT NULL,
  project_name      VARCHAR(180) NOT NULL,
  tagline           VARCHAR(240) DEFAULT NULL,
  description       MEDIUMTEXT,
  problem_statement TEXT,
  tech_stack        LONGTEXT,
  repo_url          VARCHAR(500) DEFAULT NULL,
  demo_url          VARCHAR(500) DEFAULT NULL,
  video_url         VARCHAR(500) DEFAULT NULL,
  screenshot_url    VARCHAR(1000) DEFAULT NULL,
  ppt_url           VARCHAR(500) DEFAULT NULL,
  status            ENUM('draft','submitted','under_review','scored','disqualified') NOT NULL DEFAULT 'submitted',
  average_score     DECIMAL(5,2) DEFAULT NULL,
  rank_no           INT UNSIGNED DEFAULT NULL,
  submitted_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_submission_team (team_id),
  KEY idx_submissions_hack_status (hackathon_id, status),
  CONSTRAINT fk_submissions_team FOREIGN KEY (team_id) REFERENCES teams (id) ON DELETE CASCADE,
  CONSTRAINT fk_submissions_hackathon FOREIGN KEY (hackathon_id) REFERENCES hackathons (id) ON DELETE CASCADE,
  CONSTRAINT fk_submissions_user FOREIGN KEY (submitted_by) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS judges (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id      BIGINT UNSIGNED NOT NULL,
  hackathon_id BIGINT UNSIGNED NOT NULL,
  expertise    VARCHAR(200) DEFAULT NULL,
  bio          TEXT,
  organization VARCHAR(160) DEFAULT NULL,
  is_active    TINYINT(1) NOT NULL DEFAULT 1,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_judge_user_hack (user_id, hackathon_id),
  CONSTRAINT fk_judges_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_judges_hackathon FOREIGN KEY (hackathon_id) REFERENCES hackathons (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS scores (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  submission_id BIGINT UNSIGNED NOT NULL,
  judge_id      BIGINT UNSIGNED NOT NULL,
  hackathon_id  BIGINT UNSIGNED NOT NULL,
  innovation    TINYINT UNSIGNED NOT NULL DEFAULT 0,
  technical     TINYINT UNSIGNED NOT NULL DEFAULT 0,
  design        TINYINT UNSIGNED NOT NULL DEFAULT 0,
  impact        TINYINT UNSIGNED NOT NULL DEFAULT 0,
  presentation  TINYINT UNSIGNED NOT NULL DEFAULT 0,
  total         DECIMAL(5,2) NOT NULL DEFAULT 0,
  feedback      TEXT,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_score_submission_judge (submission_id, judge_id),
  CONSTRAINT fk_scores_submission FOREIGN KEY (submission_id) REFERENCES submissions (id) ON DELETE CASCADE,
  CONSTRAINT fk_scores_judge FOREIGN KEY (judge_id) REFERENCES judges (id) ON DELETE CASCADE,
  CONSTRAINT fk_scores_hackathon FOREIGN KEY (hackathon_id) REFERENCES hackathons (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS announcements (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  title        VARCHAR(200) NOT NULL,
  body         TEXT NOT NULL,
  category     VARCHAR(40) NOT NULL DEFAULT 'general',
  hackathon_id BIGINT UNSIGNED DEFAULT NULL,
  is_pinned    TINYINT(1) NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  author_id    BIGINT UNSIGNED DEFAULT NULL,
  published_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_ann_published (is_published, published_at),
  CONSTRAINT fk_ann_hackathon FOREIGN KEY (hackathon_id) REFERENCES hackathons (id) ON DELETE SET NULL,
  CONSTRAINT fk_ann_author FOREIGN KEY (author_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS contacts (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name          VARCHAR(120) NOT NULL,
  email         VARCHAR(190) NOT NULL,
  subject       VARCHAR(200) NOT NULL,
  message       TEXT NOT NULL,
  status        ENUM('new','read','replied') NOT NULL DEFAULT 'new',
  reply_message TEXT,
  replied_by    BIGINT UNSIGNED DEFAULT NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_contacts_status (status),
  CONSTRAINT fk_contacts_user FOREIGN KEY (replied_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS settings (
  id            TINYINT UNSIGNED NOT NULL DEFAULT 1,
  club_name     VARCHAR(160) NOT NULL DEFAULT 'KITC — Kasturi IT Club',
  tagline       VARCHAR(200) NOT NULL DEFAULT 'Code. Create. Conquer.',
  about         MEDIUMTEXT,
  mission       TEXT,
  email         VARCHAR(190) DEFAULT NULL,
  phone         VARCHAR(30) DEFAULT NULL,
  address       VARCHAR(240) DEFAULT NULL,
  socials       LONGTEXT,
  stats         LONGTEXT,
  hero_image    VARCHAR(500) DEFAULT NULL,
  -- Club homepage content
  hero_title    VARCHAR(200) DEFAULT NULL,
  hero_subtitle VARCHAR(600) DEFAULT NULL,
  achievers     LONGTEXT,
  moments       LONGTEXT,
  wings         LONGTEXT,
  team          LONGTEXT,
  projects      LONGTEXT,
  packages      LONGTEXT,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Anonymous page visits for the admin analytics dashboard
CREATE TABLE IF NOT EXISTS page_views (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  path       VARCHAR(300) DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_page_views_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Feedback from the site widget
CREATE TABLE IF NOT EXISTS feedback (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  rating     VARCHAR(60) DEFAULT NULL,
  message    TEXT NOT NULL,
  page       VARCHAR(300) DEFAULT NULL,
  status     VARCHAR(20) NOT NULL DEFAULT 'new',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_feedback_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- In-app workshop registration (attendee lists, capacity, check-in)
CREATE TABLE IF NOT EXISTS event_registrations (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  event_id      BIGINT UNSIGNED NOT NULL,
  user_id       BIGINT UNSIGNED DEFAULT NULL,
  name          VARCHAR(120) NOT NULL,
  email         VARCHAR(190) NOT NULL,
  phone         VARCHAR(30) DEFAULT NULL,
  college       VARCHAR(160) DEFAULT NULL,
  status        VARCHAR(20) NOT NULL DEFAULT 'confirmed',
  checked_in_at DATETIME DEFAULT NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_event_registration_email (event_id, email),
  KEY idx_event_regs_event (event_id),
  CONSTRAINT fk_event_regs_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE,
  CONSTRAINT fk_event_regs_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Newsletter subscribers
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  unsubscribed_at TIMESTAMP NULL DEFAULT NULL,
  INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
