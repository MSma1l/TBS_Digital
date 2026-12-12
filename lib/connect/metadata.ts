import type { Metadata } from "next";
import type { LocalizedText } from "@/lib/i18n/content";
import { OG_LOCALE, localeUrl } from "@/lib/i18n/locales";
import { resolveContentLocale, resolveUrlLocale } from "@/lib/i18n/requestLocale";

/**
 * Title and description of /feedback or /contacts in the language the visitor reads. Same pattern
 * as /portofoliu: Open Graph and Twitter are restated whole, because a page's `openGraph` replaces
 * the root layout's; canonical and hreflang still come from the root layout.
 */
export async function connectMetadata(
  path: string,
  titles: LocalizedText,
  descriptions: LocalizedText,
): Promise<Metadata> {
  const locale = await resolveContentLocale();
  const urlLocale = await resolveUrlLocale();
  const title = titles[locale];
  const description = descriptions[locale];
  return {
    title,
    description,
    openGraph: {
      type: "website",
      siteName: "TBS Digital",
      title,
      description,
      url: localeUrl(urlLocale, path),
      locale: OG_LOCALE[locale],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
