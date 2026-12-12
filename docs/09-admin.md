# 09 — Admin Panel

A **login-gated, tabbed** panel where the agency edits the site's content and reads incoming
requests. It is now backed by the **FastAPI API + database** (no more localStorage stand-in for
the source of truth). See [08 — Roadmap](./08-roadmap.md) and [10 — Backend](./10-backend.md).

## Where

- **URL:** `/admin-tbs-digital`
- **Login:** real username/password (`POST /api/auth/login`). Credentials are the seeded admin
  user (`ADMIN_USERNAME` / `ADMIN_PASSWORD`, bcrypt-hashed in the DB). The returned JWT is
  stored under `tbs_admin_token`, validated via `GET /api/auth/me` on load, cleared on logout
  or any 401. **No more `tbs2026` PIN.**
- Linked from the navbar's `◆ ADMIN` button (desktop + mobile menu).

## Layout — tabs

The authenticated view is organized into tabs across the top; selecting a tab shows only that
section. Order (the **Cereri** tab is first and is the default on open):

| Tab | What | Source |
|-----|------|--------|
| **Cereri** (first) | Contact-form submissions, newest-first, with a **count badge**, name/email/phone/message + project/estimate + timestamp, a **CRM delivery badge** and a Refresh button. Each request can be **deleted** (see below); the text itself isn't editable. | `GET /api/admin/submissions` · `DELETE /api/admin/submissions/{id}` · `POST /api/admin/submissions/{id}/crm-resend` |
| **Feedback** | The reviews left on `/feedback`: average, count, stars, comment, name. They are already public, so the only action is **Șterge** (same two-step confirm). Refreshes itself every 10 s while open; no Save bar. See [19](./19-feedback-contacts.md) | `GET /api/feedback` · `DELETE /api/admin/feedback/{id}` |
| Servicii & prețuri | name, price, description → /03 cards **and** /06 estimator | content API |
| Statistici | value, label → /02 stats row | content API |
| Echipă | name, role, bio → /05 team cards | content API |
| Proiecte | name, category, description, project link, App Store / Google Play links, a **full-page capture** of the site (upload, remove — [see below](#a-projects-full-page-capture)), the path of its **interactive demo** ([see below](#a-projects-interactive-demo)) and a gallery of screenshots (upload, reorder, remove) → the home page's Work cards, which show the **first** screenshot, split the category on "·" into chips (the "·" stays visible between them) and link out only when a project link is set; the Directions case card reads the same project; `/portofoliu`'s screen scrolls through the capture, or shows the first screenshot when there is none, and lets a visitor press through the demo where there is one | content API + `POST /api/admin/uploads` (screenshots) + `POST /api/admin/uploads/capture` (the capture) |
| Parteneri | name, site URL, logo, site preview (both uploadable) → /06 partners strip **and** the footer partners row | content API + `POST /api/admin/uploads` |
| Contact | type (email/phone/other), value → footer contact column. Below it, **QR codes** ([see below](#qr-codes)) | content API + `POST /api/admin/uploads` (QR image) |

Landing on **Cereri** means the agency immediately sees whether a new request came in.

### CRM delivery badge

Each request shows whether it reached the company CRM ([17 — CRM](./17-crm.md)):
**CRM: trimis** (delivered) · **CRM: în așteptare** (queued or being retried) ·
**CRM: eșuat** (rejected, or retries exhausted). No badge means the lead was never queued — the
integration was off when it arrived, or it predates it. A failed request also gets a
**Retrimite în CRM** button: it re-queues the lead and tries again at once, and the badge
flips to *în așteptare* (press Refresh to see the outcome). A `409` reads as *the CRM
integration isn't configured on the server*.

### Deleting a request

Deletion is **permanent** — there is no trash and no undo, so the button asks twice: the first
click swaps it for **Sigur? · Confirmă · Anulează**, and only *Confirmă* calls the API. At most
one row is armed at a time. On success the row disappears without a page reload and the count
badge drops; on failure it stays put with a reason underneath (`404` reads as *already deleted*,
which is what you get when two people have the panel open at once). A `401` mid-delete clears
the token and drops back to the login gate, like every other admin call.

> The Telegram lead messages are **not** touched by a deletion. Tapping a classification button
> on the message of a deleted request answers *"Lead inexistent"* — see
> [13 — Telegram](./13-telegram.md).

### A project's full-page capture

Every project in **Proiecte** has a **Captura întregului site** block, above its screenshot
gallery: the project's whole site, top to bottom, in one tall image (`fullPage`). It is what the
screen on `/portofoliu` scrolls through ([05 — Portfolio](./05-page-sections.md#portfolio--portofoliu));
a project without one shows its first screenshot there instead.

- **The block:** a thumbnail of the capture's top (`.shotThumb`, loaded lazily, since the file is
  a whole site tall), **Încarcă captura**, **Elimină**, and under them a help text with the rules
  below (the file input's `aria-describedby`).
- **The file:** PNG, JPEG or WebP, sent to `POST /api/admin/uploads/capture` (`uploadCapture` in
  `lib/api.ts`). It has an endpoint of its own because `POST /api/admin/uploads` fits the longest
  side into 1600px, which would shrink a site to a sliver. The limits, all said in the help text:
  **at most 8 MB and 24 megapixels** (e.g. 1440×16600 — a longer page has to be cut before it is
  uploaded, or saved narrower), PNG / JPG / WebP; take it **at least 1080px wide**. The server
  stores one WebP **1080px wide** (a wider capture is scaled down, a narrower one is not scaled
  up) and keeps **at most its first 12000px** at that width. A file over 8 MB is refused here,
  before it is sent, with the server's own words ("Captură prea mare (max 8 MB). Salveaz-o ca
  JPG sau WebP.") — past ~10 MB the request would be stopped before the route could explain.
- **The same upload plumbing as every other image** (`uploadImage`, which takes the uploader):
  one upload at a time (every upload button is disabled while one runs, and this one reads
  *Se încarcă…*), a failure shown at the top of the tab with the server's reason, a `401` back to
  the login gate. The capture lands on its project **by id**, not by place in the list: a project
  removed while the upload runs never hands its capture to the one that moved up. The file is
  stored at once, but the project only points at it after **Save**; **Elimină** just unlinks it
  (the file stays on disk, like any replaced upload). Every upload button shows the keyboard's
  focus (the hidden file input inside it takes it).
- **Validated as a link**, like the store links: `RULES.projectFullPage` here, `LinkStr` on the
  server — empty, a site-relative path (`/api/uploads/…`, the bundled `/projects/…`) or an absolute
  `http(s)` URL. Content saved before the field existed has no `fullPage` key at all; the editor
  reads that as "no capture" (`p.fullPage ?? ""`) and the next Save writes `fullPage: ""`. The
  other way round, a save that does not name the field at all (an admin page loaded before the
  deploy) leaves the stored capture as it is ([10](./10-backend.md#project-captures-fullpage-2026-10-06)).
- **The gallery's label** says what the first screenshot is for — "prima apare pe carduri și,
  fără captură, pe ecran" (it said the images "se rotesc", from when the Home cards rotated).
- **No real personal data.** The capture is public: every visitor can scroll through all of it.
  Take it with **demo data**, never a real client's names, e-mails, phone numbers or documents,
  least of all from a signed-in dashboard. The help text says so under the button.

### A project's interactive demo

Under the capture, every project has a **Demo interactiv** field (2026-10-06): the path of its
demo's **manifest** (`demo`, e.g. `/projects/demo/bizcheck/demo.json`). A manifest lists a few
pages of the project's site, each a capture with its real links and buttons recorded over it, and
`/portofoliu`'s screen lets a visitor press them: a link to another of those pages opens it in the
screen, and anything that needs the real site (a form, a login, a search) asks them to go there
([05 — Portfolio](./05-page-sections.md#portfolio--portofoliu); the format is `lib/siteDemo.ts`).

- **The field:** a text input with a real `<label>` and, under it, a help text that is the input's
  description (`aria-describedby`): what the demo is, that `tools/site-demo` generates it (see its
  README), that **empty means no demo**, and that it is regenerated together with the capture when
  the site changes.
- **Nothing is uploaded here.** A manifest is a static file that ships with the site, like the
  pictures it names (`public/projects/demo/<id>/demo.json`, made by `tools/site-demo`); the field
  only names one. Every shipped project starts with its own (`/projects/demo/<id>/demo.json` — the
  seed in `lib/content.ts` and `defaults.py`, all nine). Emptying the field turns the demo off; it
  deletes no file.
- **Regenerate it with the capture.** A demo's buttons are rectangles measured on its own
  pictures, and its start page is the project's own picture: the whole-site capture its
  `fullPage` ships with (`/projects/<name>-site.webp`) or, for a private system without one, its
  first screenshot. Replace that picture here (upload another capture or remove it; without a
  capture, change the first screenshot) and the screen shows the new one **without the start
  page's buttons**, since they were measured on the old one
  ([05](./05-page-sections.md#portfolio--portofoliu)). So when the site changes, run
  `tools/site-demo` again and ship the capture and the manifest together, rather than uploading
  a capture alone.
- **Validated as a path on the site**: `RULES.projectDemo` here (a link, and `isSitePath`: `/…`,
  never `//…`, never a whole URL — "Introdu o cale de pe site, care începe cu /…"),
  `SitePathStr` on the server. The screen reads a manifest only from its own site, so an absolute
  URL, which it would ignore, is refused where it is typed rather than saved for nothing. As with
  `fullPage`, content saved before the field existed has no `demo` key at all — the editor reads
  that as "no demo" (`p.demo ?? ""`) and the next Save writes `demo: ""` — and a save that does
  not name the field (an admin page loaded before the deploy) keeps the stored demo
  ([10](./10-backend.md#project-demos-demo-2026-10-06)). The site checks the manifest itself
  before it draws anything from it
  ([11](./11-security.md#the-interactive-demo-on-portofoliu-2026-10-06)).

### QR codes

The **Contact** tab has a second panel, **QR CODES**. Each code has a label (RO/RU/EN), a link
(empty or a full `http(s)://` address; a bare path such as `/contact` is refused, because a phone
cannot open it) and an image. You can **upload** the image (png/jpeg/webp) or press **„Generează
din link”**. That builds the QR in the browser with the `qrcode` library, which loads only on
click and so is not part of the public bundle. The PNG goes through the same upload endpoint, so
the code is always stored as an `/api/uploads/…` path, never as a `data:` URL (the CSP allows
images from the site only).

On the public site a code appears **only when it has an image**. With no image, or no codes at
all, there is no block, heading or empty box. It is shown by `components/redesign/QrCodes.tsx`
in two places: the footer of the main site, and the contact sections of every `/intern` page.
The "Deschide link" link appears only for a valid http(s) link. Backend: `qrCodes` on
`SiteContent` ([10 — Backend](./10-backend.md)).

## Editing & validation

Every editable list can be **added to, edited, and removed from** (each item has a ✕; each
group has a "+ Adaugă …" button). **Save** does `PUT /api/content` with the bearer token;
a 401 sends back to login. Every field is validated client-side (length caps, email/phone
format, script/HTML blocked) via `lib/validation.ts`, mirroring the backend — Save is disabled
while any field is invalid. The backend re-validates authoritatively (see
[11 — Security](./11-security.md)).

### Three languages per field

Every text field is rendered **once per language — RO · RU · EN** (`LocalizedText`). The
site shows the active language and falls back to Romanian when RU/EN are blank, so **only
RO is required**; the other two are optional and can be filled in later. Each language is
validated against the same rules, and an error names the language it came from. Legacy
values stored as a bare string are read as Romanian-only and upgraded on the next save.
See [16 — i18n & SEO](./16-i18n-seo.md).

Notes:
- **Services are one list** shared by the /03 cards and the estimator, so a name/price edit
  can never make the two disagree. An entry flagged `estimatorOnly` (the AI option) appears in
  the estimator but has no card on the grid.
- A **click on a /03 service card** pre-selects that service in the estimator, so a service's
  name is what the visitor sees on the form too.
- Blank stat/team entries render as **placeholder** boxes, so leaving them empty is valid.
- A contact's **type** decides its link: `email` → `mailto:`, `phone` → `tel:`, `other` →
  plain text.

## How it works (data flow)

```
backend DB  ◄── PUT /api/content (bearer) ◄── admin: edit + Save
    │
    ▼
GET /api/content  ──►  lib/api.ts  ──►  lib/siteContent.tsx  ──►  useSiteContent()  ──► sections
                                              ▲
                                localStorage ("tbs_site_data") = offline cache/fallback only
```

- **Source of truth is the database.** `siteContent.tsx` renders defaults on the server + first
  paint (no hydration mismatch), then loads `GET /api/content` and swaps it in, caching the
  result to `localStorage` for offline resilience. If the API is unreachable, the cache (or the
  code defaults) keeps the site working.
- **Save** does `PUT /api/content` with the bearer token and refreshes the cache. Content is now
  **live for every visitor**, not per-browser.
- The `useSiteContent()` hook signature is unchanged, so the section components did not change.

## Routing

The admin lives **outside** the public site's chrome. `app/` uses a route group:

- `app/layout.tsx` — `<html>`, fonts, and the `SiteContentProvider` (wraps everything).
- `app/(site)/` — the marketing chrome (Navbar, Footer,
  ScrollProgress, CookieConsent) + the landing page. The `(site)` group adds **no** URL segment.
- `app/admin-tbs-digital/` — the panel, with no marketing chrome.

Two consequences of that split since the 2026-09-16 redesign:

- **The admin follows the visitor's theme.** The theme is stamped by the root layout, which
  wraps every route: an admin who has never chosen gets `data-theme="light"`, and the panel's
  stylesheet reads the same tokens, so it follows. The admin has no toggle of its own; a dark
  choice made on the public site (`tbs_theme=dark`, `path=/`) applies here as well.
- **The admin does not load Tailwind.** It is imported from
  `app/(site)/layout.tsx`. (Next never unloads a stylesheet on client navigation, so arriving
  at the admin *from* the site would keep the utilities CSS in the page — harmless, it only
  styles the five first-screen components. The site has no link to the admin, so in practice
  the admin is a direct load.) Its "view site" and back links (`<Link href="/">`) are client
  navigations into `(site)`.

## Frontend ↔ backend seam (implemented)

The integration touched exactly the store + auth, as designed — the section components are
untouched:

1. `lib/api.ts` — typed API client (`fetchContent`, `saveContent`, `submitContact`, `login`,
   `fetchMe`, `fetchSubmissions`, `deleteSubmission`, the uploads `uploadLogo` and
   `uploadCapture`, token helpers) using `NEXT_PUBLIC_API_URL`.
2. `lib/siteContent.tsx` — loads from the API with a localStorage fallback.
3. `app/admin-tbs-digital/page.tsx` — real login replaces the PIN; tabs + Cereri added.
