"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useLoc } from "@/lib/i18n/content";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { LOCALE_PREFIX } from "@/lib/i18n/locales";
import { INTERN_PRODUCTS } from "@/lib/intern/products";
import { INTERN_CONTACT_COPY as C } from "@/lib/intern/copy/ultimul-loc";
import { useSiteContent } from "@/lib/siteContent";
import { QrCodes } from "@/components/redesign/QrCodes";
import styles from "./StudioContact.module.css";

type Network = "linkedin" | "instagram" | "facebook";

/** Only an admin-set http(s) URL counts; anything else means the network is not shown at all. */
function safeUrl(url: string | undefined): string | null {
  const value = (url ?? "").trim();
  return /^https?:\/\/[^\s]+$/i.test(value) ? value : null;
}

/** `https://www.instagram.com/tbs.md/` → `instagram.com/tbs.md` — the handle as people read it. */
function prettyUrl(url: string): string {
  return url.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/+$/, "");
}

/** `+373 60417671` → `+(373) 60 417 671`, the way the design writes a Moldovan number. */
export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  const md = /^373(\d{2})(\d{3})(\d{3})$/.exec(digits);
  return md ? `+(373) ${md[1]} ${md[2]} ${md[3]}` : value;
}

/**
 * "Contactează-ne" + the Think & Build Studio footer that close the product landings.
 * Contacts come from the site content (`useSiteContent`): phone and e-mail are real links;
 * a social network, the Telegram row and the phone row appear only once the admin sets them —
 * never a placeholder or an inert button on a public page. QR codes appear only when the
 * admin set an image (QrCodes renders nothing otherwise).
 *
 * Colours/fonts are inherited from the landing through `--sc-*` custom properties; `rows`
 * picks the design's arrangement of the phone/e-mail/Telegram rows (stacked or a 3-up grid).
 */
export default function StudioContact({
  className,
  rows = "stack",
}: {
  className?: string;
  rows?: "stack" | "grid";
}) {
  const l = useLoc();
  const { locale } = useLanguage();
  const { socials, contacts } = useSiteContent();
  const prefix = LOCALE_PREFIX[locale];

  const socialUrl = (type: Network | "telegram") =>
    safeUrl(socials.find((s) => s.type === type)?.url);
  const phone = contacts.find((c) => c.type === "phone")?.value.trim() || "";
  const email = contacts.find((c) => c.type === "email")?.value.trim() || "office@tbs.md";
  const telegram = socialUrl("telegram");
  const year = new Date().getFullYear();

  const networks: { type: Network; name: string }[] = [
    { type: "linkedin", name: "LinkedIn" },
    { type: "instagram", name: "Instagram" },
    { type: "facebook", name: "Facebook" },
  ];

  return (
    <div className={`${styles.root} ${className ?? ""}`}>
      <section className={styles.contact} aria-labelledby="intern-contact-title">
        <h2 id="intern-contact-title" className={styles.title}>
          {l(C.title)}
        </h2>

        {/* A network shows only once its URL is set in the admin — no "[Pagina firmei]"
            placeholders on a public page (same rule as InternContact). */}
        {networks.some(({ type }) => socialUrl(type)) && (
          <ul className={styles.socials}>
            {networks.map(({ type, name }) => {
              const url = socialUrl(type);
              if (!url) return null;
              return (
                <li key={type} className={styles.social} data-network={type}>
                  <span className={styles.socialIcon} aria-hidden="true">
                    <NetworkIcon type={type} />
                  </span>
                  <span className={styles.socialName}>{name}</span>
                  <span className={styles.socialHandle}>{prettyUrl(url)}</span>
                  <a className={styles.follow} href={url} target="_blank" rel="noopener noreferrer">
                    {l(C.follow)}
                  </a>
                </li>
              );
            })}
          </ul>
        )}

        <ul className={`${styles.rows} ${rows === "grid" ? styles.rowsGrid : ""}`}>
          {phone && (
            <li>
              <ContactRow
                icon={<PhoneIcon />}
                label={l(C.phone)}
                value={formatPhone(phone)}
                href={`tel:${phone.replace(/[^\d+]/g, "")}`}
              />
            </li>
          )}
          <li>
            <ContactRow icon={<MailIcon />} label={l(C.email)} value={email} href={`mailto:${email}`} />
          </li>
          {telegram && (
            <li>
              <ContactRow
                icon={<TelegramIcon />}
                label={l(C.telegram)}
                value={prettyUrl(telegram)}
                href={telegram}
                external
                tone="telegram"
              />
            </li>
          )}
        </ul>

        {/* QR codes appear only when the admin set an image — otherwise nothing is drawn. */}
        <QrCodes className={styles.qr} />
      </section>

      <footer className={styles.footer}>
        <div className={styles.footTop}>
          <a className={styles.footMail} href={`mailto:${email}`}>
            <span className={styles.tile} aria-hidden="true">
              <MailIcon />
            </span>
            <span>{email}</span>
          </a>
          <nav className={styles.footNav} aria-label={l(C.productsNav)}>
            {INTERN_PRODUCTS.map((p) => (
              <Link key={p.slug} href={`${prefix}/intern/${p.slug}`}>
                {p.name}
              </Link>
            ))}
          </nav>
        </div>

        <div className={styles.brand}>
          <p className={styles.wordmark}>
            Think <span className={styles.amp}>&amp;</span> Build
          </p>
          <p className={styles.studio}>{l(C.studio)}</p>
        </div>

        <div className={styles.footBottom}>
          <span>
            © {year} {l(C.copyright)}
          </span>
          <a href={`mailto:${email}`}>{email}</a>
        </div>
      </footer>
    </div>
  );
}

function ContactRow({
  icon,
  label,
  value,
  href,
  external = false,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  href: string | null;
  external?: boolean;
  tone?: "telegram";
}) {
  const body = (
    <>
      <span className={`${styles.tile} ${tone === "telegram" ? styles.tileTelegram : ""}`} aria-hidden="true">
        {icon}
      </span>
      <span className={styles.rowText}>
        <span className={styles.rowLabel}>{label}</span>
        <span className={styles.rowValue}>{value}</span>
      </span>
    </>
  );
  if (!href) return <div className={styles.row}>{body}</div>;
  return (
    <a
      className={styles.row}
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {body}
    </a>
  );
}

function NetworkIcon({ type }: { type: Network }) {
  if (type === "linkedin") {
    return <span className={styles.glyphText}>in</span>;
  }
  if (type === "facebook") {
    return (
      <svg viewBox="0 0 24 24" focusable="false">
        <path d="M14 8.5h2.5V5.2H14c-2.2 0-3.6 1.5-3.6 3.8v1.6H8.3v3.2h2.1V20h3.3v-6.2h2.4l.5-3.2h-2.9V9.3c0-.5.3-.8.8-.8Z" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" focusable="false">
      <rect x="4.5" y="4.5" width="15" height="15" rx="4.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="16.6" cy="7.5" r="1.1" fill="currentColor" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" focusable="false">
      <path
        d="M6.6 3.8 9 3.4l1.6 4-1.9 1.3a10.6 10.6 0 0 0 5.6 5.6l1.3-1.9 4 1.6-.4 2.4a2 2 0 0 1-2.1 1.7C10.4 17.6 5.4 12.6 4.9 5.9a2 2 0 0 1 1.7-2.1Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" focusable="false">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="m4.5 7 7.5 6 7.5-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg viewBox="0 0 24 24" focusable="false">
      <path
        d="m20 4.6-16 6.2 5.4 1.9 1.9 5.9 3-3.6 4 3 1.7-13.4ZM9.4 12.7l8-5.6-6.3 6.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
