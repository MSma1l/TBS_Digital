import type { Metadata } from "next";
import { OG_LOCALE, hreflangAlternates, localeUrl } from "@/lib/i18n/locales";
import { resolveContentLocale, resolveUrlLocale } from "@/lib/i18n/requestLocale";
import type { LocalizedText } from "@/lib/i18n/content";

/** The studio's brand name, as it reads in titles and Open Graph. */
export const STUDIO_NAME = "Think & Build Studio";

/**
 * Metadata for an /intern page in the language the visitor reads (URL prefix, then cookie,
 * then Accept-Language — lib/i18n/requestLocale.ts). Canonical and hreflang point at this
 * page's own path; Open Graph and Twitter are restated whole, because a page's `openGraph`
 * replaces the root layout's instead of merging into it (same pattern as /portofoliu).
 */
export async function internMetadata(
  path: string,
  title: LocalizedText,
  description: LocalizedText,
): Promise<Metadata> {
  const locale = await resolveContentLocale();
  const urlLocale = await resolveUrlLocale();
  const t = title[locale] || title.ro;
  const d = description[locale] || description.ro;
  const url = localeUrl(urlLocale, path);
  return {
    title: t,
    description: d,
    applicationName: STUDIO_NAME,
    alternates: { canonical: url, languages: hreflangAlternates(path) },
    openGraph: {
      type: "website",
      siteName: STUDIO_NAME,
      title: t,
      description: d,
      url,
      locale: OG_LOCALE[locale],
    },
    twitter: { card: "summary_large_image", title: t, description: d },
  };
}
