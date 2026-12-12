"use client";

import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useLoc } from "@/lib/i18n/content";
import { useSiteContent } from "@/lib/siteContent";
import type { SocialNetwork } from "@/lib/content";
import { CHROME, SERVICE_NAV, addressLine, formatPhone } from "@/lib/redesign/copy/chrome";
import { ChromeLink } from "@/components/redesign/chrome/ChromeLink";
import { BrandLockup } from "@/components/redesign/BrandLogo";
import { QrCodes } from "@/components/redesign/QrCodes";

const SOCIAL_NAME: Record<SocialNetwork, string> = {
  website: "Website",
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

const isWebUrl = (url: string) => /^https?:\/\/\S+$/i.test(url.trim());

/**
 * The redesign's footer (prototype `.site-footer`), filled from the admin-editable site
 * content: e-mail, phone, address, socials, the business partners and the admin's QR codes
 * (drawn only when the admin set an image — otherwise nothing, see QrCodes).
 */
export function SiteFooter() {
  const l = useLoc();
  const { locale } = useLanguage();
  const { contacts, socials, partners } = useSiteContent();

  const emails = contacts.filter((c) => c.type === "email" && c.value.trim());
  const phones = contacts.filter((c) => c.type === "phone" && c.value.trim());
  const others = contacts.filter((c) => c.type === "other" && c.value.trim());
  const links = socials.filter((s) => isWebUrl(s.url));
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer__grid">
          <div className="footer__brand">
            <ChromeLink className="logo" href="/" aria-label={l(CHROME.logoLabel)}>
              <BrandLockup className="logo__lockup" />
            </ChromeLink>
            {emails.length + phones.length + others.length + links.length > 0 && (
              <div className="footer__contact">
                {emails.map((c) => (
                  <a key={c.id} href={`mailto:${c.value.trim()}`}>
                    {c.value.trim()}
                  </a>
                ))}
                {phones.map((c) => (
                  <a key={c.id} href={`tel:${c.value.replace(/[^\d+]/g, "")}`}>
                    {formatPhone(c.value)}
                  </a>
                ))}
                {others.map((c) => (
                  <span key={c.id} className="muted">
                    {addressLine(c.value, locale)}
                  </span>
                ))}
                {links.map((s) => (
                  <a key={s.id} href={s.url.trim()} target="_blank" rel="noopener noreferrer">
                    {SOCIAL_NAME[s.type] ?? s.type}
                  </a>
                ))}
              </div>
            )}
            <QrCodes className="footer__qr" />
          </div>
          <nav className="footer__col" aria-labelledby="ft-nav">
            <h2 id="ft-nav">{l(CHROME.footerNav)}</h2>
            <ChromeLink href="/#servicii">{l(CHROME.services)}</ChromeLink>
            <ChromeLink href="/portofoliu">{l(CHROME.works)}</ChromeLink>
            <ChromeLink href="/#echipa">{l(CHROME.team)}</ChromeLink>
            <ChromeLink href="/#parteneri">{l(CHROME.partners)}</ChromeLink>
            <ChromeLink href="/#despre">{l(CHROME.about)}</ChromeLink>
          </nav>
          <nav className="footer__col" aria-labelledby="ft-svc">
            <h2 id="ft-svc">{l(CHROME.services)}</h2>
            {SERVICE_NAV.map((s) => (
              <ChromeLink key={s.slug} href={`/servicii/${s.slug}`}>
                {l(s.name)}
              </ChromeLink>
            ))}
          </nav>
          {partners.length > 0 && (
            <div className="footer__col">
              <h2>{l(CHROME.footerPartners)}</h2>
              {partners.map((p) => (
                <ChromeLink key={p.id} href="/#parteneri">
                  {p.name}
                </ChromeLink>
              ))}
            </div>
          )}
          <nav className="footer__col" aria-labelledby="ft-pf">
            <h2 id="ft-pf">{l(CHROME.footerPortfolio)}</h2>
            <ChromeLink href="/portofoliu">{l(CHROME.allProjects)}</ChromeLink>
            <ChromeLink href="/#oferta">{l(CHROME.cta)}</ChromeLink>
          </nav>
        </div>
        <div className="footer__wordmark" aria-hidden="true">
          TBS<span>.</span>
        </div>
        <div className="footer__bottom">
          <span suppressHydrationWarning>© {year} TBS Digital</span>
          <nav aria-label={l(CHROME.legal)}>
            <ChromeLink href="/confidentialitate">{l(CHROME.privacy)}</ChromeLink>
            <ChromeLink href="/cookies">{l(CHROME.cookies)}</ChromeLink>
          </nav>
        </div>
      </div>
    </footer>
  );
}
