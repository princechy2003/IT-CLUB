# KITC HackFest — Next Steps Roadmap

## Completed ✅

### Trio (Shipped)
1. **Ship it / Hosting + CI + Backups** — GitHub Actions CI, backup script, deployment manifest
2. **Tests + Nullable-column audit** — 5/5 passing tests, settings schema validates null values
3. **Event-day ops** — CSV exports, check-in, certificates (print-ready pages)

### Roadmap Items 1-7
4. **Performance optimization** — Vite manualChunks, code splitting
5. **SEO** — react-helmet-async, per-route meta tags, OG tags
6. **Account recovery** — forgot-password/reset-password with JWT tokens
7. **Live event experience** — SSE announcements, live leaderboard, .ics calendar

### Roadmap Items 8-11 (Completed)
8. **Trust pages** — Code of Conduct, Rules & Rubric, Sponsor Packages, Past Editions/Hall of Fame
9. **(Dropped)** Accessibility + Nepali toggle
10. **Observability + feedback** — Feedback widget, uptime monitor, analytics ping, error tracking
11. **Community utility** — Team finder, member directory, newsletter signup

### Hardening + operations (Completed)
12. **Feedback inbox** — feedback widget answers stored in the database and read from **Admin → Feedback**
13. **Backups** — daily backup schedule in the server (SQLite file copy, mysqldump on MySQL), 14-copy retention, `npm run db:backup` for a manual copy
14. **Server guard + tests** — ESLint `no-undef` on the server, run with the tests in CI; API health and schema tests added
15. **Newsletter** — club email template, test send, campaign send to all subscribers, unsubscribe link and page, admin composer
16. **Analytics** — visits, signups, teams over time, top pages and event interest in the admin dashboard
17. **Event registration** — in-app seat booking with capacity, attendee list, CSV export and check-in
18. **SEO + sharing** — robots.txt, sitemap.xml, per-route canonical and Open Graph/Twitter tags, share image
19. **Accessibility** — skip link, main landmark, visible focus ring
20. **Sponsor details** — deadline, contact and note per package, editable in Admin → Site content

## Remaining Work
- Add a Nepali language toggle
- Add email verification on signup
- Wire an uptime monitor to a real endpoint and alert channel
