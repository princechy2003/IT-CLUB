# KITC — next steps

Working roadmap for the club site. The trio at the top is the current focus; everything
below is ranked by value for a student club that is about to be shown to students,
sponsors and the college.

Legend: **S** = a day or less · **M** = a few days · **L** = a week or more.

---

## The trio (in progress)

### 1. Ship it for real — hosting, CI, backups, config hardening
**Why:** the project only ran on `npm run dev` against a sandbox MySQL. Nothing was
deployable, no pipeline checked a change, and no backup existed for the content the
club will type in.

- [x] Single-process deployment: Express serves `client/dist` with an SPA fallback in
      production, so one Node process + MySQL is a complete deployment.
- [x] CI (`.github/workflows/ci.yml`): installs both apps, runs the API tests, builds the client.
- [x] Backup script (`npm run db:backup` in `server/`) writing timestamped `mysqldump` files.
- [x] `.env.example` documents every variable; `.env` stays gitignored.
- [ ] Pick a host (VPS with Node + MySQL, or cPanel/Node support), set `NODE_ENV=production`,
      `CLIENT_URL` to the real origin only, and rotate `JWT_*_SECRET` + the seeded admin password.
- [ ] Schedule `npm run db:backup` (cron) and copy the dumps off the box.
- [ ] Optional: managed MySQL + object storage for uploads once traffic justifies it.

**Effort:** M · **Done when:** the real domain serves the site, CI is green on `main`, a backup restores into a scratch database.

### 2. Tests + nullable-column audit
**Why:** the settings screen silently failed to save (400) because MySQL returns `NULL`
for `hero_image` while the Zod schema demanded a string. That class of bug is invisible
until someone clicks the button.

- [x] `node:test` suite (`server/test/`) covering the settings schema: nullable columns,
      full payload with wings/team/projects, rejected tones/logos, stack typing.
- [x] `npm test` in `server/` and wired into CI.
- [ ] Extend the audit to every `DEFAULT NULL` column in `schema.sql` vs its validator
      (hackathon, event, submission fields).
- [ ] API integration tests with a disposable MySQL database (supertest): auth, team
      registration → approval → submission → judge score → leaderboard.
- [ ] One smoke test that runs the seed + logs in as each role.

**Effort:** M · **Done when:** `npm test` fails if any nullable column breaks its schema.

### 3. Event-day operations — exports, check-in, certificates
**Why:** admins had no way to get data out of the system. On hackathon day that means
copying rows by hand, and there was nothing to hand a participant as proof of attendance.

- [x] CSV exports: `GET /api/admin/export/{teams,participants,submissions}.csv`
      (admin only, UTF-8 BOM for Excel/Nepali names), buttons in **Admin → Teams**.
- [x] Team check-in: `teams.checked_in_at` + `PATCH /api/admin/teams/:id/check-in`,
      toggle in the table and the team drawer, checked-in count in the toolbar.
- [x] Printable certificates: public `/certificate/:inviteCode` (approved teams only),
      one certificate per member, print/PDF layout, linked from the team drawer.
- [ ] QR code on the participant badge/certificate that resolves to the check-in screen.
- [ ] Certificate signatures/branding uploaded from Site settings instead of hard-coded labels.

**Effort:** M–L · **Done when:** an organiser can run registration desk → check-in → prizes
without opening a spreadsheet.

---

## Remaining ranked work

4. **Performance for Nepali mobile networks (M).** The client is one ~1.45 MB chunk.
   Route-level `React.lazy`, vendor chunking, image resizing on upload, font subsetting.
   *Why:* most visitors are on phones; first paint decides whether they stay.

5. **SEO + share cards (S–M).** Per-route `<title>`/description/OG image, `sitemap.xml`,
   `robots.txt`, `Event` JSON-LD for Hackfest. *Why:* every share in a WhatsApp group is
   an advert; right now all routes share one generic preview.

6. **Account recovery + auth hardening (M).** Password reset by email, email verification,
   per-route login throttling, session revoke. *Why:* students who forget a password
   currently have to message an admin who has no tool to help.

7. **Live event experience (M).** Server-sent events for announcements + leaderboard,
   `.ics` add-to-calendar and reminder emails. *Why:* during a 36-hour event everyone
   refreshes the page.

8. **Trust pages (S–M).** Public Code of Conduct, full rules + judging rubric, sponsor
   packages page, past editions / hall of fame. *Why:* the first things a sponsor or the
   college asks for, and cheap to publish from existing data.

9. **Accessibility + Nepali (M–L).** Contrast/focus/alt/keyboard pass, reduced-motion
   coverage, Nepali toggle for home, register, rules and contact. *Why:* local audience
   and an institutional site should meet a baseline.

10. **Observability + feedback (S).** Error tracking, uptime monitor, privacy-friendly
    analytics, a two-question feedback widget. *Why:* today a crash is reported on WhatsApp.

11. **Community utility (M).** Team finder for solo participants, member directory,
    newsletter/notice subscription. *Why:* directly increases team registrations.

### Deliberately not planned
Dark mode (the college theme is the identity), 3D/WebGL hero effects, an AI chatbot,
and a CMS rewrite — high effort, little value for this audience.

---

## SQL

`file.sql` at the repo root is a complete, importable dump of the current database
(schema + seed/demo data) — open it in phpMyAdmin → Import, or
`mysql -u root kitc_hackfest < file.sql`. Regenerate with:

```bash
mysqldump --single-transaction --routines --no-tablespaces --databases kitc_hackfest > file.sql
```

Fresh installs can instead run `npm run db:migrate && npm run db:seed` in `server/`,
which stays the source of truth for schema changes.
