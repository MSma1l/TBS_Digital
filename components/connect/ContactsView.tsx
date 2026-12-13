"use client";

import { CONNECT, CONTACTS } from "@/lib/connect/copy";
import { connectSocials } from "@/lib/connect/networks";
import { CONNECT_PARTNERS } from "@/lib/connect/partners";
import { useLoc } from "@/lib/i18n/content";
import { useSiteContent } from "@/lib/siteContent";
import { isEmail } from "@/lib/validation";
import { ChromeLink } from "@/components/redesign/chrome/ChromeLink";
import { ArrowRight, ArrowUpRight, MailIcon } from "./icons";
import { Stars } from "./Stars";
import styles from "./Contacts.module.css";

/**
 * /contacts. The address and the networks come from the admin. Owner's rule: what has no data is
 * not rendered — no e-mail, no card; a network without a link is skipped; none, no section. The
 * partner links are fixed (lib/connect/partners.ts).
 */
export function ContactsView() {
  const l = useLoc();
  const { contacts, socials } = useSiteContent();
  const email = contacts.find((c) => c.type === "email" && isEmail(c.value))?.value.trim();
  const networks = connectSocials(socials);

  return (
    <>
      <h1 className={styles.title}>
        {l(CONTACTS.title)}
        <span className={styles.mark}>{l(CONTACTS.titleMark)}</span>
      </h1>

      {email && (
        <div className={styles.email}>
          <span className={styles.emailIcon}>
            <MailIcon />
          </span>
          <div className={styles.emailText}>
            <p className={styles.emailLabel}>{l(CONTACTS.email)}</p>
            <a className={styles.address} href={`mailto:${email}`}>
              {email}
            </a>
          </div>
          <a className={styles.write} href={`mailto:${email}`}>
            {l(CONTACTS.write)}
            <ArrowRight />
          </a>
        </div>
      )}

      {networks.length > 0 && (
        <section className={styles.socials} aria-labelledby="socials-title">
          <h2 className={styles.heading} id="socials-title">
            {l(CONTACTS.socials)}
          </h2>
          <ul className={styles.grid}>
            {networks.map(({ id, url, name, badge, text }) => (
              <li key={id}>
                <a className={styles.network} href={url} target="_blank" rel="noopener noreferrer">
                  <span className={styles.badge} aria-hidden="true">
                    {badge}
                  </span>
                  <span className={`${styles.round} ${styles.out}`}>
                    <ArrowUpRight />
                  </span>
                  <span className={styles.name}>{name}</span>
                  <span className={styles.text}>{l(text)}</span>
                  <span className="sr-only">{l(CONNECT.newTab)}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={styles.socials} aria-labelledby="partners-title">
        <h2 className={styles.heading} id="partners-title">
          {l(CONTACTS.partners)}
        </h2>
        <ul className={`${styles.grid} ${styles.partners}`}>
          {CONNECT_PARTNERS.map(({ name, url, text, logo }) => (
            <li key={url}>
              <a className={`${styles.network} ${styles.partner}`} href={url} target="_blank" rel="noopener noreferrer">
                <span className={styles.plate} aria-hidden="true">
                  {logo ? (
                    // Small local PNGs; the image optimiser is limited to /projects (next.config.ts).
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logo.src} width={logo.width} height={logo.height} alt="" loading="lazy" decoding="async" />
                  ) : (
                    name
                  )}
                </span>
                <span className={styles.partnerRow}>
                  <span className={styles.partnerText}>
                    <span className={styles.partnerName}>{name}</span>
                    <span className={styles.text}>{l(text)}</span>
                  </span>
                  <span className={styles.round}>
                    <ArrowUpRight />
                  </span>
                </span>
                <span className="sr-only">{l(CONNECT.newTab)}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <ChromeLink className={styles.cta} href="/feedback">
        <Stars />
        <span className={styles.ctaText}>
          <span className={styles.ctaTitle}>{l(CONTACTS.ctaTitle)}</span>
          <span className={styles.text}>{l(CONTACTS.ctaText)}</span>
        </span>
        <span className={`${styles.round} ${styles.ctaRound}`}>
          <ArrowRight />
        </span>
      </ChromeLink>
    </>
  );
}
