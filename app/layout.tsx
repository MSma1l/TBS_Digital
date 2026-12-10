import type { Metadata, Viewport } from "next";
import { cookies, headers } from "next/headers";
import { Archivo, Inter, Inter_Tight, JetBrains_Mono, Manrope, Montserrat } from "next/font/google";
import "./globals.css";
import { SiteContentProvider } from "@/lib/siteContent";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { RequestFlowProvider } from "@/lib/request/RequestFlowProvider";
import { OG_LOCALE, SITE_URL, hreflangAlternates, localeUrl } from "@/lib/i18n/locales";
import { messages } from "@/lib/i18n/messages";
import { resolveContentLocale, resolveUrlLocale } from "@/lib/i18n/requestLocale";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";
import { THEME_COLOR, THEME_COOKIE, toTheme } from "@/lib/theme/theme";

// Body (Manrope) and mono (JetBrains) load the Cyrillic subset so Russian renders in the
// brand fonts. Latin-ext covers Romanian diacritics (ă, î, ș, ț).
//
// Archivo — the display face — has NO Cyrillic, so it only loads Latin. For Russian
// headings we pair it with Montserrat (heavy, geometric, full Cyrillic): the display stack
// in globals.css lists Archivo first and Montserrat second, and the browser falls back
// per glyph — Latin letters stay Archivo, Cyrillic letters come from Montserrat.
const archivo = Archivo({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700", "800", "900"],
  preload: false,
});

const montserrat = Montserrat({
  variable: "--font-display-cyr",
  subsets: ["latin", "cyrillic"],
  weight: ["700", "800", "900"],
  preload: false,
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  preload: false,
});

const manrope = Manrope({
  variable: "--font-body",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
  preload: false,
});

// Only the redesign's two faces below are preloaded. Every preloaded file adds an entry to
// the response's `Link` header, and the production proxy (nginx, 4 KB proxy_buffer_size)
// answers 502 "upstream sent too big header" once the headers pass ~4 KB. The faces above
// still load when a rule uses them; they just aren't announced in the header.
// The redesign's faces (app/(site)/redesign/site.css: --f-display / --f-text; --f-mono reuses
// JetBrains Mono above). Both have full Cyrillic, so Russian renders in the same type.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600"],
});

// Variable (no `weight`): the design sets 650 as well as 600 and 700.
const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin", "latin-ext", "cyrillic"],
});

// The content and URL locales of the request: lib/i18n/requestLocale.ts (shared with pages
// that localize their own metadata, such as /portofoliu).

/** The palette of this request: the visitor's `tbs_theme` cookie, light without one. */
async function resolveTheme() {
  return toTheme((await cookies()).get(THEME_COOKIE)?.value);
}

// Locale-aware, per-URL SEO metadata. `metadataBase` lets the file-based OG/Twitter images
// (app/opengraph-image.tsx, app/twitter-image.tsx) resolve to absolute URLs. Canonical +
// hreflang are built from the locale-stripped path proxy.ts exposes as `x-pathname`, so
// every route — home and the legal pages — gets a correct self-canonical and full
// ro/ru/en + x-default alternates. `messages` is plain data, safe to import server-side.
/**
 * `interactive-widget=resizes-content` is the point of this export.
 *
 * When the on-screen keyboard opens, iOS and Android do NOT shrink the layout viewport by
 * default — they pan it. Anything `position: fixed` (the request dialog) therefore keeps its
 * full height behind the keyboard, and the input the visitor is typing into can end up under
 * it. `dvh` does not help: it tracks the URL bar, not the keyboard. This tells the browser to
 * resize the content instead, so the dialog shortens and its own internal scroll keeps the
 * focused field on screen.
 *
 * The rest are Next's defaults, restated because declaring the viewport replaces them.
 *
 * A function rather than a static object only for the palette: the browser chrome takes the
 * page colour (--bg) and `color-scheme` of the visitor's theme, read from the same cookie as
 * `<html data-theme>`. The route is per-request already (the root layout reads headers), so
 * this changes nothing about how it renders.
 */
export async function generateViewport(): Promise<Viewport> {
  const theme = await resolveTheme();
  return {
    width: "device-width",
    initialScale: 1,
    interactiveWidget: "resizes-content",
    themeColor: THEME_COLOR[theme],
    colorScheme: theme,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const contentLocale = await resolveContentLocale();
  const urlLocale = await resolveUrlLocale();
  const path = (await headers()).get("x-pathname") || "/";

  const title = messages[contentLocale]["meta.title"];
  const description = messages[contentLocale]["meta.description"];
  const canonical = localeUrl(urlLocale, path);

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    applicationName: "TBS Digital",
    alternates: {
      canonical,
      languages: hreflangAlternates(path),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
    openGraph: {
      type: "website",
      siteName: "TBS Digital",
      title,
      description,
      url: canonical,
      locale: OG_LOCALE[contentLocale],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Reading a request header opts the whole route tree into dynamic rendering so
  // the per-request CSP nonce minted in proxy.ts is applied to Next's scripts on
  // EVERY route — including /admin-tbs-digital, which sits outside the (site)
  // group. A nonce'd CSP over a statically prerendered page would serve HTML whose
  // scripts carry a stale/absent nonce and get blocked. See proxy.ts.
  const headerList = await headers();

  // Resolve the language server-side so `<html lang>` and the first paint already match the
  // served URL / the visitor's choice: an explicit /ru or /en URL (via the `x-locale` header
  // proxy.ts sets) wins, then the saved cookie, then Accept-Language. Passing it to the
  // provider keeps SSR and hydration in lockstep.
  const locale = await resolveContentLocale();

  // Same idea for the palette: the visitor's choice lives in the `tbs_theme` cookie, so the
  // server stamps `data-theme` into the HTML it sends and the page is right in its first byte —
  // no inline script before paint (the CSP stays nonce-only), no flash, and it works with
  // JavaScript off. No cookie (or a junk value) is light, the base palette (lib/theme/theme.ts).
  const theme = await resolveTheme();

  // Per-request CSP nonce (proxy.ts). Reused so the JSON-LD data block below satisfies the
  // strict, nonce-based script-src — see proxy.ts and app/(site)/layout.tsx.
  const nonce = headerList.get("x-nonce") ?? undefined;

  // Structured data: an Organization + WebSite graph so Google can build a rich entity for
  // "TBS Digital". Only real, verifiable facts (brand, site, contact email, country/city,
  // languages) — no invented socials, address or registration. `sameAs` is omitted rather
  // than faked. The description is the catalog's, in the served language.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "TBS Digital",
        url: SITE_URL,
        logo: `${SITE_URL}/opengraph-image`,
        image: `${SITE_URL}/opengraph-image`,
        email: "office@tbs.md",
        description: messages[locale]["meta.description"],
        areaServed: { "@type": "Country", name: "Moldova" },
        address: {
          "@type": "PostalAddress",
          addressCountry: "MD",
          addressLocality: "Chișinău",
          streetAddress: "A. Șușev 29",
        },
        knowsLanguage: ["ro", "ru", "en"],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "TBS Digital",
        url: SITE_URL,
        inLanguage: ["ro", "ru", "en"],
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
    ],
  };

  return (
    <html
      lang={locale}
      data-theme={theme}
      className={`${archivo.variable} ${montserrat.variable} ${jetbrainsMono.variable} ${manrope.variable} ${inter.variable} ${interTight.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          nonce={nonce}
          // Browsers hide a nonce from the DOM after parsing, so the client sees nonce="" and
          // React would report a hydration mismatch on this attribute alone.
          suppressHydrationWarning
          // JSON-LD is a non-executable data block, but `<` is escaped defensively so a
          // future catalog value can never terminate this script element.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <ThemeProvider initialTheme={theme}>
          <LanguageProvider initialLocale={locale}>
            <SiteContentProvider>
              {/* The site's ONE request dialog. Mounted here, above every page, so each
                  commercial CTA can call `openRequest()` instead of rendering a dialog of
                  its own — a page with four CTAs would otherwise ship four dialogs, four
                  focus traps and four scroll locks. Inside the language provider because
                  the dialog's own copy is localized; the flow itself is code-split and
                  nothing of it loads until a CTA is pressed. */}
              <RequestFlowProvider>{children}</RequestFlowProvider>
            </SiteContentProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
