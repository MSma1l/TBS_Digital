# 19 — `/feedback` and `/contacts`

Two standalone pages people reach from a link, a QR code or a message, built from the owner's
mockup (2026-12-13). Like every public route they also exist under `/ru` and `/en`.

## Shape

- Route group `app/(connect)/`: its own small header (studio logo, Feedback / Contacte tabs,
  language pill), **no** site header, footer, assistant or 3D. Cookie bar and the consent-gated
  pixel are the site's. Tokens and the dark theme come from `app/(site)/redesign/site.css`; the few
  values only the mockup has are the `--cn-*` variables in `components/connect/ConnectRoot.module.css`.
- Components: `components/connect/`. Copy and helpers: `lib/connect/` (`copy.ts`, `networks.ts`).
- The language pill offers RO and RU, as in the mockup; EN joins only for a visitor already
  reading in English.

## `/feedback` — live public reviews

- Only the stars (1–5) are required; comment ≤ 500, name ≤ 80, both optional. A line under the
  button says that everything sent is public.
- **No moderation queue** (owner's decision): a review is on the page as soon as it is sent. The
  admin removes one from the **Feedback** tab ([09](./09-admin.md)), and it leaves open pages too.
- **Live = polling**, not a socket: `lib/connect/liveFeedback.ts` re-reads what is on screen every
  5 s while the tab is visible, at once when it is shown again, and slows down to a minute on
  errors without clearing the list. It works through the existing nginx with no extra config.
- The average and the count are computed by the API over all reviews. With none, the page says so;
  no sample reviews are ever shown.
- API and limits: [10](./10-backend.md), [11](./11-security.md#public-reviews-feedback-2026-12-13).

## `/contacts`

- The e-mail is the admin's first contact of type *email*.
- Networks, in the mockup's order: Instagram, Facebook, TikTok, YouTube, Telegram, WhatsApp, Viber,
  LinkedIn. They come from the admin's **Social** tab. **A network without a link is not shown**, and
  with none the section disappears (same rule as the footer).
- **Partners** ("Partenerii noștri"): Crowe, CGAM and IQ Arena, fixed links the owner gave for this
  page, in `lib/connect/partners.ts`. They are separate from the admin's partner list, which feeds
  the home page and the footer.
- TikTok, YouTube, WhatsApp and Viber were added to `SOCIAL_NETWORKS` (`lib/content.ts`) and the
  backend's `SocialType`; keep the two lists in step. Links are http(s) only: WhatsApp is
  `https://wa.me/<number>`, Viber an `https://` invite link (`viber://` is refused).

## The studio logo

`components/redesign/BrandLogo.tsx` is the owner's logo redrawn as vector, without a background:
`BrandMark` (the T, B, S tiles: site header, these pages, `/intern`) and `BrandLockup` (tiles and
"Think & Build STUDIO": site footer). Tiles and words take the theme's ink, so on a light page they
are dark and in the dark theme they are the original white. Standalone files for use elsewhere are
in `public/brand/`: `tbs-logo.svg`, `tbs-mark.svg` and their `-on-dark` versions. `app/icon.svg`
(the favicon) is the tiles on the logo's dark plate.

## Tests

`components/__tests__/connect-feedback.test.tsx`, `connect-contacts.test.tsx`,
`app/__tests__/admin-feedback.test.tsx`, `backend/tests/test_feedback.py`.
