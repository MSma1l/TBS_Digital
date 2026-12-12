import type { LocalizedText } from "@/lib/i18n/content";
import type { Locale } from "@/lib/i18n/locales";

/** The wording of `forms` for `n` in `locale` (Intl plural rules; a missing category is "other"). */
export function pluralForm(
  forms: Partial<Record<Intl.LDMLPluralRule, LocalizedText>> & { other: LocalizedText },
  n: number,
  locale: Locale,
): string {
  const category = new Intl.PluralRules(locale).select(n);
  return (forms[category] ?? forms.other)[locale];
}

/** 4.75 → "4,8" in Romanian and Russian, "4.8" in English. Always one decimal. */
export function formatAverage(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value);
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
];

/**
 * "acum 5 minute" / "5 минут назад" / "5 minutes ago". Under a minute — and for a timestamp the
 * visitor's slow clock still sees as the future — it is `justNow`; an unreadable date gives "".
 */
export function relativeTime(iso: string, now: number, locale: Locale, justNow: string): string {
  const at = Date.parse(iso);
  if (!Number.isFinite(at)) return "";
  const seconds = (now - at) / 1000;
  for (const [unit, size] of UNITS) {
    if (seconds >= size) {
      return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(-Math.floor(seconds / size), unit);
    }
  }
  return justNow;
}
