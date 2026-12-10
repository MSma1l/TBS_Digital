import { LOCALE_PREFIX, type Locale } from "@/lib/i18n/locales";

/**
 * A site path in the given language: `/intern/atelier` → `/ru/intern/atelier`, `/#servicii` →
 * `/ru#servicii`, `/` → `/ru`. Romanian stays unprefixed. The rewrites in next.config.ts
 * serve every `/ru/*` and `/en/*` from the same route.
 */
export function localePath(locale: Locale, path: string): string {
  const prefix = LOCALE_PREFIX[locale];
  if (!prefix) return path;
  if (path === "/") return prefix;
  if (path.startsWith("/#") || path.startsWith("/?")) return `${prefix}${path.slice(1)}`;
  return `${prefix}${path}`;
}

/** `+373 60417671` → `+37360417671` for a tel: link. */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** `+373 60417671` → `+(373) 60 417 671`, the way the design writes a Moldovan number. */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const m = /^373(\d{2})(\d{3})(\d{3})$/.exec(digits);
  return m ? `+(373) ${m[1]} ${m[2]} ${m[3]}` : phone;
}
