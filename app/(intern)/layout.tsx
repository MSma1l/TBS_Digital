import { headers } from "next/headers";
import { Inter } from "next/font/google";
// Tailwind utilities (no preflight) — the shared consent bar below is styled with them, as in
// app/(site)/layout.tsx. Without this import it renders unstyled on /intern.
import "../tailwind.css";
import { CookieConsent } from "@/components/ui/CookieConsent";
import { AnalyticsPixel } from "@/components/ui/AnalyticsPixel";
import styles from "@/components/intern/shared/InternRoot.module.css";

// The studio's own face (the design is set in Inter). Cyrillic for /ru, latin-ext for ă î ș ț.
const inter = Inter({
  variable: "--font-intern",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/**
 * Chrome for the /intern section (Think & Build Studio — the in-house products). It sits
 * outside the (site) group on purpose: no Navbar/Footer/HUD/3D stage, and its own light
 * palette and font, so the wrapper below neutralizes the body backdrop and type from
 * app/globals.css. Consent bar and the consent-gated analytics pixel are kept exactly as in
 * app/(site)/layout.tsx (the pixel needs the per-request CSP nonce).
 */
export default async function InternLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <>
      <div className={`${styles.root} ${inter.variable}`} data-intern>
        {children}
      </div>
      <CookieConsent />
      <AnalyticsPixel nonce={nonce} />
    </>
  );
}
