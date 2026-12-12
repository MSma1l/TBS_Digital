"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  PRICE_PLACEHOLDER,
  SOCIAL_NETWORKS,
  type ContactType,
  type SocialNetwork,
} from "@/lib/content";
import {
  defaultSiteData,
  loadSiteData,
  saveSiteData,
  mergeSiteData,
  type SiteData,
} from "@/lib/siteContent";
import {
  login as apiLogin,
  fetchMe,
  fetchContent,
  saveContent,
  fetchSubmissions,
  deleteSubmission,
  resendSubmissionToCrm,
  fetchFeedback,
  deleteFeedback,
  uploadLogo,
  uploadCapture,
  mediaUrl,
  getToken,
  setToken,
  clearToken,
  isUnauthorized,
  isNetworkError,
  ApiError,
  type ContactSubmissionRecord,
  type CrmStatus,
  type FeedbackPage,
} from "@/lib/api";
import {
  LIMITS,
  validateText,
  sanitizeText,
  sanitizeLink,
  type TextRules,
} from "@/lib/validation";
import {
  type LocalizedText,
  type MaybeLocalized,
} from "@/lib/i18n/content";
import { LOCALES, LOCALE_SHORT, type Locale } from "@/lib/i18n/locales";
import styles from "./admin.module.css";

/**
 * Admin panel backed by the FastAPI backend. Access is guarded by a real login
 * (`POST /api/auth/login`) whose bearer token is stored in localStorage and
 * validated on load via `GET /api/auth/me`. The editor loads content from
 * `GET /api/content` and Save writes it back with `PUT /api/content`. A local
 * cache is kept as an offline fallback. Every list (services, stats, team,
 * partners, contacts) can be added to or removed from.
 *
 * The UI is organised into tabs: "Cereri" (read-only contact submissions, shown
 * first), "Feedback" (the public reviews, which can only be deleted), then one tab
 * per editable list. Every editable field is validated client-side (max length +
 * injection blocking) before Save is allowed.
 */

/** The Cereri card's CRM delivery badge (backend `app/crm`, docs/17-crm.md). */
const CRM_LABELS: Record<Exclude<CrmStatus, "">, string> = {
  sent: "CRM: trimis",
  pending: "CRM: în așteptare",
  failed: "CRM: eșuat",
};

/** Auth lifecycle: validating a stored token, logged out, or logged in. */
type AuthState = "checking" | "unauthenticated" | "authenticated";

/** The editor tabs, in display order — "cereri" is first (default). */
type TabId =
  | "cereri"
  | "feedback"
  | "services"
  | "stats"
  | "team"
  | "projects"
  | "partners"
  | "contact"
  | "socials";

const genId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

/**
 * Coerce a possibly-legacy localized field into a full `{ ro, ru, en }`. Stored content
 * may still hold a bare string (legacy) or a partial object (older payload) — this keeps
 * the editor from ever crashing on such data. A string becomes Romanian-only.
 */
const toLocalized = (v: MaybeLocalized | undefined | null): LocalizedText => {
  if (v == null) return { ro: "", ru: "", en: "" };
  if (typeof v === "string") return { ro: v, ru: "", en: "" };
  return { ro: v.ro ?? "", ru: v.ru ?? "", en: v.en ?? "" };
};

/** A blank localized value — used when seeding a new list row. */
const emptyLoc = (): LocalizedText => ({ ro: "", ru: "", en: "" });

/** Sanitize each of the three languages of a localized field. */
const sanitizeLoc = (v: MaybeLocalized): LocalizedText => {
  const l = toLocalized(v);
  return {
    ro: sanitizeText(l.ro),
    ru: sanitizeText(l.ru),
    en: sanitizeText(l.en),
  };
};

/** True when any of the three languages of a localized field fails `rules`. */
const locHasError = (v: MaybeLocalized, rules: TextRules): boolean => {
  const l = toLocalized(v);
  return LOCALES.some((lc) => !!validateText(l[lc], rules));
};

/** A team member's own profile links. An empty one renders no icon on the site. */
const SOCIAL_FIELDS = [
  "website",
  "linkedin",
  "instagram",
  "facebook",
  "github",
] as const;
type SocialField = (typeof SOCIAL_FIELDS)[number];

const SOCIAL_LABEL: Record<SocialField | SocialNetwork, string> = {
  website: "Site personal",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  facebook: "Facebook",
  github: "GitHub",
  telegram: "Telegram",
  tiktok: "TikTok",
  youtube: "YouTube",
  whatsapp: "WhatsApp",
  viber: "Viber",
};

/** A valid link for each network, shown as the placeholder in the Social tab. */
const SOCIAL_PLACEHOLDER: Record<SocialNetwork, string> = {
  website: "https://exemplu.md",
  linkedin: "https://www.linkedin.com/company/pagina-ta",
  instagram: "https://www.instagram.com/contul-tau",
  facebook: "https://www.facebook.com/pagina-ta",
  github: "https://github.com/contul-tau",
  telegram: "https://t.me/canalul-tau",
  tiktok: "https://www.tiktok.com/@contul-tau",
  youtube: "https://www.youtube.com/@canalul-tau",
  whatsapp: "https://wa.me/37360000000",
  viber: "https://invite.viber.com/?g2=codul-tau",
};

/** Networks whose link format is easy to get wrong: a note under the field. */
const SOCIAL_HINT: Partial<Record<SocialNetwork, string>> = {
  whatsapp:
    "https://wa.me/ urmat de numărul internațional, fără +, spații sau liniuțe.",
  viber:
    "Doar link https:// (invitația la grup, canal sau comunitate); viber:// nu este acceptat.",
};

/** A full-page capture's byte limit — the capture route's own (`MAX_UPLOAD_BYTES`, 8 MiB). */
const CAPTURE_MAX_BYTES = 8 * 1024 * 1024;

/** Per-field validation rules for the editable content fields. */
const RULES = {
  serviceName: { label: "Numele serviciului", max: LIMITS.short },
  servicePrice: { label: "Prețul", max: 60 },
  serviceDesc: { label: "Descrierea", max: LIMITS.long },
  statValue: { label: "Valoarea", max: 60 },
  statLabel: { label: "Eticheta", max: LIMITS.short },
  teamName: { label: "Numele", max: LIMITS.name },
  teamRole: { label: "Rolul", max: LIMITS.short },
  teamBio: { label: "Bio", max: LIMITS.long },
  partner: { label: "Numele partenerului", max: LIMITS.short },
  partnerUrl: { label: "Site-ul partenerului", max: LIMITS.link, link: true },
  partnerLogo: { label: "Logo-ul", max: LIMITS.link, link: true },
  partnerPreview: { label: "Previzualizarea site-ului", max: LIMITS.link, link: true },
  projectName: { label: "Numele proiectului", max: LIMITS.name },
  projectTag: { label: "Categoria", max: 40 },
  projectDesc: { label: "Descrierea", max: 600 },
  projectUrl: { label: "Link-ul proiectului", max: LIMITS.link, link: true },
  projectAppStore: { label: "Link-ul App Store", max: LIMITS.link, link: true },
  projectPlayStore: { label: "Link-ul Google Play", max: LIMITS.link, link: true },
  projectFullPage: { label: "Captura întregului site", max: LIMITS.link, link: true },
  projectDemo: { label: "Demo-ul interactiv", max: LIMITS.link, link: true, path: true },
  teamPhoto: { label: "Fotografia", max: LIMITS.link, link: true },
  teamSocial: { label: "Link-ul", max: LIMITS.link, link: true },
  socialUrl: { label: "Link-ul", max: LIMITS.link, link: true },
  qrLabel: { label: "Eticheta", max: LIMITS.short },
  qrUrl: { label: "Link-ul codului QR", max: LIMITS.link, link: true },
  qrImage: { label: "Imaginea QR", max: LIMITS.link, link: true },
} satisfies Record<string, TextRules>;

/** Validation rules for a contact value, which depend on its type. */
const contactRules = (type: ContactType): TextRules =>
  type === "email"
    ? { label: "Emailul", max: LIMITS.email, email: true }
    : type === "phone"
      ? { label: "Telefonul", max: LIMITS.phone, phone: true }
      : { label: "Valoarea", max: LIMITS.short };

/**
 * A QR code's link: the usual link rules, and absolute http(s) only — a code is scanned
 * by a phone, so a site-relative `/…` path would point nowhere.
 */
const qrUrlError = (v: string): string | null =>
  validateText(v, RULES.qrUrl) ??
  (v.trim() && !/^https?:\/\//i.test(v.trim())
    ? "Introdu un link complet (https://…)."
    : null);

/** Strip HTML/script and trim every free-text field before persisting. */
function sanitizeDraft(d: SiteData): SiteData {
  return {
    stats: d.stats.map((s) => ({
      ...s,
      value: sanitizeText(s.value),
      label: sanitizeLoc(s.label),
    })),
    services: d.services.map((s) => {
      const price = sanitizeLoc(s.price);
      // Keep the Romanian placeholder when no price is entered at all — the estimator
      // falls back to `ro`, so an empty `ro` would render blank.
      if (!price.ro) price.ro = PRICE_PLACEHOLDER;
      return {
        ...s,
        name: sanitizeLoc(s.name),
        desc: sanitizeLoc(s.desc),
        price,
      };
    }),
    team: d.team.map((m) => ({
      ...m,
      name: sanitizeText(m.name),
      role: sanitizeLoc(m.role),
      bio: sanitizeLoc(m.bio),
      // Links are dropped rather than rewritten — see sanitizeLink.
      photo: sanitizeLink(m.photo),
      website: sanitizeLink(m.website),
      linkedin: sanitizeLink(m.linkedin),
      instagram: sanitizeLink(m.instagram),
      facebook: sanitizeLink(m.facebook),
      github: sanitizeLink(m.github),
    })),
    socials: d.socials.map((s) => ({ ...s, url: sanitizeLink(s.url) })),
    projects: d.projects.map((p) => ({
      ...p,
      name: sanitizeText(p.name),
      tag: sanitizeLoc(p.tag),
      desc: sanitizeLoc(p.desc),
      url: sanitizeLink(p.url),
      appStore: sanitizeLink(p.appStore),
      playStore: sanitizeLink(p.playStore),
      // An image that doesn't survive sanitizing is dropped from the gallery entirely.
      images: p.images.map(sanitizeLink).filter(Boolean),
      // Optional: content saved before these fields existed has no key at all.
      fullPage: sanitizeLink(p.fullPage ?? ""),
      demo: sanitizeLink(p.demo ?? ""),
    })),
    partners: d.partners.map((p) => ({
      ...p,
      name: sanitizeText(p.name),
      // Links are dropped rather than rewritten — see sanitizeLink.
      logo: sanitizeLink(p.logo),
      url: sanitizeLink(p.url),
      preview: sanitizeLink(p.preview),
    })),
    contacts: d.contacts.map((c) => ({ ...c, value: sanitizeText(c.value) })),
    qrCodes: (d.qrCodes ?? []).map((q) => ({
      ...q,
      label: sanitizeLoc(q.label),
      // Links are dropped rather than rewritten — see sanitizeLink.
      url: sanitizeLink(q.url),
      image: sanitizeLink(q.image),
    })),
  };
}

/** True when any editable field currently fails validation. */
function draftHasErrors(d: SiteData): boolean {
  return (
    d.services.some(
      (s) =>
        locHasError(s.name, RULES.serviceName) ||
        locHasError(s.price, RULES.servicePrice) ||
        (!s.estimatorOnly && locHasError(s.desc, RULES.serviceDesc)),
    ) ||
    d.stats.some(
      (s) =>
        !!validateText(s.value, RULES.statValue) ||
        locHasError(s.label, RULES.statLabel),
    ) ||
    d.team.some(
      (m) =>
        !!validateText(m.name, RULES.teamName) ||
        locHasError(m.role, RULES.teamRole) ||
        locHasError(m.bio, RULES.teamBio) ||
        !!validateText(m.photo, RULES.teamPhoto) ||
        SOCIAL_FIELDS.some((f) => !!validateText(m[f], RULES.teamSocial)),
    ) ||
    d.socials.some((s) => !!validateText(s.url, RULES.socialUrl)) ||
    d.projects.some(
      (p) =>
        !!validateText(p.name, RULES.projectName) ||
        locHasError(p.tag, RULES.projectTag) ||
        locHasError(p.desc, RULES.projectDesc) ||
        !!validateText(p.url, RULES.projectUrl) ||
        !!validateText(p.appStore, RULES.projectAppStore) ||
        !!validateText(p.playStore, RULES.projectPlayStore) ||
        !!validateText(p.fullPage ?? "", RULES.projectFullPage) ||
        !!validateText(p.demo ?? "", RULES.projectDemo),
    ) ||
    d.partners.some(
      (p) =>
        !!validateText(p.name, RULES.partner) ||
        !!validateText(p.url, RULES.partnerUrl) ||
        !!validateText(p.logo, RULES.partnerLogo) ||
        !!validateText(p.preview, RULES.partnerPreview),
    ) ||
    d.contacts.some((c) => !!validateText(c.value, contactRules(c.type))) ||
    (d.qrCodes ?? []).some(
      (q) =>
        locHasError(q.label, RULES.qrLabel) ||
        !!qrUrlError(q.url) ||
        !!validateText(q.image, RULES.qrImage),
    )
  );
}

/** Inline error label shown under an invalid field. */
function FieldError({ msg }: { msg: string | null }) {
  if (!msg) return null;
  return <span className={`mono ${styles.fieldError}`}>{msg}</span>;
}

/**
 * A single editable field rendered once per language (RO / RU / EN). The site shows the
 * value for the active language and falls back to Romanian when ru/en are blank, so only
 * RO needs to be filled — ru/en are optional. Each language is validated against the same
 * `RULES`; an error names the language it came from. `value` may be a legacy bare string,
 * which is coerced to Romanian-only so the editor never breaks on old data.
 */
function LocalizedField({
  label,
  value,
  onChange,
  rules,
  multiline = false,
  rows = 2,
  placeholder,
}: {
  label: string;
  value: MaybeLocalized;
  onChange: (locale: Locale, val: string) => void;
  rules: TextRules;
  multiline?: boolean;
  rows?: number;
  placeholder?: string;
}) {
  const loc = toLocalized(value);
  return (
    <div className={styles.field}>
      <span className={`mono ${styles.fieldLabel}`}>{label}</span>
      <div className={styles.localizedGroup}>
        {LOCALES.map((lc) => (
          <div key={lc} className={styles.localizedRow}>
            <span className={`mono ${styles.langTag}`}>{LOCALE_SHORT[lc]}</span>
            {multiline ? (
              <textarea
                rows={rows}
                value={loc[lc]}
                onChange={(e) => onChange(lc, e.target.value)}
                placeholder={placeholder}
                className={styles.textarea}
                aria-label={`${label} (${LOCALE_SHORT[lc]})`}
              />
            ) : (
              <input
                value={loc[lc]}
                onChange={(e) => onChange(lc, e.target.value)}
                placeholder={placeholder}
                className={`mono ${styles.input}`}
                aria-label={`${label} (${LOCALE_SHORT[lc]})`}
              />
            )}
          </div>
        ))}
      </div>
      {LOCALES.map((lc) => {
        const msg = validateText(loc[lc], rules);
        return msg ? (
          <FieldError key={lc} msg={`${LOCALE_SHORT[lc]}: ${msg}`} />
        ) : null;
      })}
    </div>
  );
}

const TABS: { id: TabId; label: string }[] = [
  { id: "cereri", label: "Cereri" },
  { id: "feedback", label: "Feedback" },
  { id: "services", label: "Servicii & prețuri" },
  { id: "stats", label: "Statistici" },
  { id: "team", label: "Echipă" },
  { id: "projects", label: "Proiecte" },
  { id: "partners", label: "Parteneri" },
  { id: "contact", label: "Contact" },
  { id: "socials", label: "Social" },
];

/** Reviews per "Încarcă mai multe" step, and the most the API returns in one request. */
const FEEDBACK_PAGE = 20;
const FEEDBACK_MAX_LIMIT = 50;
/** How often the open Feedback tab looks for new reviews. */
const FEEDBACK_REFRESH_MS = 10_000;

/** The newest `total` reviews, in as many requests as that takes (`first` = already fetched). */
async function fetchFeedbackSpan(
  total: number,
  first?: FeedbackPage,
): Promise<FeedbackPage> {
  let page = first ?? (await fetchFeedback(Math.min(total, FEEDBACK_MAX_LIMIT), 0));
  const items = [...page.items];
  const seen = new Set(items.map((f) => f.id));
  let offset = items.length;
  while (offset < total && offset < page.count) {
    page = await fetchFeedback(Math.min(total - offset, FEEDBACK_MAX_LIMIT), offset);
    if (page.items.length === 0) break;
    offset += page.items.length;
    // A review posted between two requests shifts the next page by one.
    for (const f of page.items) {
      if (!seen.has(f.id)) items.push(f);
      seen.add(f.id);
    }
  }
  return { average: page.average, count: page.count, items };
}

/**
 * Bring the loaded list up to date without dropping any page already loaded, plus `extra`
 * older reviews. Reviews are never edited, so an identical top page, count and average mean
 * nothing changed and one request is enough; otherwise the whole loaded range is re-read.
 */
async function syncFeedback(
  prev: FeedbackPage | null,
  extra: number,
): Promise<FeedbackPage> {
  if (!prev) return fetchFeedbackSpan(FEEDBACK_PAGE);
  const loaded = prev.items.length;
  // New reviews push the loaded ones down: widen the range by as many (one request's worth
  // at most, so a flood of them cannot make every refresh re-read the whole table).
  const range = (count: number) => {
    const added = Math.min(FEEDBACK_MAX_LIMIT, Math.max(0, count - prev.count));
    return Math.max(FEEDBACK_PAGE, loaded + extra + added);
  };

  if (extra > 0) {
    const page = await fetchFeedback(extra, loaded);
    const known = new Set(prev.items.map((f) => f.id));
    if (page.count === prev.count && !page.items.some((f) => known.has(f.id))) {
      return { ...page, items: [...prev.items, ...page.items] };
    }
    return fetchFeedbackSpan(range(page.count));
  }

  const top = await fetchFeedback(
    Math.min(FEEDBACK_MAX_LIMIT, Math.max(FEEDBACK_PAGE, loaded)),
    0,
  );
  const unchanged =
    top.count === prev.count &&
    top.average === prev.average &&
    top.items.length <= loaded &&
    top.items.every((f, i) => f.id === prev.items[i].id);
  return unchanged ? prev : fetchFeedbackSpan(range(top.count), top);
}

/** "1 recenzie", "5 recenzii", "20 de recenzii". */
const reviewCount = (n: number): string => {
  if (n === 1) return "1 recenzie";
  const tail = n % 100;
  return n > 0 && (tail === 0 || tail >= 20) ? `${n} de recenzii` : `${n} recenzii`;
};

/**
 * The Feedback tab: the reviews left on /feedback, newest first. They are public as soon as
 * they are sent, so the only action is deleting one, with Cereri's two-step confirm. Mounted
 * only while its tab is open; meanwhile it refreshes itself whenever the page is visible.
 */
function FeedbackPanel({ onSessionExpired }: { onSessionExpired: () => void }) {
  const [feedback, setFeedback] = useState<FeedbackPage | null>(null);
  const [loading, setLoading] = useState<"refresh" | "more" | null>(null);
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteErrors, setDeleteErrors] = useState<Record<string, string>>({});

  // The list as the next request must see it, whatever render is on screen.
  const latest = useRef<FeedbackPage | null>(null);
  // One operation at a time: the automatic refresh waits for `busy`, and a click takes a new
  // ticket, so the answer of the refresh it overtook is dropped instead of undoing it.
  const ticket = useRef(0);
  const busy = useRef(false);

  const show = useCallback((next: FeedbackPage) => {
    latest.current = next;
    setFeedback(next);
  }, []);

  const load = useCallback(
    async (mode: "auto" | "refresh" | "more") => {
      if (mode === "auto" && busy.current) return;
      if (!getToken()) {
        onSessionExpired();
        return;
      }
      const mine = ++ticket.current;
      busy.current = true;
      if (mode !== "auto") {
        setError("");
        setLoading(mode);
      }
      try {
        const next = await syncFeedback(latest.current, mode === "more" ? FEEDBACK_PAGE : 0);
        if (mine !== ticket.current) return;
        show(next);
        setError("");
      } catch (err) {
        if (mine !== ticket.current) return;
        if (isUnauthorized(err)) {
          onSessionExpired();
          return;
        }
        setError(
          isNetworkError(err)
            ? "Serverul nu răspunde. Încearcă din nou."
            : "Nu s-au putut încărca recenziile.",
        );
      } finally {
        if (mine === ticket.current) {
          busy.current = false;
          setLoading(null);
        }
      }
    },
    [onSessionExpired, show],
  );

  useEffect(() => {
    // Data sync with the backend when the tab opens (setState happens inside). Intentional.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load("refresh");
    const refresh = () => {
      if (document.visibilityState === "visible") void load("auto");
    };
    const timer = window.setInterval(refresh, FEEDBACK_REFRESH_MS);
    // Back on a page left in the background: catch up now, not at the next tick.
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      ticket.current += 1; // drop whatever is still in flight
      busy.current = false;
    };
  }, [load]);

  // Arm the confirm for one review (disarms any other) and clear its previous error.
  const armDelete = (id: string) => {
    setConfirmId(id);
    setDeleteErrors((errs) => {
      const next = { ...errs };
      delete next[id];
      return next;
    });
  };

  const onDelete = async (id: string) => {
    const token = getToken();
    if (!token) {
      onSessionExpired();
      return;
    }
    const mine = ++ticket.current;
    busy.current = true;
    setLoading(null);
    setDeletingId(id);
    let deleted = false;
    try {
      await deleteFeedback(id, token);
      deleted = true;
      const prev = latest.current;
      if (prev) {
        show({
          ...prev,
          count: Math.max(0, prev.count - 1),
          items: prev.items.filter((f) => f.id !== id),
        });
      }
      setConfirmId((current) => (current === id ? null : current));
    } catch (err) {
      if (isUnauthorized(err)) {
        onSessionExpired();
        return;
      }
      const message = isNetworkError(err)
        ? "Serverul nu răspunde. Încearcă din nou."
        : err instanceof ApiError && err.status === 404
          ? "Recenzia nu mai există — a fost ștearsă deja."
          : "Nu s-a putut șterge recenzia.";
      setDeleteErrors((errs) => ({ ...errs, [id]: message }));
    } finally {
      setDeletingId(null);
      if (mine === ticket.current) {
        busy.current = false;
        // The average is the server's to compute.
        if (deleted) void load("auto");
      }
    }
  };

  const items = feedback?.items ?? [];
  const count = feedback?.count ?? 0;
  const average = count > 0 ? (feedback?.average ?? null) : null;

  return (
    <section className={styles.panel}>
      <div className={styles.panelHead}>
        <div>
          <h2 className={`mono ${styles.panelTitle}`}>FEEDBACK</h2>
          <p className={styles.panelHint}>
            Recenziile lăsate pe pagina publică, cele mai noi primele. Apar pe site
            imediat ce sunt trimise; lista se actualizează singură.
          </p>
        </div>
        <div className={styles.headerActions}>
          <Link
            href="/feedback"
            target="_blank"
            rel="noopener noreferrer"
            className={`mono ${styles.refreshBtn} ${styles.panelLink}`}
          >
            Pagina publică ↗
          </Link>
          <button
            type="button"
            onClick={() => void load("refresh")}
            disabled={loading !== null || deletingId !== null}
            className={`mono ${styles.refreshBtn}`}
          >
            {loading === "refresh" ? "Se încarcă…" : "↻ Reîmprospătează"}
          </button>
        </div>
      </div>

      {feedback && count > 0 && (
        <p className={`mono ${styles.fbSummary}`}>
          {average !== null && (
            <>
              <span className={styles.fbStars} aria-hidden="true">
                ★
              </span>
              <strong className={styles.fbAverage}>
                {average.toLocaleString("ro-RO", {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}
              </strong>
              <span>din 5</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span>{reviewCount(count)}</span>
        </p>
      )}

      {error && (
        <div className={`mono ${styles.gateError}`} role="alert">
          {error}
        </div>
      )}

      {feedback === null ? (
        !error && <p className={`mono ${styles.subsEmpty}`}>Se încarcă recenziile…</p>
      ) : count === 0 ? (
        !error && <p className={`mono ${styles.subsEmpty}`}>Nicio recenzie încă.</p>
      ) : (
        <div className={styles.subsList}>
          {items.map((f) => (
            <article key={f.id} className={styles.subCard}>
              <div className={styles.subHead}>
                <span className={styles.subName}>{f.name || "Anonim"}</span>
                <time dateTime={f.created_at} className={`mono ${styles.subTime}`}>
                  {formatDate(f.created_at)}
                </time>
              </div>
              <span
                role="img"
                aria-label={`${f.rating} din 5 stele`}
                className={styles.fbStars}
              >
                {"★".repeat(f.rating)}
                <span className={styles.fbStarsOff}>{"★".repeat(5 - f.rating)}</span>
              </span>
              {f.comment && <p className={styles.subMessage}>{f.comment}</p>}

              <div className={styles.subActions}>
                {confirmId === f.id ? (
                  <div className={styles.subConfirm}>
                    <span className={`mono ${styles.subConfirmLabel}`}>Sigur?</span>
                    <button
                      type="button"
                      onClick={() => void onDelete(f.id)}
                      disabled={deletingId !== null || loading === "more"}
                      className={`mono ${styles.subConfirmBtn}`}
                    >
                      {deletingId === f.id ? "Se șterge…" : "Confirmă"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmId(null)}
                      disabled={deletingId === f.id}
                      className={`mono ${styles.subCancelBtn}`}
                    >
                      Anulează
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => armDelete(f.id)}
                    className={`mono ${styles.subDeleteBtn}`}
                    aria-label={`Șterge recenzia de la ${f.name || "Anonim"}`}
                  >
                    Șterge
                  </button>
                )}
              </div>
              {deleteErrors[f.id] && (
                <p className={`mono ${styles.subDeleteError}`}>{deleteErrors[f.id]}</p>
              )}
            </article>
          ))}
        </div>
      )}

      {feedback && items.length < count && (
        <button
          type="button"
          onClick={() => void load("more")}
          disabled={loading !== null || deletingId !== null}
          className={`mono ${styles.addBtn}`}
        >
          {loading === "more" ? "Se încarcă…" : "Încarcă mai multe"}
        </button>
      )}
    </section>
  );
}

export default function AdminPage() {
  const [auth, setAuth] = useState<AuthState>("checking");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<TabId>("cereri");

  const [draft, setDraft] = useState<SiteData>(defaultSiteData);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Image upload (Parteneri + Proiecte tabs). `uploadingKey` identifies the row whose
  // upload is in flight (e.g. "partner:2" / "project:0"), so only that row shows a
  // spinner and a second upload can't start on top of it.
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState("");

  // Contact submissions (Cereri tab).
  const [submissions, setSubmissions] = useState<ContactSubmissionRecord[] | null>(
    null,
  );
  const [subsLoading, setSubsLoading] = useState(false);
  const [subsError, setSubsError] = useState("");

  // Deleting a submission (Cereri tab): two-step inline confirm. `confirmDeleteId`
  // is the row currently showing "Sigur?" (at most one at a time — arming another
  // row disarms the previous one); `deletingId` is the row whose DELETE request is
  // in flight; `deleteErrors` keeps a per-row message so a failed delete leaves the
  // row in place with a visible reason instead of failing silently.
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteErrors, setDeleteErrors] = useState<Record<string, string>>({});

  // Re-sending a lead to the CRM (Cereri tab, only offered when delivery failed).
  const [crmResendingId, setCrmResendingId] = useState<string | null>(null);
  const [crmErrors, setCrmErrors] = useState<Record<string, string>>({});

  // Validate any stored token on mount; show the login form if it's missing/invalid.
  useEffect(() => {
    const token = getToken();
    if (!token) {
      // Intentional post-mount setState: the server + first paint render "checking"
      // (localStorage is client-only), then we resolve auth here. SSR-safe by design.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAuth("unauthenticated");
      return;
    }
    let cancelled = false;
    fetchMe(token)
      .then(() => {
        if (!cancelled) setAuth("authenticated");
      })
      .catch(() => {
        if (cancelled) return;
        clearToken();
        setAuth("unauthenticated");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Once authenticated, load the current content from the API (cache as fallback).
  useEffect(() => {
    if (auth !== "authenticated") return;
    let cancelled = false;
    fetchContent()
      .then((remote) => {
        if (!cancelled) setDraft(mergeSiteData(remote));
      })
      .catch(() => {
        if (!cancelled) setDraft(loadSiteData());
      });
    return () => {
      cancelled = true;
    };
  }, [auth]);

  // Load contact submissions for the Cereri tab.
  const loadSubmissions = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setAuth("unauthenticated");
      return;
    }
    setSubsError("");
    setSubsLoading(true);
    try {
      const rows = await fetchSubmissions(token);
      setSubmissions(rows);
    } catch (err) {
      if (isUnauthorized(err)) {
        clearToken();
        setAuth("unauthenticated");
        return;
      }
      setSubsError(
        isNetworkError(err)
          ? "Serverul nu răspunde. Încearcă din nou."
          : "Nu s-au putut încărca cererile.",
      );
    } finally {
      setSubsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (auth !== "authenticated") return;
    // Fetches submissions (which setState internally) once authenticated — a data
    // sync with the backend, run only after auth resolves. Intentional.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSubmissions();
  }, [auth, loadSubmissions]);

  // Arm the two-step confirm for a row (clears any previously armed row/error).
  const armDeleteSubmission = (id: string) => {
    setConfirmDeleteId(id);
    setDeleteErrors((errs) => {
      if (!(id in errs)) return errs;
      const next = { ...errs };
      delete next[id];
      return next;
    });
  };

  const cancelDeleteSubmission = () => setConfirmDeleteId(null);

  // Actually delete a submission (second click, i.e. "Confirmă"). On success the
  // row is removed from state (which also drives the tab badge count) without a
  // page reload; on failure the row stays put and shows a message.
  const onDeleteSubmission = async (id: string) => {
    const token = getToken();
    if (!token) {
      setAuth("unauthenticated");
      return;
    }
    setDeletingId(id);
    try {
      await deleteSubmission(id, token);
      setSubmissions((subs) => subs?.filter((s) => s.id !== id) ?? subs);
      setConfirmDeleteId(null);
    } catch (err) {
      if (isUnauthorized(err)) {
        clearToken();
        setAuth("unauthenticated");
        return;
      }
      const message = isNetworkError(err)
        ? "Serverul nu răspunde. Încearcă din nou."
        : err instanceof ApiError && err.status === 404
          ? "Cererea nu mai există — a fost ștearsă deja."
          : "Nu s-a putut șterge cererea.";
      setDeleteErrors((errs) => ({ ...errs, [id]: message }));
    } finally {
      setDeletingId(null);
    }
  };

  // Put a failed lead back in the CRM outbox. The backend tries it again at once
  // and the badge shows "în așteptare" until the next refresh shows the outcome.
  const onResendToCrm = async (id: string) => {
    const token = getToken();
    if (!token) {
      setAuth("unauthenticated");
      return;
    }
    setCrmResendingId(id);
    setCrmErrors((errs) => {
      const next = { ...errs };
      delete next[id];
      return next;
    });
    try {
      const updated = await resendSubmissionToCrm(id, token);
      setSubmissions(
        (subs) =>
          subs?.map((s) =>
            s.id === id ? { ...s, crm_status: updated.crm_status } : s,
          ) ?? subs,
      );
    } catch (err) {
      if (isUnauthorized(err)) {
        clearToken();
        setAuth("unauthenticated");
        return;
      }
      const message = isNetworkError(err)
        ? "Serverul nu răspunde. Încearcă din nou."
        : err instanceof ApiError && err.status === 409
          ? "Integrarea CRM nu este configurată pe server."
          : "Nu s-a putut retrimite cererea în CRM.";
      setCrmErrors((errs) => ({ ...errs, [id]: message }));
    } finally {
      setCrmResendingId(null);
    }
  };

  const onLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const token = await apiLogin(username.trim(), password);
      setToken(token);
      setPassword("");
      setAuth("authenticated");
    } catch (err) {
      setLoginError(
        isNetworkError(err)
          ? "Serverul nu răspunde. Încearcă din nou."
          : "Utilizator sau parolă incorecte.",
      );
    } finally {
      setLoggingIn(false);
    }
  };

  // Handed to the Feedback tab: a missing or rejected token returns to the login form.
  const onSessionExpired = useCallback(() => {
    clearToken();
    setAuth("unauthenticated");
  }, []);

  const onLogout = () => {
    clearToken();
    setUsername("");
    setPassword("");
    setSubmissions(null);
    setConfirmDeleteId(null);
    setDeletingId(null);
    setDeleteErrors({});
    setAuth("unauthenticated");
  };

  // ---- services (all editable fields are localized) -------------------------
  const setService = (
    i: number,
    field: "name" | "desc" | "price",
    locale: Locale,
    val: string,
  ) =>
    setDraft((d) => ({
      ...d,
      services: d.services.map((s, idx) =>
        idx === i
          ? { ...s, [field]: { ...toLocalized(s[field]), [locale]: val } }
          : s,
      ),
    }));
  const addService = () =>
    setDraft((d) => ({
      ...d,
      services: [
        ...d.services,
        {
          id: genId("svc"),
          name: emptyLoc(),
          desc: emptyLoc(),
          price: { ro: PRICE_PLACEHOLDER, ru: "", en: "" },
        },
      ],
    }));
  const removeService = (i: number) =>
    setDraft((d) => ({ ...d, services: d.services.filter((_, idx) => idx !== i) }));

  // ---- stats (value is plain, label is localized) ---------------------------
  const setStat = (i: number, field: "value", val: string) =>
    setDraft((d) => ({
      ...d,
      stats: d.stats.map((s, idx) => (idx === i ? { ...s, [field]: val } : s)),
    }));
  const setStatLoc = (i: number, locale: Locale, val: string) =>
    setDraft((d) => ({
      ...d,
      stats: d.stats.map((s, idx) =>
        idx === i ? { ...s, label: { ...toLocalized(s.label), [locale]: val } } : s,
      ),
    }));
  const addStat = () =>
    setDraft((d) => ({
      ...d,
      stats: [...d.stats, { id: genId("stat"), value: "", label: emptyLoc() }],
    }));
  const removeStat = (i: number) =>
    setDraft((d) => ({ ...d, stats: d.stats.filter((_, idx) => idx !== i) }));

  // ---- team (name/photo/socials are plain, role/bio are localized) ----------
  const setTeam = (
    i: number,
    field: "name" | "photo" | SocialField,
    val: string,
  ) =>
    setDraft((d) => ({
      ...d,
      team: d.team.map((m, idx) => (idx === i ? { ...m, [field]: val } : m)),
    }));
  const setTeamLoc = (
    i: number,
    field: "role" | "bio",
    locale: Locale,
    val: string,
  ) =>
    setDraft((d) => ({
      ...d,
      team: d.team.map((m, idx) =>
        idx === i
          ? { ...m, [field]: { ...toLocalized(m[field]), [locale]: val } }
          : m,
      ),
    }));
  const addTeam = () =>
    setDraft((d) => ({
      ...d,
      team: [
        ...d.team,
        {
          id: genId("team"),
          name: "",
          role: emptyLoc(),
          bio: emptyLoc(),
          photo: "",
          website: "",
          linkedin: "",
          instagram: "",
          facebook: "",
          github: "",
        },
      ],
    }));
  const removeTeam = (i: number) =>
    setDraft((d) => ({ ...d, team: d.team.filter((_, idx) => idx !== i) }));

  // ---- company socials (footer) ---------------------------------------------
  const setSocial = (i: number, field: "type" | "url", val: string) =>
    setDraft((d) => ({
      ...d,
      socials: d.socials.map((s, idx) =>
        idx === i ? { ...s, [field]: val } : s,
      ),
    }));
  const addSocial = () =>
    setDraft((d) => ({
      ...d,
      socials: [...d.socials, { id: genId("so"), type: "website", url: "" }],
    }));
  const removeSocial = (i: number) =>
    setDraft((d) => ({ ...d, socials: d.socials.filter((_, idx) => idx !== i) }));

  // ---- partners -------------------------------------------------------------
  const setPartner = (
    i: number,
    field: "name" | "logo" | "url" | "preview",
    val: string,
  ) =>
    setDraft((d) => ({
      ...d,
      partners: d.partners.map((p, idx) =>
        idx === i ? { ...p, [field]: val } : p,
      ),
    }));
  const addPartner = () =>
    setDraft((d) => ({
      ...d,
      partners: [
        ...d.partners,
        { id: genId("p"), name: "", logo: "", url: "", preview: "" },
      ],
    }));
  const removePartner = (i: number) =>
    setDraft((d) => ({ ...d, partners: d.partners.filter((_, idx) => idx !== i) }));

  /**
   * Upload an image and hand the stored path to `apply`. The file itself is saved
   * immediately (it is named by a uuid, so an abandoned upload is just an orphan
   * file); the row that points at it only persists on Save, like every other field.
   * `upload` picks the endpoint: a project's full-page capture passes
   * `uploadCapture`, every other image goes through `uploadLogo`.
   */
  const uploadImage = async (
    key: string,
    file: File,
    apply: (url: string) => void,
    upload: (file: File, token: string) => Promise<string> = uploadLogo,
  ) => {
    const token = getToken();
    if (!token) {
      setAuth("unauthenticated");
      return;
    }
    setUploadingKey(key);
    setUploadError("");
    try {
      apply(await upload(file, token));
    } catch (err) {
      if (isUnauthorized(err)) {
        clearToken();
        setAuth("unauthenticated");
        return;
      }
      setUploadError(
        isNetworkError(err)
          ? "Serverul nu răspunde — imaginea nu a fost încărcată."
          : err instanceof Error
            ? err.message
            : "Încărcarea imaginii a eșuat.",
      );
    } finally {
      setUploadingKey(null);
    }
  };

  // ---- projects (name/links are plain, tag/desc are localized) --------------
  const setProject = (
    i: number,
    field: "name" | "url" | "appStore" | "playStore" | "demo",
    val: string,
  ) =>
    setDraft((d) => ({
      ...d,
      projects: d.projects.map((p, idx) =>
        idx === i ? { ...p, [field]: val } : p,
      ),
    }));
  const setProjectLoc = (
    i: number,
    field: "tag" | "desc",
    locale: Locale,
    val: string,
  ) =>
    setDraft((d) => ({
      ...d,
      projects: d.projects.map((p, idx) =>
        idx === i
          ? { ...p, [field]: { ...toLocalized(p[field]), [locale]: val } }
          : p,
      ),
    }));
  const addProject = () =>
    setDraft((d) => ({
      ...d,
      projects: [
        ...d.projects,
        {
          id: genId("proj"),
          name: "",
          tag: emptyLoc(),
          desc: emptyLoc(),
          url: "",
          appStore: "",
          playStore: "",
          images: [],
          fullPage: "",
          demo: "",
        },
      ],
    }));
  const removeProject = (i: number) =>
    setDraft((d) => ({ ...d, projects: d.projects.filter((_, idx) => idx !== i) }));
  /* By id, not by place: a capture can take seconds to upload, and a project removed meanwhile
     must not hand its capture to the one that moved up into its place. */
  const setProjectFullPage = (id: string, url: string) =>
    setDraft((d) => ({
      ...d,
      projects: d.projects.map((p) => (p.id === id ? { ...p, fullPage: url } : p)),
    }));

  const setProjectImages = (i: number, images: string[]) =>
    setDraft((d) => ({
      ...d,
      projects: d.projects.map((p, idx) => (idx === i ? { ...p, images } : p)),
    }));

  const addProjectImage = (i: number, url: string) =>
    setDraft((d) => ({
      ...d,
      projects: d.projects.map((p, idx) =>
        idx === i ? { ...p, images: [...p.images, url] } : p,
      ),
    }));

  const removeProjectImage = (i: number, imageIndex: number) =>
    setDraft((d) => ({
      ...d,
      projects: d.projects.map((p, idx) =>
        idx === i
          ? { ...p, images: p.images.filter((_, k) => k !== imageIndex) }
          : p,
      ),
    }));

  /** Move one screenshot within a project's gallery — the order is the rotation order. */
  const moveProjectImage = (i: number, imageIndex: number, delta: number) =>
    setDraft((d) => ({
      ...d,
      projects: d.projects.map((p, idx) => {
        if (idx !== i) return p;
        const target = imageIndex + delta;
        if (target < 0 || target >= p.images.length) return p;
        const images = [...p.images];
        [images[imageIndex], images[target]] = [images[target], images[imageIndex]];
        return { ...p, images };
      }),
    }));

  // ---- contacts -------------------------------------------------------------
  const setContact = (i: number, field: "type" | "value", val: string) =>
    setDraft((d) => ({
      ...d,
      contacts: d.contacts.map((c, idx) =>
        idx === i ? { ...c, [field]: val } : c,
      ),
    }));
  const addContact = () =>
    setDraft((d) => ({
      ...d,
      contacts: [...d.contacts, { id: genId("c"), type: "email", value: "" }],
    }));
  const removeContact = (i: number) =>
    setDraft((d) => ({ ...d, contacts: d.contacts.filter((_, idx) => idx !== i) }));

  // ---- QR codes (url/image are plain, label is localized) -------------------
  const setQr = (i: number, field: "url" | "image", val: string) =>
    setDraft((d) => ({
      ...d,
      qrCodes: d.qrCodes.map((q, idx) => (idx === i ? { ...q, [field]: val } : q)),
    }));
  const setQrLabel = (i: number, locale: Locale, val: string) =>
    setDraft((d) => ({
      ...d,
      qrCodes: d.qrCodes.map((q, idx) =>
        idx === i ? { ...q, label: { ...toLocalized(q.label), [locale]: val } } : q,
      ),
    }));
  const addQr = () =>
    setDraft((d) => ({
      ...d,
      qrCodes: [
        ...d.qrCodes,
        { id: genId("qr"), label: emptyLoc(), url: "", image: "" },
      ],
    }));
  const removeQr = (i: number) =>
    setDraft((d) => ({ ...d, qrCodes: d.qrCodes.filter((_, idx) => idx !== i) }));

  /**
   * Draw the QR for row `i`'s link in the browser and upload it as a PNG through the
   * same path as a hand-picked image, so `image` always ends up an `/api/uploads/…`
   * path (the CSP is `img-src 'self'` — no external QR service, no stored data: URL).
   * `qrcode` is imported here, on click, so it never ships in the public bundle.
   */
  const generateQr = async (i: number, url: string) => {
    const link = url.trim();
    if (!link || qrUrlError(link)) {
      setUploadError("Completează un link valid (http/https) înainte de generare.");
      return;
    }
    let file: File;
    try {
      const QRCode = (await import("qrcode")).default;
      const dataUrl = await QRCode.toDataURL(link, {
        errorCorrectionLevel: "M",
        margin: 2,
        width: 512,
        color: { dark: "#000000", light: "#ffffff" },
      });
      // Decode in place rather than `fetch(dataUrl)`: the CSP's connect-src may refuse data:.
      const bin = atob(dataUrl.slice(dataUrl.indexOf(",") + 1));
      const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
      file = new File([bytes], "qr.png", { type: "image/png" });
    } catch {
      setUploadError("Codul QR nu a putut fi generat.");
      return;
    }
    await uploadImage(`qr:${i}`, file, (path) => setQr(i, "image", path));
  };

  const hasErrors = draftHasErrors(draft);

  const onSave = async () => {
    if (hasErrors) return; // guard against forced clicks
    const token = getToken();
    if (!token) {
      setAuth("unauthenticated");
      return;
    }
    const clean = sanitizeDraft(draft);
    setSaveError("");
    setSaving(true);
    try {
      await saveContent(clean, token);
      setDraft(clean); // reflect the sanitized values in the editor
      saveSiteData(clean); // refresh the offline cache
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      if (isUnauthorized(err)) {
        // Token expired/invalid — send the admin back to the login form.
        clearToken();
        setAuth("unauthenticated");
        return;
      }
      setSaveError(
        isNetworkError(err)
          ? "Serverul nu răspunde — modificările nu au fost salvate."
          : "Salvarea a eșuat. Încearcă din nou.",
      );
    } finally {
      setSaving(false);
    }
  };
  // Reset only the editor draft to defaults; the admin must Save to persist it.
  const onReset = () => {
    setDraft(defaultSiteData);
    setSaveError("");
  };

  if (auth === "checking") {
    return (
      <main className={`mono ${styles.checking}`}>Se verifică accesul…</main>
    );
  }

  if (auth === "unauthenticated") {
    return (
      <main className={styles.gate}>
        <form onSubmit={onLogin} className={styles.gateBox}>
          <div className={`mono ${styles.gateLabel}`}>◆ TBS_DIGITAL · ADMIN</div>
          <h1 className={`disp ${styles.gateTitle}`}>Acces restricționat</h1>
          <p className={styles.gateText}>
            Autentifică-te pentru a edita conținutul site-ului.
          </p>
          <input
            autoFocus
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Utilizator"
            className={`mono ${styles.loginInput}`}
            disabled={loggingIn}
          />
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Parolă"
            className={`mono ${styles.loginInput}`}
            disabled={loggingIn}
          />
          {loginError && (
            <div className={`mono ${styles.gateError}`}>{loginError}</div>
          )}
          <button
            type="submit"
            className={`mono ${styles.gateBtn}`}
            disabled={loggingIn}
          >
            {loggingIn ? "Se autentifică…" : "Autentifică-te ↗"}
          </button>
          <Link href="/" className={`mono ${styles.gateBack}`}>
            ← Înapoi la site
          </Link>
        </form>
      </main>
    );
  }

  // grid numbers for the /03 cards (estimator-only entries don't get one)
  let gridNo = 0;
  const svcLabels = draft.services.map((s) =>
    s.estimatorOnly ? "Doar în estimator" : `/${String(++gridNo).padStart(2, "0")}`,
  );

  const submissionCount = submissions?.length ?? 0;
  const isEditing = tab !== "cereri" && tab !== "feedback";

  return (
    <main className={styles.wrap}>
      <header className={styles.header}>
        <div>
          <div className={`mono ${styles.kicker}`}>◆ PANOU DE ADMINISTRARE</div>
          <h1 className={`disp ${styles.title}`}>Editează conținutul site-ului</h1>
          <p className={styles.sub}>
            Adaugă, editează sau șterge orice element. Modificările se salvează
            pe server și apar pe site pentru toți vizitatorii.
          </p>
        </div>
        <div className={styles.headerActions}>
          <Link href="/" className={`mono ${styles.viewSite}`}>
            Vezi site-ul ↗
          </Link>
          <button type="button" onClick={onLogout} className={`mono ${styles.logout}`}>
            Deconectare
          </button>
        </div>
      </header>

      {/* ---------- tab bar ---------- */}
      <nav className={styles.tabBar} aria-label="Secțiuni admin">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`mono ${styles.tab} ${tab === t.id ? styles.tabActive : ""}`}
            aria-current={tab === t.id ? "page" : undefined}
          >
            {t.label}
            {t.id === "cereri" && submissionCount > 0 && (
              <span className={`mono ${styles.tabBadge}`}>{submissionCount}</span>
            )}
          </button>
        ))}
      </nav>

      <div className={styles.sections}>
        {/* ---------- Cereri (submissions) — read-only ---------- */}
        {tab === "cereri" && (
          <section className={styles.panel}>
            <div className={styles.panelHead}>
              <div>
                <h2 className={`mono ${styles.panelTitle}`}>CERERI PRIMITE</h2>
                <p className={styles.panelHint}>
                  Cererile trimise prin formularul de contact, cele mai noi
                  primele.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadSubmissions()}
                disabled={subsLoading}
                className={`mono ${styles.refreshBtn}`}
              >
                {subsLoading ? "Se încarcă…" : "↻ Reîmprospătează"}
              </button>
            </div>

            {subsError && (
              <div className={`mono ${styles.gateError}`}>{subsError}</div>
            )}

            {subsLoading && submissions === null ? (
              <p className={`mono ${styles.subsEmpty}`}>Se încarcă cererile…</p>
            ) : submissionCount === 0 && !subsError ? (
              <p className={`mono ${styles.subsEmpty}`}>Nicio cerere încă.</p>
            ) : (
              <div className={styles.subsList}>
                {submissions?.map((s) => (
                  <article key={s.id} className={styles.subCard}>
                    <div className={styles.subHead}>
                      <span className={styles.subName}>{s.name}</span>
                      <time className={`mono ${styles.subTime}`}>
                        {formatDate(s.created_at)}
                      </time>
                    </div>
                    <div className={styles.subMeta}>
                      <a href={`mailto:${s.email}`} className={`mono ${styles.subLink}`}>
                        {s.email}
                      </a>
                      {s.phone && (
                        <a href={`tel:${s.phone}`} className={`mono ${styles.subLink}`}>
                          {s.phone}
                        </a>
                      )}
                    </div>
                    {(s.project || s.estimate) && (
                      <div className={`mono ${styles.subEstimate}`}>
                        {s.project && <span>{s.project}</span>}
                        {s.estimate && (
                          <span className={styles.subEstimateVal}>{s.estimate}</span>
                        )}
                      </div>
                    )}
                    {s.message && <p className={styles.subMessage}>{s.message}</p>}

                    <div className={styles.subActions}>
                      {s.crm_status && (
                        <span
                          className={`mono ${styles.subCrm}`}
                          data-crm={s.crm_status}
                        >
                          {CRM_LABELS[s.crm_status]}
                        </span>
                      )}
                      {s.crm_status === "failed" && (
                        <button
                          type="button"
                          onClick={() => void onResendToCrm(s.id)}
                          disabled={crmResendingId === s.id}
                          className={`mono ${styles.subCrmResendBtn}`}
                        >
                          {crmResendingId === s.id ? "Se retrimite…" : "Retrimite în CRM"}
                        </button>
                      )}
                      {confirmDeleteId === s.id ? (
                        <div className={styles.subConfirm}>
                          <span className={`mono ${styles.subConfirmLabel}`}>
                            Sigur?
                          </span>
                          <button
                            type="button"
                            onClick={() => void onDeleteSubmission(s.id)}
                            disabled={deletingId === s.id}
                            className={`mono ${styles.subConfirmBtn}`}
                          >
                            {deletingId === s.id ? "Se șterge…" : "Confirmă"}
                          </button>
                          <button
                            type="button"
                            onClick={cancelDeleteSubmission}
                            disabled={deletingId === s.id}
                            className={`mono ${styles.subCancelBtn}`}
                          >
                            Anulează
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => armDeleteSubmission(s.id)}
                          className={`mono ${styles.subDeleteBtn}`}
                          aria-label={`Șterge cererea de la ${s.name}`}
                        >
                          Șterge
                        </button>
                      )}
                    </div>
                    {deleteErrors[s.id] && (
                      <p className={`mono ${styles.subDeleteError}`}>
                        {deleteErrors[s.id]}
                      </p>
                    )}
                    {crmErrors[s.id] && (
                      <p className={`mono ${styles.subDeleteError}`}>
                        {crmErrors[s.id]}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ---------- Feedback (public reviews) ---------- */}
        {tab === "feedback" && <FeedbackPanel onSessionExpired={onSessionExpired} />}

        {/* ---------- services & prices (single source for /03 + estimator) ---------- */}
        {tab === "services" && (
          <section className={styles.panel}>
            <h2 className={`mono ${styles.panelTitle}`}>SERVICII & PREȚURI</h2>
            <p className={styles.panelHint}>
              Numele și prețul apar atât pe cardurile din /03, cât și în estimator —
              editează o singură dată. Prețul apare în estimator; lasă „...” pentru
              necunoscut.
            </p>
            <div className={styles.grid2}>
              {draft.services.map((s, i) => (
                <div key={s.id} className={styles.rowCard}>
                  <div className={styles.rowHead}>
                    <span className={`mono ${styles.rowTag}`}>{svcLabels[i]}</span>
                    <button
                      type="button"
                      onClick={() => removeService(i)}
                      className={styles.removeBtn}
                      aria-label="Șterge serviciul"
                    >
                      ✕
                    </button>
                  </div>
                  <LocalizedField
                    label="Nume"
                    value={s.name}
                    onChange={(lc, v) => setService(i, "name", lc, v)}
                    rules={RULES.serviceName}
                  />
                  <LocalizedField
                    label="Preț (estimator)"
                    value={s.price}
                    onChange={(lc, v) => setService(i, "price", lc, v)}
                    rules={RULES.servicePrice}
                    placeholder="ex. €500"
                  />
                  {!s.estimatorOnly && (
                    <LocalizedField
                      label="Descriere (card /03)"
                      value={s.desc}
                      onChange={(lc, v) => setService(i, "desc", lc, v)}
                      rules={RULES.serviceDesc}
                      multiline
                    />
                  )}
                </div>
              ))}
            </div>
            <button type="button" onClick={addService} className={`mono ${styles.addBtn}`}>
              + Adaugă serviciu
            </button>
          </section>
        )}

        {/* ---------- stats ---------- */}
        {tab === "stats" && (
          <section className={styles.panel}>
            <h2 className={`mono ${styles.panelTitle}`}>STATISTICI (/02)</h2>
            <p className={styles.panelHint}>
              Lasă gol pentru a păstra o casetă ca placeholder.
            </p>
            <div className={styles.grid2}>
              {draft.stats.map((s, i) => (
                <div key={s.id} className={styles.rowCard}>
                  <div className={styles.rowHead}>
                    <span className={`mono ${styles.rowTag}`}>Statistică {i + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeStat(i)}
                      className={styles.removeBtn}
                      aria-label="Șterge statistica"
                    >
                      ✕
                    </button>
                  </div>
                  <label className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>Valoare</span>
                    <input
                      value={s.value}
                      onChange={(e) => setStat(i, "value", e.target.value)}
                      placeholder="ex. 50+"
                      className={`mono ${styles.input}`}
                    />
                    <FieldError msg={validateText(s.value, RULES.statValue)} />
                  </label>
                  <LocalizedField
                    label="Etichetă"
                    value={s.label}
                    onChange={(lc, v) => setStatLoc(i, lc, v)}
                    rules={RULES.statLabel}
                    placeholder="ex. PROIECTE LIVRATE"
                  />
                </div>
              ))}
            </div>
            <button type="button" onClick={addStat} className={`mono ${styles.addBtn}`}>
              + Adaugă statistică
            </button>
          </section>
        )}

        {/* ---------- team ---------- */}
        {tab === "team" && (
          <section className={styles.panel}>
            <h2 className={`mono ${styles.panelTitle}`}>ECHIPĂ (/05)</h2>
            <p className={styles.panelHint}>
              Lasă gol pentru a păstra o casetă ca placeholder.
            </p>
            <div className={styles.grid2}>
              {draft.team.map((m, i) => (
                <div key={m.id} className={styles.rowCard}>
                  <div className={styles.rowHead}>
                    <span className={`mono ${styles.rowTag}`}>Membru {i + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeTeam(i)}
                      className={styles.removeBtn}
                      aria-label="Șterge membrul"
                    >
                      ✕
                    </button>
                  </div>
                  <label className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>Nume</span>
                    <input
                      value={m.name}
                      onChange={(e) => setTeam(i, "name", e.target.value)}
                      placeholder="ex. Ion Popescu"
                      className={`mono ${styles.input}`}
                    />
                    <FieldError msg={validateText(m.name, RULES.teamName)} />
                  </label>
                  <LocalizedField
                    label="Rol"
                    value={m.role}
                    onChange={(lc, v) => setTeamLoc(i, "role", lc, v)}
                    rules={RULES.teamRole}
                    placeholder="ex. Full-stack Developer"
                  />
                  <LocalizedField
                    label="Bio"
                    value={m.bio}
                    onChange={(lc, v) => setTeamLoc(i, "bio", lc, v)}
                    rules={RULES.teamBio}
                    multiline
                  />

                  <div className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>Fotografie</span>
                    <div className={styles.logoRow}>
                      {m.photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={mediaUrl(m.photo)}
                          alt={m.name || "Fotografie membru"}
                          className={styles.logoPreview}
                        />
                      ) : (
                        <span className={`mono ${styles.logoEmpty}`}>
                          fără fotografie
                        </span>
                      )}
                      <div className={styles.logoActions}>
                        <label className={`mono ${styles.uploadBtn}`}>
                          {uploadingKey === `team:${i}`
                            ? "Se încarcă…"
                            : "Încarcă poza"}
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            disabled={uploadingKey !== null}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              if (file)
                                void uploadImage(`team:${i}`, file, (url) =>
                                  setTeam(i, "photo", url),
                                );
                            }}
                            className={styles.fileInput}
                          />
                        </label>
                        {m.photo && (
                          <button
                            type="button"
                            onClick={() => setTeam(i, "photo", "")}
                            className={`mono ${styles.linkBtn}`}
                          >
                            Elimină
                          </button>
                        )}
                      </div>
                    </div>
                    <FieldError msg={validateText(m.photo, RULES.teamPhoto)} />
                  </div>

                  {SOCIAL_FIELDS.map((field) => (
                    <label key={field} className={styles.field}>
                      <span className={`mono ${styles.fieldLabel}`}>
                        {SOCIAL_LABEL[field]}
                      </span>
                      <input
                        value={m[field]}
                        onChange={(e) => setTeam(i, field, e.target.value)}
                        placeholder="lasă gol = fără iconiță"
                        className={`mono ${styles.input}`}
                      />
                      <FieldError
                        msg={validateText(m[field], RULES.teamSocial)}
                      />
                    </label>
                  ))}
                </div>
              ))}
            </div>
            <button type="button" onClick={addTeam} className={`mono ${styles.addBtn}`}>
              + Adaugă membru
            </button>
          </section>
        )}

        {/* ---------- company socials (footer) ---------- */}
        {tab === "socials" && (
          <section className={styles.panel}>
            <h2 className={`mono ${styles.panelTitle}`}>SOCIAL (FOOTER)</h2>
            <p className={styles.panelHint}>
              Iconițele companiei din footer. Fiecare apare doar dacă îi completezi
              linkul — un câmp gol înseamnă pur și simplu că iconița nu se afișează,
              niciodată un link mort.
            </p>
            <div className={styles.grid2}>
              {draft.socials.map((s, i) => (
                <div key={s.id} className={styles.rowCard}>
                  <div className={styles.rowHead}>
                    <span className={`mono ${styles.rowTag}`}>
                      {SOCIAL_LABEL[s.type]}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeSocial(i)}
                      className={styles.removeBtn}
                      aria-label="Șterge rețeaua"
                    >
                      ✕
                    </button>
                  </div>
                  <label className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>Rețea</span>
                    <select
                      value={s.type}
                      onChange={(e) => setSocial(i, "type", e.target.value)}
                      className={`mono ${styles.input}`}
                    >
                      {SOCIAL_NETWORKS.map((n) => (
                        <option key={n} value={n}>
                          {SOCIAL_LABEL[n]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>Link</span>
                    <input
                      value={s.url}
                      onChange={(e) => setSocial(i, "url", e.target.value)}
                      placeholder={SOCIAL_PLACEHOLDER[s.type]}
                      className={`mono ${styles.input}`}
                    />
                    {SOCIAL_HINT[s.type] && (
                      <span className={styles.fieldHint}>{SOCIAL_HINT[s.type]}</span>
                    )}
                    <FieldError msg={validateText(s.url, RULES.socialUrl)} />
                  </label>
                </div>
              ))}
            </div>
            <button type="button" onClick={addSocial} className={`mono ${styles.addBtn}`}>
              + Adaugă rețea
            </button>
          </section>
        )}

        {/* ---------- partners ---------- */}
        {tab === "partners" && (
          <section className={styles.panel}>
            <h2 className={`mono ${styles.panelTitle}`}>PARTENERI</h2>
            <p className={styles.panelHint}>
              Logo-ul apare în secțiunea „Partenerii noștri” și trimite către
              site-ul partenerului. Încarcă un PNG, JPG sau WebP de max 8 MB —
              ideal alb, pe fundal transparent (site-ul are fundal închis).
            </p>
            {uploadError && (
              <p className={`mono ${styles.fieldError}`}>{uploadError}</p>
            )}
            <div className={styles.grid2}>
              {draft.partners.map((p, i) => (
                <div key={p.id} className={styles.rowCard}>
                  <div className={styles.rowHead}>
                    <span className={`mono ${styles.rowTag}`}>Partener {i + 1}</span>
                    <button
                      type="button"
                      onClick={() => removePartner(i)}
                      className={styles.removeBtn}
                      aria-label="Șterge partenerul"
                    >
                      ✕
                    </button>
                  </div>
                  <label className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>Nume</span>
                    <input
                      value={p.name}
                      onChange={(e) => setPartner(i, "name", e.target.value)}
                      className={`mono ${styles.input}`}
                    />
                    <FieldError msg={validateText(p.name, RULES.partner)} />
                  </label>
                  <label className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>Site</span>
                    <input
                      value={p.url}
                      onChange={(e) => setPartner(i, "url", e.target.value)}
                      placeholder="https://exemplu.md"
                      className={`mono ${styles.input}`}
                    />
                    <FieldError msg={validateText(p.url, RULES.partnerUrl)} />
                  </label>
                  <div className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>Logo</span>
                    <div className={styles.logoRow}>
                      {p.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={mediaUrl(p.logo)}
                          alt={p.name || "Logo partener"}
                          className={styles.logoPreview}
                        />
                      ) : (
                        <span className={`mono ${styles.logoEmpty}`}>
                          fără logo
                        </span>
                      )}
                      <div className={styles.logoActions}>
                        <label className={`mono ${styles.uploadBtn}`}>
                          {uploadingKey === `partner:${i}`
                            ? "Se încarcă…"
                            : "Încarcă logo"}
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            disabled={uploadingKey !== null}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              // Reset the input so re-picking the same file fires onChange again.
                              e.target.value = "";
                              if (file)
                                void uploadImage(`partner:${i}`, file, (url) =>
                                  setPartner(i, "logo", url),
                                );
                            }}
                            className={styles.fileInput}
                          />
                        </label>
                        {p.logo && (
                          <button
                            type="button"
                            onClick={() => setPartner(i, "logo", "")}
                            className={`mono ${styles.linkBtn}`}
                          >
                            Elimină
                          </button>
                        )}
                      </div>
                    </div>
                    <FieldError msg={validateText(p.logo, RULES.partnerLogo)} />
                  </div>

                  <div className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>
                      Previzualizare site (la hover)
                    </span>
                    <div className={styles.logoRow}>
                      {p.preview ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={mediaUrl(p.preview)}
                          alt={`Previzualizare ${p.name}`}
                          className={styles.logoPreview}
                        />
                      ) : (
                        <span className={`mono ${styles.logoEmpty}`}>
                          fără previzualizare
                        </span>
                      )}
                      <div className={styles.logoActions}>
                        <label className={`mono ${styles.uploadBtn}`}>
                          {uploadingKey === `preview:${i}`
                            ? "Se încarcă…"
                            : "Încarcă imaginea"}
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            disabled={uploadingKey !== null}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              if (file)
                                void uploadImage(`preview:${i}`, file, (url) =>
                                  setPartner(i, "preview", url),
                                );
                            }}
                            className={styles.fileInput}
                          />
                        </label>
                        {p.preview && (
                          <button
                            type="button"
                            onClick={() => setPartner(i, "preview", "")}
                            className={`mono ${styles.linkBtn}`}
                          >
                            Elimină
                          </button>
                        )}
                      </div>
                    </div>
                    <FieldError
                      msg={validateText(p.preview, RULES.partnerPreview)}
                    />
                  </div>
                </div>
              ))}
            </div>
            <button type="button" onClick={addPartner} className={`mono ${styles.addBtn}`}>
              + Adaugă partener
            </button>
          </section>
        )}

        {/* ---------- projects ---------- */}
        {tab === "projects" && (
          <section className={styles.panel}>
            <h2 className={`mono ${styles.panelTitle}`}>PROIECTE</h2>
            <p className={styles.panelHint}>
              Cardurile din secțiunea „Proiecte pe care le-am creat”. Imaginile se
              rotesc automat pe card și se deschid mărite la click — prima imagine
              este cea afișată întâi. Butoanele App Store / Google Play apar doar
              dacă le completezi linkul, iar vizitatorul vede butonul potrivit
              dispozitivului lui.
            </p>
            {uploadError && (
              <p className={`mono ${styles.fieldError}`}>{uploadError}</p>
            )}
            <div className={styles.grid2}>
              {draft.projects.map((p, i) => (
                <div key={p.id} className={styles.rowCard}>
                  <div className={styles.rowHead}>
                    <span className={`mono ${styles.rowTag}`}>Proiect {i + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeProject(i)}
                      className={styles.removeBtn}
                      aria-label="Șterge proiectul"
                    >
                      ✕
                    </button>
                  </div>

                  <label className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>Nume</span>
                    <input
                      value={p.name}
                      onChange={(e) => setProject(i, "name", e.target.value)}
                      className={`mono ${styles.input}`}
                    />
                    <FieldError msg={validateText(p.name, RULES.projectName)} />
                  </label>

                  <LocalizedField
                    label="Categorie (ex: APLICAȚIE MOBILĂ)"
                    value={p.tag}
                    onChange={(lc, v) => setProjectLoc(i, "tag", lc, v)}
                    rules={RULES.projectTag}
                  />

                  <LocalizedField
                    label="Descriere"
                    value={p.desc}
                    onChange={(lc, v) => setProjectLoc(i, "desc", lc, v)}
                    rules={RULES.projectDesc}
                    multiline
                    rows={3}
                  />

                  <label className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>Link proiect</span>
                    <input
                      value={p.url}
                      onChange={(e) => setProject(i, "url", e.target.value)}
                      placeholder="https://exemplu.md"
                      className={`mono ${styles.input}`}
                    />
                    <FieldError msg={validateText(p.url, RULES.projectUrl)} />
                  </label>

                  <label className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>
                      Link App Store (iOS)
                    </span>
                    <input
                      value={p.appStore}
                      onChange={(e) => setProject(i, "appStore", e.target.value)}
                      placeholder="https://apps.apple.com/..."
                      className={`mono ${styles.input}`}
                    />
                    <FieldError
                      msg={validateText(p.appStore, RULES.projectAppStore)}
                    />
                  </label>

                  <label className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>
                      Link Google Play (Android)
                    </span>
                    <input
                      value={p.playStore}
                      onChange={(e) => setProject(i, "playStore", e.target.value)}
                      placeholder="https://play.google.com/store/apps/..."
                      className={`mono ${styles.input}`}
                    />
                    <FieldError
                      msg={validateText(p.playStore, RULES.projectPlayStore)}
                    />
                  </label>

                  <div className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>
                      Captura întregului site
                    </span>
                    <div className={styles.logoRow}>
                      {p.fullPage ? (
                        // A capture is a whole site tall: fetch it only once its card
                        // scrolls into view. The thumbnail shows its top.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={mediaUrl(p.fullPage)}
                          alt={`Captura întregului site ${p.name}`}
                          loading="lazy"
                          className={styles.shotThumb}
                        />
                      ) : (
                        <span className={`mono ${styles.logoEmpty}`}>
                          fără captură
                        </span>
                      )}
                      <div className={styles.logoActions}>
                        <label className={`mono ${styles.uploadBtn}`}>
                          {uploadingKey === `capture:${p.id}`
                            ? "Se încarcă…"
                            : "Încarcă captura"}
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            disabled={uploadingKey !== null}
                            aria-describedby={`capture-hint-${i}`}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              if (!file) return;
                              // the server's own limit, said before the upload: past ~10 MB
                              // the request is stopped before the route can explain
                              if (file.size > CAPTURE_MAX_BYTES) {
                                setUploadError(
                                  "Captură prea mare (max 8 MB). Salveaz-o ca JPG sau WebP.",
                                );
                                return;
                              }
                              const id = p.id;
                              void uploadImage(
                                `capture:${id}`,
                                file,
                                (url) => setProjectFullPage(id, url),
                                uploadCapture,
                              );
                            }}
                            className={styles.fileInput}
                          />
                        </label>
                        {p.fullPage && (
                          <button
                            type="button"
                            onClick={() => setProjectFullPage(p.id, "")}
                            className={`mono ${styles.linkBtn}`}
                          >
                            Elimină
                          </button>
                        )}
                      </div>
                    </div>
                    <p id={`capture-hint-${i}`} className={styles.fieldHint}>
                      Un PNG, JPG sau WebP cu tot site-ul, de sus până jos, lat de cel
                      puțin 1080px; cel mult 8 MB și 24 de megapixeli (de ex. 1440×16600
                      px). Se păstrează la 1080px lățime, cel mult primii 12000px. Ecranul
                      din /portofoliu îl derulează; fără el, arată prima imagine de mai jos.
                      Fără date personale reale — folosește date demo.
                    </p>
                    <FieldError
                      msg={validateText(p.fullPage ?? "", RULES.projectFullPage)}
                    />
                  </div>

                  {/* A div with a real <label>, not a wrapping one: the hint stays out of the
                      input's name and is read as its description instead. */}
                  <div className={styles.field}>
                    <label
                      htmlFor={`demo-${i}`}
                      className={`mono ${styles.fieldLabel}`}
                    >
                      Demo interactiv
                    </label>
                    <input
                      id={`demo-${i}`}
                      value={p.demo ?? ""}
                      onChange={(e) => setProject(i, "demo", e.target.value)}
                      placeholder="/projects/demo/<id>/demo.json"
                      aria-describedby={`demo-hint-${i}`}
                      className={`mono ${styles.input}`}
                    />
                    <p id={`demo-hint-${i}`} className={styles.fieldHint}>
                      Câteva pagini ale site-ului, cu butoanele lor, pe care vizitatorul le
                      apasă în ecranul din /portofoliu; tot ce e funcțional îl trimite pe
                      site-ul real. Aici e calea manifestului lor, generat de tools/site-demo
                      (vezi README-ul lui). Gol = fără demo. Când site-ul se schimbă,
                      regenerează-l odată cu captura.
                    </p>
                    <FieldError msg={validateText(p.demo ?? "", RULES.projectDemo)} />
                  </div>

                  <div className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>
                      Imagini ({p.images.length}) — prima apare pe carduri și, fără
                      captură, pe ecran
                    </span>
                    <div className={styles.shotList}>
                      {p.images.map((src, k) => (
                        <div key={src} className={styles.shotRow}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={mediaUrl(src)}
                            alt={`${p.name} — captură ${k + 1}`}
                            className={styles.shotThumb}
                          />
                          <div className={styles.shotBtns}>
                            <button
                              type="button"
                              onClick={() => moveProjectImage(i, k, -1)}
                              disabled={k === 0}
                              className={`mono ${styles.moveBtn}`}
                              aria-label="Mută mai sus"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              onClick={() => moveProjectImage(i, k, 1)}
                              disabled={k === p.images.length - 1}
                              className={`mono ${styles.moveBtn}`}
                              aria-label="Mută mai jos"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={() => removeProjectImage(i, k)}
                              className={styles.removeBtn}
                              aria-label="Șterge imaginea"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                      {p.images.length === 0 && (
                        <span className={`mono ${styles.logoEmpty}`}>
                          nicio imagine — cardul afișează „ÎN CURÂND”
                        </span>
                      )}
                    </div>
                    <label className={`mono ${styles.uploadBtn}`}>
                      {uploadingKey === `project:${i}`
                        ? "Se încarcă…"
                        : "+ Adaugă imagine"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        disabled={uploadingKey !== null}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (file)
                            void uploadImage(`project:${i}`, file, (url) =>
                              addProjectImage(i, url),
                            );
                        }}
                        className={styles.fileInput}
                      />
                    </label>
                    {p.images.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setProjectImages(i, [])}
                        className={`mono ${styles.linkBtn}`}
                      >
                        Elimină toate imaginile
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <button type="button" onClick={addProject} className={`mono ${styles.addBtn}`}>
              + Adaugă proiect
            </button>
          </section>
        )}

        {/* ---------- contacts ---------- */}
        {tab === "contact" && (
          <section className={styles.panel}>
            <h2 className={`mono ${styles.panelTitle}`}>CONTACT</h2>
            <p className={styles.panelHint}>
              „Email” devine link mailto, „Telefon” devine link tel, „Altul” apare
              ca text simplu.
            </p>
            <div className={styles.grid2}>
              {draft.contacts.map((c, i) => (
                <div key={c.id} className={styles.rowCard}>
                  <div className={styles.rowHead}>
                    <span className={`mono ${styles.rowTag}`}>Contact {i + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeContact(i)}
                      className={styles.removeBtn}
                      aria-label="Șterge contactul"
                    >
                      ✕
                    </button>
                  </div>
                  <label className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>Tip</span>
                    <select
                      value={c.type}
                      onChange={(e) =>
                        setContact(i, "type", e.target.value as ContactType)
                      }
                      className={`mono ${styles.input}`}
                    >
                      <option value="email">Email</option>
                      <option value="phone">Telefon</option>
                      <option value="other">Altul</option>
                    </select>
                  </label>
                  <label className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>Valoare</span>
                    <input
                      value={c.value}
                      onChange={(e) => setContact(i, "value", e.target.value)}
                      placeholder={
                        c.type === "email"
                          ? "ex. contact@tbsdigital.ro"
                          : c.type === "phone"
                            ? "ex. +373 600 00 000"
                            : "ex. Chișinău, MD"
                      }
                      className={`mono ${styles.input}`}
                    />
                    <FieldError msg={validateText(c.value, contactRules(c.type))} />
                  </label>
                </div>
              ))}
            </div>
            <button type="button" onClick={addContact} className={`mono ${styles.addBtn}`}>
              + Adaugă contact
            </button>
          </section>
        )}

        {/* ---------- QR codes (contact tab, second panel) ---------- */}
        {tab === "contact" && (
          <section className={styles.panel}>
            <h2 className={`mono ${styles.panelTitle}`}>QR CODES</h2>
            <p className={styles.panelHint}>
              Încarcă imaginea unui cod QR (PNG, JPG sau WebP) sau generează-l din
              link. Un cod apare pe site doar dacă are imagine.
            </p>
            {uploadError && (
              <p className={`mono ${styles.fieldError}`}>{uploadError}</p>
            )}
            <div className={styles.grid2}>
              {draft.qrCodes.map((q, i) => (
                <div key={q.id} className={styles.rowCard}>
                  <div className={styles.rowHead}>
                    <span className={`mono ${styles.rowTag}`}>QR {i + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeQr(i)}
                      className={styles.removeBtn}
                      aria-label="Șterge codul QR"
                    >
                      ✕
                    </button>
                  </div>
                  <LocalizedField
                    label="Etichetă QR"
                    value={q.label}
                    onChange={(lc, v) => setQrLabel(i, lc, v)}
                    rules={RULES.qrLabel}
                    placeholder="ex. Telegram"
                  />
                  <label className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>Link QR</span>
                    <input
                      value={q.url}
                      onChange={(e) => setQr(i, "url", e.target.value)}
                      placeholder="ex. https://t.me/tbsdigital"
                      className={`mono ${styles.input}`}
                    />
                    <FieldError msg={qrUrlError(q.url)} />
                  </label>

                  <div className={styles.field}>
                    <span className={`mono ${styles.fieldLabel}`}>Imagine QR</span>
                    <div className={styles.logoRow}>
                      {q.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={mediaUrl(q.image)}
                          alt={toLocalized(q.label).ro || "Cod QR"}
                          className={styles.qrPreview}
                        />
                      ) : (
                        <span className={`mono ${styles.logoEmpty}`}>
                          Fără imagine — nu apare pe site
                        </span>
                      )}
                      <div className={styles.logoActions}>
                        <label className={`mono ${styles.uploadBtn}`}>
                          {uploadingKey === `qr:${i}`
                            ? "Se încarcă…"
                            : "Încarcă imagine"}
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            disabled={uploadingKey !== null}
                            aria-label="Încarcă imaginea QR"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              if (file)
                                void uploadImage(`qr:${i}`, file, (url) =>
                                  setQr(i, "image", url),
                                );
                            }}
                            className={styles.fileInput}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => void generateQr(i, q.url)}
                          disabled={uploadingKey !== null || !q.url.trim()}
                          className={`mono ${styles.uploadBtn}`}
                        >
                          Generează din link
                        </button>
                        {q.image && (
                          <button
                            type="button"
                            onClick={() => setQr(i, "image", "")}
                            className={`mono ${styles.linkBtn}`}
                          >
                            Elimină imaginea
                          </button>
                        )}
                      </div>
                    </div>
                    <FieldError msg={validateText(q.image, RULES.qrImage)} />
                  </div>
                </div>
              ))}
            </div>
            <button type="button" onClick={addQr} className={`mono ${styles.addBtn}`}>
              + Adaugă QR
            </button>
          </section>
        )}
      </div>

      {/* sticky action bar — hidden on the Cereri and Feedback tabs */}
      {isEditing && (
        <div className={styles.actions}>
          {saved && <span className={`mono ${styles.savedFlash}`}>Salvat ✓</span>}
          {hasErrors && (
            <span className={`mono ${styles.gateError}`}>
              Corectează câmpurile marcate înainte de salvare.
            </span>
          )}
          {saveError && (
            <span className={`mono ${styles.gateError}`}>{saveError}</span>
          )}
          <button
            type="button"
            onClick={onReset}
            disabled={saving}
            className={`mono ${styles.resetBtn}`}
          >
            Resetează la implicit
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving || hasErrors}
            className={`mono ${styles.saveBtn}`}
          >
            {saving ? "Se salvează…" : "Salvează modificările"}
          </button>
        </div>
      )}
    </main>
  );
}

/** Format an ISO timestamp for display; fall back to the raw string. */
function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("ro-RO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
