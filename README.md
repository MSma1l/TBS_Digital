# TBS Digital

Marketing / landing website for **TBS Digital** — a digital agency (custom software,
mobile apps, AI automation, CRM, SaaS). Full-stack: **Next.js frontend + FastAPI backend +
Postgres**, wired together, with a login-gated admin and a one-command Docker deployment.

- **Frontend:** Next.js (React) in the repo root. A login-gated, tabbed
  [admin panel](./docs/09-admin.md) at `/admin-tbs-digital` edits site content and shows
  incoming requests. Reads content from the API (localStorage is just an offline cache).
- **Look:** a dark HUD theme by default (light is the visitor's choice). The home page's first
  screen — the header, hero, ticker and cookie banner — and its interior — one sticky 3D stage behind the hero, ticker
  and service chooser (a neon microprocessor, a cursor circuit trail and five service models, static SVG art on devices that
  should not draw it), holographic stat cards, and the rebuilt Directions and Work sections — are
  built in Tailwind v4 on the same design tokens; the rest of the site stays on CSS Modules. See
  [04 — Design System](./docs/04-design-system.md) and
  [05 — Page Sections](./docs/05-page-sections.md).
- **Tooling:** frontend build, checks and tests run in Docker containers, not on the host — see
  [12 — Deployment](./docs/12-deployment.md#frontend-tooling-in-docker-build-checks-lockfile)
  and [14 — Testing](./docs/14-testing.md).
- **Backend:** Python + FastAPI in [`backend/`](./backend/README.md) — content + contact +
  auth API, backed by a **real SQL database** (SQLModel; SQLite dev / Postgres prod) with
  **bcrypt** auth. See [10 — Backend](./docs/10-backend.md).
- **Security:** all input validated on both layers (anti-XSS/SQLi, lengths, email/URL). See
  [11 — Security](./docs/11-security.md).
- **Deploy:** `cp .env.example .env && make up` starts everything. See
  [12 — Deployment](./docs/12-deployment.md).
- **Telegram lead bot:** `@TBS_Notification_Agent_bot` posts every new contact-form lead into a
  private group — one topic per service, inline classification buttons, `/stats`. See
  [13 — Telegram Bot](./docs/13-telegram.md).
- **CRM lead intake:** every new lead is also pushed (HMAC-signed, retried with back-off,
  never blocking the form) into Nexa CRM as a client with status „Nou”; the admin **Cereri**
  tab shows the delivery status. See [17 — CRM](./docs/17-crm.md).
- **Languages & SEO:** the site ships in **RO / RU / EN** (switcher + crawlable `/`, `/ru`,
  `/en` URLs, hreflang, sitemap, JSON-LD) and loads its analytics pixel only after cookie
  consent. See [16 — i18n & SEO](./docs/16-i18n-seo.md).
- **Site language:** Romanian is the source/fallback UI language. Documentation is in English.
- **Change log:** every change is recorded in [`CHANGELOG.md`](./CHANGELOG.md) — start there
  to see what moved and when.

## Documentation

All project documentation lives in [`docs/`](./docs). Start here:

| Doc | What it covers |
|-----|----------------|
| [01 — Project Overview](./docs/01-project-overview.md) | What we're building, goals, current phase |
| [02 — Tech Stack](./docs/02-tech-stack.md) | Chosen technologies and why — incl. three.js, GSAP + ScrollTrigger (licence) and Tailwind for the first screen and the interior stage, and what is deliberately not used |
| [03 — Architecture](./docs/03-architecture.md) | Folder structure, routing, component layout, the interior stage (DOM, loading pipeline, the shared 3D runtime, stores and events) |
| [04 — Design System](./docs/04-design-system.md) | Colors (dark default), fonts, spacing, effects, HUD tokens (glass, neon, z-index, motion), Tailwind theme mapping, the interior stage (paint order, hero core tokens, static art, holograms, tilt, the Work card) |
| [05 — Page Sections](./docs/05-page-sections.md) | Breakdown of every section on the landing page, incl. the HUD header, the interior 3D stage, Directions, Work and the cookie banner |
| [06 — Placeholder Rules](./docs/06-placeholder-rules.md) | Exactly what content to remove / stub out |
| [07 — Conventions](./docs/07-conventions.md) | Coding rules: content/i18n boundary, styling (Tailwind rules), 3D / GSAP / ScrollTrigger / interior-stage rules, the heavy-import ban, components, changelog duty |
| [08 — Roadmap](./docs/08-roadmap.md) | Phases from UI to backend integration |
| [09 — Admin Panel](./docs/09-admin.md) | The `/admin-tbs-digital` tabbed editor + Cereri tab (real login) |
| [10 — Backend](./docs/10-backend.md) | The FastAPI content + contact + auth API (real DB) |
| [11 — Security](./docs/11-security.md) | Input validation & security (XSS, SQLi, lengths, auth), the HTML CSP, the 3D and GSAP import bans, the stage's browser storage |
| [12 — Deployment](./docs/12-deployment.md) | Docker Compose + Makefile + production `.env`; frontend tooling in Docker and the lockfile recipe |
| [13 — Telegram Bot](./docs/13-telegram.md) | Lead-notification bot: per-service topics, classification buttons, /stats |
| [14 — Testing](./docs/14-testing.md) | Vitest unit tests and Playwright E2E (in Docker, incl. the forced-WebGL `@webgl` specs), backend pytest, live API verification script |
| [15 — Security Skills](./docs/15-security-skills.md) | Per-topic security skills (validation, XSS, SQLi, auth, rate-limit, pentest) |
| [16 — i18n & SEO](./docs/16-i18n-seo.md) | RO/RU/EN, localized content, per-language URLs, hreflang/sitemap/JSON-LD, the 3D stage and SEO, cookie consent + analytics |
| [17 — CRM Lead Intake](./docs/17-crm.md) | Pushing every new lead into Nexa CRM: setup, env vars, signed contract, outbox + retries, admin badge/re-send |
| [18 — Redesign 2026-12 + /intern](./docs/18-redesign-2026-12.md) | The new public design (prototype CSS, page wrappers, chrome, data mapping, calculator) and the studio's product pages at `/intern` |
| [19 — /feedback + /contacts](./docs/19-feedback-contacts.md) | The two standalone pages: live public reviews (API, polling, admin delete), the contact page with the social networks, and the studio logo files |
| [tools/site-demo](./tools/site-demo/README.md) | How the portfolio screen's interactive demos are captured from the live sites: the pages, the hotspots, writes blocked, the alignment proof |

See [`CHANGELOG.md`](./CHANGELOG.md) for the running record of every change, and
[`SECURITY.md`](./SECURITY.md) for the pentest findings, fixes, and production checklist.

## Getting started

### Everything at once (Docker) — recommended

```bash
cp .env.example .env     # edit the secrets (checklist inside the file)
make up                  # db + backend + frontend
# Frontend http://localhost:3000 · API docs http://localhost:8000/docs
```

`make` lists all targets (`down`, `logs`, `test`, `clean`, …). See
[12 — Deployment](./docs/12-deployment.md).

### Locally without Docker

```bash
# Frontend (npm ci, not npm install: install can drop other platforms' native entries from
# the lockfile and break the Docker image — see docs/12)
npm ci && npm run dev               # http://localhost:3000

# Backend (SQLite by default — no Postgres needed)
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: ./.venv/Scripts/activate
pip install -r requirements-dev.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000           # http://localhost:8000/docs
```

Point the frontend at the API with `NEXT_PUBLIC_API_URL` (see `.env.local.example`).

## Design reference

The original design prototype lives in [`docs/reference/`](./docs/reference):
`TBS Digital.dc.html` (+ `support.js`). It is an exported design-tool file and is
**reference only** — we rebuild it in Next.js. The `.jpeg` files there are the two visual
moodboards.
