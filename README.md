# KITC — Kasturi IT Club & KITC Hackfest

A production-ready, database-driven website for **KITC — Kasturi IT Club** (Kasturi College, Itahari, Nepal)
and its flagship hackathon **KITC Hackfest**.

Everything on the public site — the hackathon name, dates, prizes, timeline, tracks, rules, FAQs, sponsors,
events, announcements, leaderboard and club copy — is stored in MySQL and managed from the admin dashboard.

> **Database:** this build uses **MySQL 8 / MariaDB (XAMPP compatible)** with `mysql2` + raw parameterised SQL,
> as requested. All data is relational and normalised (see `server/db/schema.sql`).

---

## Contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Project structure](#project-structure)
4. [Quick start (XAMPP)](#quick-start-xampp)
5. [Environment variables](#environment-variables)
6. [Seeded accounts](#seeded-accounts)
7. [Roles & flows](#roles--flows)
8. [Admin dashboard](#admin-dashboard)
9. [API reference](#api-reference)
10. [Scoring model](#scoring-model)
11. [Deployment](#deployment)
12. [Security notes](#security-notes)
13. [Troubleshooting](#troubleshooting)

---

## Features

**Public website**
- **Club home page** (`/`) for the KITC — Kasturi IT Club: editable hero headline, a rotating student spotlight built from the club's best students, club stats, an **event wings** grid (Hackfest, Graphic Design Jam, Code Sprint, Build Bootcamp — each with its own colour, badge and link), student achievers, an about strip, upcoming programs, the hackathon band, a “Life at KITC” moments gallery, testimonials, notices and a join CTA. All of it is editable from **Admin → Site settings**.
- Hero extras on the club home: a **“start in three clicks”** launcher (wing → Hackfest → club), club stats that count up on scroll and a live countdown to the next hackathon.
- **Site-wide quick search** — press `⌘K` / `Ctrl+K` (or the Search button in the navbar) to jump to any page or action.
- **Team page** (`/team`): the organising team, their roles, programmes, bios and social links, plus how the club is structured. Managed from **Admin → Site settings → Organising team**.
- **Projects page** (`/projects`): a showcase of what members have built, with tech stacks, team credits and demo/repo links. The first three also appear as a “Built at KITC” strip on the home page. Managed from **Admin → Site settings → Member projects**.
- **Programs page** (`/programs`): the program desk of the club — the four things KITC runs, upcoming events and the hackathon spotlight.
- About page (mission, values, club story) driven by site settings.
- Events calendar with category / mode / search filters and event detail pages.
- In-app workshop registration: name, email, college, seat limits, confirmation email and a waiting message when full.
- Dedicated hackathon page: hero with countdown, tracks, timeline, prizes, rules, FAQs, sponsors, announcements.
- Team registration with invite codes and teammate roster.
- Public leaderboard (average judge score, podium + ranking table).
- Contact form that stores messages and emails the club inbox.
- Custom 404, responsive dark UI, Framer Motion transitions.

**Participant dashboard**
- Team overview, roster management (add/remove members, regenerate invite code), approval status.
- Project submission with tech stack, repo/demo/video links and up to three screenshot uploads.
- Deadline awareness and edit-before-deadline support.

**Judge dashboard**
- Assigned scoring queue, per-project score form (5 criteria × 10 points), feedback, edit own scores.

**Admin dashboard**
- Overview stats, pending team approvals, judging progress, team status breakdown.
- Full CRUD for hackathons (including next editions), events, teams, judges, announcements, users.
- Hackathon editor with structured arrays: prizes, timeline, tracks, rules, FAQs, sponsors.
- Submission review with all judge scores, disqualification and status changes.
- Contact inbox with email replies, site settings editor, image uploads.
- **Event-day operations**: CSV exports (teams, participants, submissions, event attendees), team and attendee check-in and printable participation certificates at `/certificate/:inviteCode`.
- **Feedback inbox** at Admin → Feedback: every widget answer is stored in the database, not the console.
- **Newsletter** at Admin → Newsletter: subscriber list, CSV export, email preview, test send, campaign send and unsubscribe links.
- **Analytics** at Admin → Analytics: visits, signups and teams per day, most visited pages and event interest.

See [`next-step.md`](next-step.md) for the ranked roadmap, and `file.sql` for a complete importable dump of the database (schema + demo data).

**Platform**
- JWT access tokens (15 min) + rotating httpOnly refresh tokens (7 days, `refresh_version` revocation).
- bcrypt password hashing, Zod validation on every write, Helmet, CORS allow-list, rate limiting, Morgan logging.
- Cloudinary uploads when configured, automatic local-disk fallback otherwise.
- Nodemailer for welcome, team registration, submission and contact emails (console transport when SMTP is absent).

---

## Tech stack

| Layer | Used |
|---|---|
| Frontend | React 18, Vite, TailwindCSS, React Router v6, Axios, Framer Motion, React Hook Form + Zod |
| Backend | Node.js 20+, Express 4, `mysql2/promise` (pool, prepared statements), Zod |
| Database | MySQL 8 / MariaDB 10.4+ (XAMPP works out of the box) |
| Auth | JWT (access + refresh) with bcrypt |
| Uploads | Multer (memory) → Cloudinary or `server/uploads` |
| Email | Nodemailer (Gmail SMTP, Resend-compatible SMTP) |
| Hardening | Helmet, CORS, express-rate-limit, morgan, cookie-parser, dotenv |

---

## Project structure

```
kitc-hackfest/
├── client/                          # React + Vite
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       │   ├── layout/              # Navbar, Footer, DashboardShell, ProtectedRoute, Section
│       │   ├── ui/                  # Button, Input, Card, Badge, Modal, Toast, Avatar, Feedback
│       │   ├── events/              # EventCard, EventFilter, Countdown
│       │   ├── hackathon/           # HeroBanner, Timeline, PrizeCard, TeamForm, FaqAccordion
│       │   ├── admin/               # HackathonForm
│       │   └── AnnouncementList.jsx
│       ├── context/                 # AuthContext, HackathonContext
│       ├── hooks/                   # useAuth, useHackathon, useFetch, useCountdown
│       ├── pages/
│       │   ├── public/              # Home (club), Programs, About, Events, EventDetail, Hackfest,
│       │   │                        # Register, Leaderboard, Contact, Login, Signup, NotFound
│       │   ├── participant/         # Dashboard, MyTeam, SubmitProject
│       │   ├── judge/               # Scoring
│       │   └── admin/               # Login, Dashboard, Hackathon, Events, Teams, Submissions,
│       │                            # Judges, Leaderboard, Announcements, Messages, Users, Settings
│       ├── services/                # api, authApi, eventApi, hackApi, teamApi, adminApi
│       ├── utils/                   # constants, formatters, validators, cn
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css
│
├── server/
│   ├── config/                      # db.js (MySQL pool), cloudinary.js, mailer.js
│   ├── db/                          # schema.sql, migrate.js, seed.js
│   ├── models/                      # User, Event, Hackathon, Team, Submission, Judge, Score,
│   │                                # Announcement, Contact, Setting (SQL data-access modules)
│   ├── controllers/                 # auth, event, hack, team, submission, judge, admin, content
│   ├── routes/                      # auth, event, hack, team, submission, judge, admin, content
│   ├── middleware/                  # auth, role, validate, upload, errorHandler
│   ├── utils/                       # generateToken, sendEmail, ApiError, helpers
│   ├── validators/                  # Zod schemas
│   ├── app.js
│   ├── server.js
│   └── .env.example
└── README.md
```

---

## Quick start (XAMPP)

### 1. Requirements
- Node.js **20+**
- XAMPP with **MySQL running** (Control Panel → Start MySQL)
- npm

### 2. Backend

```bash
cd server
cp .env.example .env      # then edit if your MySQL credentials differ
npm install
npm run db:migrate        # creates the database + all tables
npm run db:seed           # demo content, admin, judges, teams, scores
npm run dev               # http://localhost:5000/api
```

If you want a clean rebuild at any time:

```bash
npm run db:reset          # drop → migrate → seed
```

**XAMPP defaults** (already in `.env.example`): `DB_HOST=127.0.0.1`, `DB_PORT=3306`,
`DB_USER=root`, `DB_PASSWORD=` (empty), `DB_NAME=kitc_hackfest`.

> Using a non-XAMPP MySQL on another port (e.g. `3307`)? Set `DB_PORT` accordingly.

### 3. Frontend

```bash
cd client
cp .env.example .env      # optional in development (the Vite proxy handles /api)
npm install
npm run dev               # http://localhost:5173
```

The Vite dev server proxies `/api` → `http://localhost:5000`, so no CORS setup is needed locally.

### 4. Open the site

| URL | What |
|---|---|
| http://localhost:5173 | Public website |
| http://localhost:5173/admin/login | Admin console |
| http://localhost:5173/login | Participant / judge login |

---

## Environment variables

`server/.env`

| Key | Purpose |
|---|---|
| `PORT` | API port (default 5000) |
| `CLIENT_URL` | Comma-separated allowed origins for CORS + email links |
| `API_URL` | Public base URL of the API, used to build local upload URLs |
| `DB_HOST` `DB_PORT` `DB_USER` `DB_PASSWORD` `DB_NAME` | MySQL connection |
| `DB_CONNECTION_LIMIT` | Pool size (default 10) |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | **Required.** Use long random strings in production |
| `JWT_ACCESS_EXPIRES` / `JWT_REFRESH_EXPIRES` | Token lifetimes (default `15m` / `7d`) |
| `SMTP_HOST` `SMTP_PORT` `SMTP_USER` `SMTP_PASS` `MAIL_FROM` | Email delivery (optional; logs to console when unset) |
| `CLOUDINARY_CLOUD_NAME` `CLOUDINARY_API_KEY` `CLOUDINARY_API_SECRET` | Image hosting (optional; local disk fallback) |
| `SEED_ADMIN_NAME` `SEED_ADMIN_EMAIL` `SEED_ADMIN_PASSWORD` | Credentials created by `npm run db:seed` |
| `CONTACT_INBOX` | Optional override for the contact-form recipient |
| `DATA_DIR` | Folder that holds `kitc.sqlite` and the `backups/` folder on SQLite deploys |
| `BACKUP_DIR` | Optional backup folder (default `DATA_DIR/backups`) |
| `BACKUP_KEEP` | Number of backups to keep (default 14) |
| `BACKUP_INTERVAL_HOURS` | Daily backup interval (default 24); `BACKUP_DISABLED=1` turns it off |
| `NEWSLETTER_SECRET` | Optional secret for unsubscribe links (falls back to the JWT secret) |

`client/.env`

| Key | Purpose |
|---|---|
| `VITE_API_URL` | API base URL. Leave empty locally (proxy); set to `https://api.yourdomain.com/api` in production |
| `VITE_PROXY_TARGET` | Optional dev proxy target (default `http://localhost:5000`) |

---

## Seeded accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@kitc.local` | `Admin@12345` |
| Judge | `sujata.judge@kitc.local` | `Judge@123` |
| Judge | `bikash.judge@kitc.local` | `Judge@123` |
| Judge | `anisha.judge@kitc.local` | `Judge@123` |
| Participant | `aayush@student.local` | `Student@123` |
| Participant | `priya@student.local` | `Student@123` |

Seeded content includes the KITC Hackfest edition (tracks, prizes, timeline, rules, FAQs, sponsors),
five events, three teams with scored submissions, announcements and one contact message.

> Change the admin password (or `SEED_ADMIN_PASSWORD`) before deploying.

---

## Roles & flows

**Participant**
1. Sign up → register a team (min/max size from the hackathon record) or join with an invite code.
2. Admin approves the team.
3. Team leader submits the project before `submission_deadline`.
4. Scores published by judges appear on the leaderboard.

**Judge** — assigned to a hackathon by an admin; scores approved submissions (0–10 per criterion); cannot score outside their hackathon or access admin routes.

**Admin** — full management of hackathons, events, teams, judges, submissions, announcements, users, contacts and site settings.

---

## Admin dashboard

| Page | What you can do |
|---|---|
| Overview | Live counts, pending approvals, judging progress, quick actions |
| Hackathon | Create/edit editions, dates, deadlines, prizes, timeline, tracks, rules, FAQs, sponsors, hero image |
| Events | Create, edit, feature, publish/archive, delete events |
| Teams | Search/filter, view rosters, approve, reject with a reason, delete |
| Submissions | Review projects and all judge scores, mark under review, disqualify |
| Judges | Add judge accounts (with login), deactivate, remove |
| Leaderboard | Ranked average scores per edition |
| Announcements | Publish/pin/edit/delete notices |
| Messages | Read, reply by email, delete contact messages |
| Feedback | Read, mark read/unread and delete widget feedback |
| Newsletter | Review subscribers, export CSV, preview and send campaigns |
| Analytics | Visits, signups, teams, top pages and event interest |
| Users | Search, filter by role, activate/deactivate, delete |
| Site settings | Club name, tagline, about, mission, contact details, socials, homepage stats, hero image |

---

## API reference

Base URL: `http://localhost:5000/api`. All responses are `{ success, message?, data?, errors? }`.
Protected routes need `Authorization: Bearer <accessToken>`.

| Method | Endpoint | Access |
|---|---|---|
| GET | `/health` | public |
| POST | `/auth/register` · `/auth/login` · `/auth/refresh` · `/auth/logout` | public |
| GET/PATCH | `/auth/me` · `/auth/profile` · `/auth/password` | authenticated |
| GET | `/events` · `/events/:slug` | public |
| POST/PATCH/DELETE | `/events` · `/events/:id` | admin |
| GET | `/hackathons/current` · `/hackathons` · `/hackathons/:slug` | public |
| GET | `/hackathons/all` | admin |
| POST/PATCH/DELETE | `/hackathons` · `/hackathons/:id` | admin |
| GET/POST | `/teams/my` · `/teams` · `/teams/join` | authenticated |
| GET | `/teams` | judge, admin |
| GET | `/teams/:id` | owner/member, judge, admin |
| PATCH/POST/DELETE | `/teams/:id` · `/teams/:id/members` · `/teams/:id/invite` | leader, admin |
| PATCH/DELETE | `/teams/:id/status` · `/teams/:id` | admin |
| POST | `/submissions` (multipart `screenshots`) | team leader |
| GET | `/submissions/my` · `/submissions/summary` · `/submissions/:id` | authenticated |
| GET | `/submissions` | judge, admin |
| POST | `/submissions/:id/score` | judge, admin |
| GET | `/submissions/leaderboard/public` | public |
| GET/POST/PATCH/DELETE | `/judges` | admin (GET also judge) |
| GET | `/admin/stats` · `/admin/users` · `/admin/contacts` · `/admin/settings` · `/admin/announcements` | admin |
| GET | `/content/settings` · `/content/announcements` | public |
| POST | `/content/contact` | public (rate limited) |
| POST | `/content/feedback` | public |
| POST | `/events/:slug/register` | public |
| GET | `/admin/feedback` · `/admin/events/:id/registrations` | admin |
| GET/POST | `/community/admin/subscribers` · `/community/admin/send` | admin |
| POST | `/community/newsletter/unsubscribe` | public |
| POST | `/admin/upload` | admin |

---

## Scoring model

Five criteria, each 0–10: **Innovation, Technical depth, Design & UX, Impact, Presentation** → total out of 50.
A submission's `average_score` is the mean of all judge totals (`DECIMAL(5,2)`); the leaderboard orders by that
average, breaking ties by submission time. Re-scoring updates the average automatically.

---

## Deployment

**Backend (Render / Railway)**
1. Create a MySQL instance (Railway MySQL, PlanetScale, Aiven, or a VPS) and run `npm run db:migrate`.
2. Set all `server/.env` values in the dashboard; use strong JWT secrets and a persistent `uploads/` volume
   (or configure Cloudinary).
3. Set `CLIENT_URL=https://your-frontend.vercel.app` and `API_URL=https://your-api.onrender.com`.
4. Build command `npm install`; start command `npm start`.

**Frontend (Vercel)**
1. Root directory `client`; build `npm run build`; output `dist`.
2. Set `VITE_API_URL=https://your-api.onrender.com/api`.
3. Add a SPA rewrite so client routes resolve to `index.html`.

**Cookies in production** are issued with `Secure; SameSite=None`; both sites must be HTTPS and the frontend
origin must be listed in `CLIENT_URL`.

**Data + backups.** Keep `DATA_DIR` on a persistent volume. The server copies the SQLite file to
`DATA_DIR/backups` shortly after boot and then every `BACKUP_INTERVAL_HOURS`, keeping the newest 14 copies.
Run `npm run db:backup` for a copy on demand. A redeploy must mount the same `DATA_DIR`; the deploy
package never contains `data/`, so it cannot overwrite the live database. Test a restore by copying a
backup file over `kitc.sqlite` with the server stopped.

---

## Security notes

- Access tokens are short-lived; refresh tokens are httpOnly cookies scoped to `/api/auth`, rotated on every refresh.
- `refresh_version` invalidates all refresh tokens after a password change.
- Every SQL statement is parameterised; limits/counts are numeric-coerced and interpolated only after validation.
- Auth endpoints are rate limited (30/15 min) on top of a global 240 req/min API limit.
- Validation (Zod) runs before controllers; the error handler normalises validation, upload and duplicate-key errors.
- Never commit `server/.env`. Rotate `SEED_ADMIN_PASSWORD` and JWT secrets before going live.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `ECONNREFUSED 127.0.0.1:3306` | Start MySQL in the XAMPP control panel, or set `DB_PORT` to the correct port |
| `Database not found. Run npm run db:migrate` | Run `npm run db:migrate` (creates `kitc_hackfest`) |
| `Missing required environment variables` | `server/.env` is missing JWT secrets |
| Emails not arriving | Set SMTP values; without them emails are logged to the console |
| Images not uploading | Configure Cloudinary, or ensure `server/uploads` is writable; check `API_URL` |
| 401 after login | Clear site data; refresh tokens may have rotated. Check clock skew and `CLIENT_URL` |
| CORS error in production | Add the exact frontend origin to `CLIENT_URL` (comma-separated) |

---

Built for KITC — Kasturi IT Club · Kasturi College, Itahari, Nepal · **Code. Create. Conquer.**
