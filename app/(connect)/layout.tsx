import { headers } from "next/headers";
// Tailwind utilities (the consent bar is styled with them), then the site's design tokens and
// base rules — the same two imports, in the same order, as app/(site)/layout.tsx.
import "../tailwind.css";
import "../(site)/redesign/site.css";
import { ConnectHeader } from "@/components/connect/ConnectHeader";
import { CookieConsent } from "@/components/ui/CookieConsent";
import { AnalyticsPixel } from "@/components/ui/AnalyticsPixel";
import styles from "@/components/connect/ConnectRoot.module.css";

/**
 * Chrome for /feedback and /contacts, the two pages people reach from a QR code or a message.
 * They sit outside the (site) group on purpose: only their own small header (logo, two tabs,
 * language pill), with no site header, footer, assistant or 3D. Tokens, fonts and the dark theme
 * are the site's. Consent bar and the consent-gated pixel are kept exactly as in
 * app/(site)/layout.tsx (the pixel needs the per-request CSP nonce).
 */
export default async function ConnectLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <>
      <div className={styles.root}>
        <ConnectHeader />
        {children}
      </div>
      <div className="cookie-fit">
        <CookieConsent />
      </div>
      <AnalyticsPixel nonce={nonce} />
    </>
  );
}
