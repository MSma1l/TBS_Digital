"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useLoc } from "@/lib/i18n/content";
import { LOCALE_PREFIX } from "@/lib/i18n/locales";
import { INTERN_PRODUCTS } from "@/lib/intern/products";
import { STUDIO_CONTACT_COPY as C } from "@/lib/intern/copy/soft-security";
import { useSiteContent } from "@/lib/siteContent";
import { QrCodes } from "@/components/redesign/QrCodes";
import { socialIcons } from "@/components/ui/SocialIcons";
import type { SocialNetwork } from "@/lib/content";
import styles from "./StudioContactFooter.module.css";

/** Only a real web address becomes a link (the admin-set URL is data, not trusted markup). */
const safeUrl = (url: string | undefined) => {
  const u = (url ?? "").trim();
  return /^https?:\/\/\S+$/i.test(u) ? u : "";
};

/** "+373 60417671" → "+(373) 60 417 671", the way the design writes the studio's number. */
function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  const m = /^373(\d{2})(\d{3})(\d{3})$/.exec(digits);
  return m ? `+(373) ${m[1]} ${m[2]} ${m[3]}` : value;
}

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
  </svg>
);

const MailIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
  </svg>
);

type Social = { type: Extract<SocialNetwork, "linkedin" | "instagram" | "facebook">; name: string };
const SOCIALS: Social[] = [
  { type: "linkedin", name: "LinkedIn" },
  { type: "instagram", name: "Instagram" },
  { type: "facebook", name: "Facebook" },
];

/**
 * "Contactează-ne" + the studio footer that closes the Soft Security and IQ-Arena landings.
 * The page sets the palette through CSS custom properties on its root (--scf-*), and `tone`
 * picks the icon treatment of the design: mint-on-green tiles (Soft Security) or black tiles
 * with a gold ampersand (IQ-Arena).
 */
export default function StudioContactFooter({ tone }: { tone: "mint" | "gold" }) {
  const l = useLoc();
  const { locale } = useLanguage();
  const { socials, contacts } = useSiteContent();
  const prefix = LOCALE_PREFIX[locale];

  const email = contacts.find((c) => c.type === "email")?.value.trim() || "office@tbs.md";
  // No hardcoded fallback: the phone row shows only when the admin has a phone number.
  const phone = contacts.find((c) => c.type === "phone")?.value.trim() || "";
  const urlOf = (type: SocialNetwork) => safeUrl(socials.find((s) => s.type === type)?.url);
  const telegramUrl = urlOf("telegram");

  const row = (icon: ReactNode, iconClass: string, label: string, value: string, href: string, external = false) => {
    const body = (
      <>
        <span className={`${styles.rowIcon} ${iconClass}`}>{icon}</span>
        <span className={styles.rowText}>
          <span className={styles.rowLabel}>{label}</span>
          <span className={styles.rowValue}>{value}</span>
        </span>
      </>
    );
    return href ? (
      <a className={styles.row} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {body}
      </a>
    ) : (
      <div className={styles.row}>{body}</div>
    );
  };

  return (
    <div className={`${styles.wrap} ${tone === "gold" ? styles.gold : styles.mint}`}>
      <section className={styles.contact} aria-labelledby="studio-contact-title">
        <h2 id="studio-contact-title" className={styles.title}>
          {l(C.title)}
        </h2>

        {/* A network shows only once its URL is set in the admin — no "[Pagina firmei]"
            placeholders on a public page (same rule as InternContact). */}
        {SOCIALS.some((s) => urlOf(s.type)) && (
          <ul className={styles.socials}>
            {SOCIALS.map((s) => {
              const url = urlOf(s.type);
              if (!url) return null;
              return (
                <li key={s.type} className={`${styles.social} ${styles[s.type]}`}>
                  <span className={styles.socialIcon} aria-hidden="true">
                    {s.type === "linkedin" ? <b className={styles.inGlyph}>in</b> : socialIcons[s.type]}
                  </span>
                  <h3 className={styles.socialName}>{s.name}</h3>
                  <p className={styles.socialHandle}>{url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</p>
                  <a className={styles.follow} href={url} target="_blank" rel="noopener noreferrer" aria-label={`${l(C.follow)} — ${s.name}`}>
                    {l(C.follow)} <span aria-hidden="true">→</span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}

        <div className={styles.rows}>
          {phone && row(<PhoneIcon />, styles.tileBrand, l(C.phone), formatPhone(phone), `tel:${phone.replace(/[^\d+]/g, "")}`)}
          {row(<MailIcon />, styles.tileBrand, l(C.email), email, `mailto:${email}`)}
          {telegramUrl &&
            row(
              socialIcons.telegram,
              styles.tileTelegram,
              l(C.telegram),
              telegramUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
              telegramUrl,
              true,
            )}
        </div>

        {/* QR codes appear only when the admin set an image — otherwise nothing is drawn. */}
        <QrCodes className={styles.qr} />
      </section>

      <footer className={styles.footer}>
        <div className={styles.footTop}>
          <a className={styles.footMail} href={`mailto:${email}`}>
            <span className={`${styles.rowIcon} ${styles.tileBrand} ${styles.footMailIcon}`}>
              <MailIcon />
            </span>
            <span>{email}</span>
          </a>
          <nav aria-label={l(C.productsLabel)}>
            <ul className={styles.products}>
              {INTERN_PRODUCTS.map((p) => (
                <li key={p.slug}>
                  <Link href={`${prefix}/intern/${p.slug}`}>{p.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <Link href={`${prefix}/intern`} className={styles.wordmark} aria-label="Think & Build Studio">
          <span className={styles.wordmarkText} aria-hidden="true">
            Think <span className={styles.amp}>&amp;</span> Build
          </span>
          <span className={styles.wordmarkSub} aria-hidden="true">
            {l(C.studio)}
          </span>
        </Link>

        <div className={styles.footBottom}>
          <p>{l(C.copyright)}</p>
          <a href={`mailto:${email}`}>{email}</a>
        </div>
      </footer>
    </div>
  );
}
