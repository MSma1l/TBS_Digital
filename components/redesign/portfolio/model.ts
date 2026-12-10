/**
 * Maps the content store's projects (`useSiteContent().projects`) onto the prototype's card
 * model (`pf-data` in portofoliu.html), plus the grid-span rules of pages.js. Pure functions —
 * unit-tested and shared by the viewer and the grid.
 */
import type { ProjectItem } from "@/lib/siteContent";
import { loc } from "@/lib/i18n/content";
import type { Locale } from "@/lib/i18n/locales";
import {
  PF_CATS,
  PF_COPY,
  PROJECT_LOOK,
  type PfCat,
  type PfFilter,
  type PfStatus,
} from "@/lib/redesign/copy/portfolio";

export type PfProject = {
  id: string;
  name: string;
  /** Short type label ("Platformă web"). */
  type: string;
  status: PfStatus;
  statusLabel: string;
  /** Public link, or null for a private / unreleased project. */
  href: string | null;
  /** Host shown on the link ("bizcheck.md"), null without a link. */
  host: string | null;
  /** The browser frame's address bar. */
  urlLabel: string;
  desc: string;
  img: string;
  w: number;
  h: number;
  alt: string;
  bg: string;
  fg: string;
  accent: string;
  dark: boolean;
  phone: boolean;
  cats: PfCat[];
};

/** "https://www.balloonsbreeze.md/" → "balloonsbreeze.md". */
export function hostOf(url: string): string {
  return url
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/+$/, "");
}

/** Only http(s) links become anchors — never a `javascript:` or relative value from the admin. */
function safeHref(url: string): string | null {
  const u = url.trim();
  return /^https?:\/\/[^\s]+$/i.test(u) ? u : null;
}

/** Categories for a project the prototype doesn't know, read off its tag. */
function catsFromTag(tag: string): PfCat[] {
  const t = tag.toLowerCase();
  const out: PfCat[] = [];
  if (/site|website|сайт|brand|бренд/.test(t)) out.push("site");
  if (/platform|saas|mobil|app|aplica|прилож|платформ/.test(t)) out.push("aplicatii");
  if (/crm|privat|private|intern|внутрен/.test(t)) out.push("interne");
  if (/bot|chat|бот|чат/.test(t)) out.push("boti");
  return out.length ? out : ["aplicatii"];
}

/** "PLATFORMĂ WEB · FĂRĂ LINK" → "Platformă web" (sentence case, link note dropped). */
function typeFromTag(tag: string): string {
  const head = tag.split("·")[0].trim();
  if (!head) return "";
  const lower = head.toLocaleLowerCase();
  return head === head.toLocaleUpperCase() ? lower.charAt(0).toLocaleUpperCase() + lower.slice(1) : head;
}

export function toPfProject(p: ProjectItem, locale: Locale): PfProject {
  const look = PROJECT_LOOK[p.id];
  const tag = loc(p.tag, locale);
  const href = safeHref(p.url ?? "");
  const soon = look?.soon || /în curând|coming soon|скоро/i.test(`${p.tag?.ro ?? ""} ${p.tag?.en ?? ""} ${tag}`);
  const status: PfStatus = href ? "public" : soon ? "soon" : "private";
  const host = href ? hostOf(href) : null;
  const desc = loc(p.desc, locale).trim() || (look ? loc(look.desc, locale) : "");
  const fallbackImg = p.images?.find(Boolean) ?? "";
  return {
    id: p.id,
    name: p.name,
    type: look ? loc(look.type, locale) : typeFromTag(tag),
    status,
    statusLabel: loc(PF_COPY.status[status], locale),
    href,
    host,
    urlLabel: host ?? loc(status === "soon" ? PF_COPY.urlLabel.soon : PF_COPY.urlLabel.private, locale),
    desc,
    img: look?.img ?? fallbackImg,
    w: look?.w ?? 1098,
    h: look?.h ?? 685,
    alt: look ? loc(look.alt, locale) : p.name,
    bg: look?.bg ?? "#eef1ff",
    fg: look?.fg ?? "#111318",
    accent: look?.accent ?? "#3b5bdb",
    dark: look?.dark ?? false,
    phone: look?.phone ?? false,
    cats: look?.cats ?? catsFromTag(`${p.tag?.ro ?? ""} ${p.tag?.en ?? ""}`),
  };
}

export function inFilter(p: PfProject, f: PfFilter): boolean {
  return f === "toate" || p.cats.includes(f);
}

/** The chips to show: „Toate” plus every category with at least one project, with counts. */
export function filterChips(list: PfProject[]): { key: PfFilter; count: number }[] {
  const chips: { key: PfFilter; count: number }[] = [{ key: "toate", count: list.length }];
  for (const c of PF_CATS) {
    const count = list.filter((p) => p.cats.includes(c)).length;
    if (count > 0) chips.push({ key: c, count });
  }
  return chips;
}

/**
 * Column spans on the 6-column desktop grid (pages.js `spans`): rows cycle 4+2, 2+2+2, 2+4,
 * 2+2+2, and the last row is closed with 6, 3+3 or 2+2+2 so no hole is left.
 */
export function spans(n: number): number[] {
  const T = [[4, 2], [2, 2, 2], [2, 4], [2, 2, 2]];
  let out: number[] = [];
  let t = 0;
  while (out.length < n) {
    const r = n - out.length;
    let tpl = T[t % T.length];
    if (r < tpl.length || (r <= 3 && r !== tpl.length)) tpl = r === 1 ? [6] : r === 2 ? [3, 3] : [2, 2, 2];
    out = out.concat(tpl);
    t++;
  }
  return out.slice(0, n);
}

/**
 * Per visible card: its span, whether it is wide (span 6) and whether it is the odd one out on
 * the tablet 2-column grid (`pcard--solo`: a non-wide card with no partner before the next
 * wide card or the end).
 */
export function gridLayout(n: number): { span: number; wide: boolean; solo: boolean }[] {
  const sp = spans(n);
  const wide = sp.map((s) => s === 6);
  const runs: number[] = [];
  let run = 0;
  for (let k = 0; k < n; k++) {
    run = wide[k] ? 0 : run + 1;
    runs.push(run);
  }
  return sp.map((span, k) => ({
    span,
    wide: wide[k],
    solo: !wide[k] && runs[k] % 2 === 1 && (k + 1 >= n || wide[k + 1]),
  }));
}

export function pad(n: number): string {
  return (n < 10 ? "0" : "") + n;
}
