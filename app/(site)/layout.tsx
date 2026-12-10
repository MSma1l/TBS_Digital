import { headers } from "next/headers";
// Tailwind utilities for the components that still use them (CookieConsent). Imported here rather
// than in the root layout so the admin route never loads them (see the header of app/tailwind.css).
import "../tailwind.css";
// The redesign's design system (static prototype, ported 1:1 — class names kept). After
// tailwind.css: unlayered, so it wins over utilities and over globals.css's same-named tokens.
// See the "[app]" notes at the top of site.css.
import "./redesign/site.css";
import "./redesign/pages.css";
import { SiteHeader } from "@/components/redesign/SiteHeader";
import { SiteFooter } from "@/components/redesign/SiteFooter";
import { AssistantWidget } from "@/components/redesign/AssistantWidget";
import { RevealObserver } from "@/components/redesign/RevealObserver";
import { REVEAL_BOOT_SCRIPT } from "@/lib/redesign/revealBoot";
import { CookieConsent } from "@/components/ui/CookieConsent";
import { AnalyticsPixel } from "@/components/ui/AnalyticsPixel";

/** Marketing chrome for the public site. The admin route sits outside this group. */
export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Per-request CSP nonce (set by proxy.ts). The analytics pixel below is a plain
  // hand-written <script>, so — unlike Next's own scripts — it isn't nonced
  // automatically; and under 'strict-dynamic' the host allow-list is ignored, so
  // the nonce is the only thing that lets it run.
  const requestHeaders = await headers();
  const nonce = requestHeaders.get("x-nonce") ?? undefined;

  return (
    <>
      {/* Without JavaScript nothing reveals `.reveal` content (RevealObserver) and the legacy
          service art never hears from its stage, so this style — applied only when scripting
          is off — shows them unconditionally. */}
      <noscript>
        <style>{`.reveal{opacity:1!important;transform:none!important}[data-shape-art]{opacity:1!important}[data-loading]{display:none!important}`}</style>
      </noscript>
      {/* Skip link, header and the phone/tablet menu sheet. */}
      <SiteHeader />
      {children}
      <SiteFooter />
      {/* Asistent TBS — after the footer in the DOM, so its tab stops come after the page's. */}
      <AssistantWidget />
      {/* `.reveal` on scroll: this nonced inline script starts it as soon as the page's HTML is
          parsed (no blank first screen while React hydrates); RevealObserver continues it for
          every page and client navigation, and sets the .lite / .tab-hidden root classes. The
          browser hides a nonce from the DOM, hence suppressHydrationWarning. */}
      <script
        nonce={nonce}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: REVEAL_BOOT_SCRIPT }}
      />
      <RevealObserver />
      {/* GDPR / Legea 133 consent bar — shown until the visitor chooses. It records the
          choice (localStorage + cookie) and broadcasts it to the pixel below. `.cookie-fit`
          (display: contents) restyles it in the redesign's tokens — see the end of site.css. */}
      <div className="cookie-fit">
        <CookieConsent />
      </div>
      {/* Analytics pixel, GATED on consent. It renders the statistica.tbs.md <script>
          ONLY after the visitor accepts analytics cookies — before that no t.js request
          and no tracking beacon fires. Mounted here (not the root layout) so it never
          loads on /admin-tbs-digital: the tracker's click handler reads `el.value` for
          inputs, which would ship the admin password to /px/collect. The nonce is kept
          on it so it satisfies the strict CSP ('strict-dynamic'); React hoists the async
          script into <head> and the tracker resolves its site id via
          document.currentScript, patching history itself so SPA navigations are counted. */}
      <AnalyticsPixel nonce={nonce} />
    </>
  );
}
