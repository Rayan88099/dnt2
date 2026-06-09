# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies
npm install

# Start (production-style)
npm start          # node server.js on PORT (default 3000)

# Start with auto-restart on file changes
npm run dev        # node --watch server.js

# Run on a different port
PORT=3001 node server.js
```

No test suite, no linter, no build step — this is a plain Node.js app.

## Architecture

Single-file Express server (`server.js`) wired to a SQLite database and a static frontend. There is no template engine; the frontend is a single-page app served from `public/`.

```
server.js           — Express app: middleware, route mounts, static serving, policy pages
database/db.js      — Opens SQLite (node:sqlite built-in), runs CREATE TABLE IF NOT EXISTS and
                      INSERT OR IGNORE seeds for all tables. Exported as a singleton.
middleware/auth.js  — Basic Auth check used on all /admin/api/* routes
email.js            — Nodemailer wrapper; lazy-initialised from env vars; silently no-ops when
                      SMTP_HOST or NOTIFY_EMAIL are not set
routes/
  admin.js          — All admin CRUD + file upload (multer); auth applied via router.use('/api', auth)
  appointments.js   — POST /api/appointments — honeypot, validation, DB insert, email fire-and-forget
  newsletter.js     — POST /api/newsletter — email uniqueness check, DB insert
  settings.js       — GET /api/settings — public, returns a fixed allowlist of keys
  faq.js / features.js / services.js / reviews.js — CRUD for those content entities (public GETs only)
views/admin.html    — Single-file admin panel; all JS is inline (CSP is overridden for /admin)
public/
  index.html        — Public SPA; fetches /api/* on load to populate dynamic content
  script.js         — Vanilla JS: sticky header, mobile menu, smooth scroll, dynamic content hydration,
                      appointment form, newsletter form, cookie banner, FAQ accordion
  styles.css        — All site styles; no framework
```

## Key design decisions

**Database**: Uses Node's built-in `node:sqlite` (requires Node 22.5+), not the `better-sqlite3` npm package. All queries are synchronous prepared statements. WAL mode is enabled.

**Auth model**: The admin panel HTML is served without auth (it contains the login form). All `/admin/api/*` routes require HTTP Basic Auth validated against `ADMIN_USER` / `ADMIN_PASS` env vars.

**Settings**: Site content (contact info, about text, social links, policy pages) lives in the `settings` table as key/value rows. The public API (`GET /api/settings`) exposes a safe subset; the admin API exposes and writes all of `ALLOWED_SETTINGS`.

**CSP**: Helmet applies a strict CSP globally. The `/admin` route overrides it with `unsafe-inline` to allow the admin panel's inline `<script>`.

**Image uploads**: Multer saves hero/about images to `public/uploads/`. The resulting `/uploads/<filename>` URL is stored back into the `settings` table.

**Email**: Appointment emails are sent fire-and-forget (`.catch` logs only); submission always returns success regardless of email outcome.

## Environment variables (`.env`)

| Variable | Purpose |
|---|---|
| `PORT` | Server port (default `3000`) |
| `SITE_URL` | Used in email links |
| `ADMIN_USER` / `ADMIN_PASS` | Admin panel credentials |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | Nodemailer transport (optional) |
| `NOTIFY_EMAIL` | Recipient for appointment notification emails |
| `ALLOWED_ORIGIN` | CORS origin (default `*`) |

Copy `.env.example` to `.env` before first run.
