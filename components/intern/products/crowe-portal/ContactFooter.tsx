"use client";

import { Mail, Phone, Send } from "lucide-react";
import Link from "next/link";
import { socialHandle } from "@/components/intern/shared/InternContact";
import { formatPhone, telHref } from "@/components/intern/shared/links";
import { useLoc } from "@/lib/i18n/content";
import { INTERN_FOOTER_COPY as F } from "@/lib/intern/copy/crowe-portal";
import { INTERN_PRODUCTS } from "@/lib/intern/products";
import { useSiteContent } from "@/lib/siteContent";
import { QrCodes } from "@/components/redesign/QrCodes";
import { useLocalePath, useOfficeContacts } from "./links";
import styles from "./ContactFooter.module.css";

/**
 * "Contactează-ne" + footer of the Crowe Portal and Imobiliar landings (the last two bands of
 * each design), in the product's palette: `dark` (Crowe Portal, navy) or `green` (Imobiliar,
 * pale sage). Same data rules as the studio's InternContact: every social card / Telegram row
 * comes from the admin socials and is drawn only once its URL is set — the design's
 * "[Pagina firmei]" placeholders are never shown to visitors, and a QR code appears only
 * when the admin set an image (QrCodes renders nothing otherwise).
 */
type Props = { tone: "dark" | "green" };

const SOCIALS = [
  { type: "linkedin", name: "LinkedIn" },
  { type: "instagram", name: "Instagram" },
  { type: "facebook", name: "Facebook" },
] as const;

/** Only absolute http(s) links from the admin content become hrefs. */
function safeUrl(url: string | undefined): string | null {
  const u = (url ?? "").trim();
  return /^https?:\/\/\S+$/i.test(u) ? u : null;
}

function SocialGlyph({ type }: { type: (typeof SOCIALS)[number]["type"] }) {
  if (type === "linkedin") return <span className={styles.glyphText}>in</span>;
  if (type === "facebook") return <span className={styles.glyphText}>f</span>;
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

export default function ContactFooter({ tone }: Props) {
  const l = useLoc();
  const path = useLocalePath();
  const { socials } = useSiteContent();
  const { email, phone } = useOfficeContacts();
  const urlOf = (type: string) => safeUrl(socials.find((s) => s.type === type)?.url);
  const profiles = SOCIALS.flatMap((s) => {
    const url = urlOf(s.type);
    return url ? [{ ...s, url }] : [];
  });
  const telegram = urlOf("telegram");
  const year = 2026;

  return (
    <div className={`${styles.root} ${tone === "dark" ? styles.dark : styles.green}`}>
      <section className={styles.contact} aria-labelledby="intern-contact-title">
        <div className={styles.wrap}>
          <h2 id="intern-contact-title" className={styles.title}>
            {l(F.contactTitle)}
          </h2>

          {profiles.length > 0 && (
            <ul className={styles.socials} data-count={profiles.length}>
              {profiles.map((s) => (
                <li key={s.type} className={styles.social}>
                  <span className={`${styles.tile} ${styles[s.type]}`} aria-hidden="true">
                    <SocialGlyph type={s.type} />
                  </span>
                  <h3 className={styles.socialName}>{s.name}</h3>
                  <p className={styles.handle}>{socialHandle(s.url, s.type === "instagram")}</p>
                  <a className={`${styles.follow} ${styles[`f_${s.type}`]}`} href={s.url} target="_blank" rel="noopener noreferrer">
                    {l(F.follow)}
                    <span className={styles.srOnly}> {s.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}

          <ul className={styles.direct}>
            {phone ? (
              <li>
                <a className={styles.row} href={telHref(phone)}>
                  <span className={`${styles.rowIcon} ${styles.black}`} aria-hidden="true">
                    <Phone size={20} strokeWidth={1.8} />
                  </span>
                  <span>
                    <strong>{l(F.phone)}</strong>
                    <span className={styles.rowValue}>{formatPhone(phone)}</span>
                  </span>
                </a>
              </li>
            ) : null}
            <li>
              <a className={styles.row} href={`mailto:${email}`}>
                <span className={`${styles.rowIcon} ${styles.black}`} aria-hidden="true">
                  <Mail size={20} strokeWidth={1.8} />
                </span>
                <span>
                  <strong>{l(F.email)}</strong>
                  <span className={styles.rowValue}>{email}</span>
                </span>
              </a>
            </li>
            {telegram ? (
              <li>
                <a className={styles.row} href={telegram} target="_blank" rel="noopener noreferrer">
                  <span className={`${styles.rowIcon} ${styles.telegram}`} aria-hidden="true">
                    <Send size={19} strokeWidth={1.8} />
                  </span>
                  <span>
                    <strong>{l(F.telegram)}</strong>
                    <span className={styles.rowValue}>{socialHandle(telegram, true)}</span>
                  </span>
                </a>
              </li>
            ) : null}
          </ul>

          {/* QR codes appear only when the admin set an image — otherwise nothing is drawn. */}
          <QrCodes className={styles.qr} />
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={styles.wrap}>
          <div className={styles.footTop}>
            <a className={styles.footMail} href={`mailto:${email}`}>
              <span className={`${styles.rowIcon} ${styles.black} ${styles.mailTile}`} aria-hidden="true">
                <Mail size={20} strokeWidth={1.8} />
              </span>
              {email}
            </a>
            <nav aria-label={l(F.productsLabel)}>
              <ul className={styles.products}>
                {INTERN_PRODUCTS.map((p) => (
                  <li key={p.slug}>
                    <Link href={path(`/intern/${p.slug}`)}>{p.name}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <Link href={path("/intern")} className={styles.wordmark} aria-label="Think & Build Studio">
            <span className={styles.wmText} aria-hidden="true">
              Think <span className={styles.amp}>&amp;</span> Build
            </span>
            <span className={styles.studio} aria-hidden="true">
              {l(F.studio)}
            </span>
          </Link>

          <div className={styles.bottom}>
            <span>
              © {year} {l(F.rights)}
            </span>
            <a href={`mailto:${email}`}>{email}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
