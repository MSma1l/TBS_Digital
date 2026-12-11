"use client";

import { useLoc } from "@/lib/i18n/content";
import { useSiteContent } from "@/lib/siteContent";
import { QrCodes } from "@/components/redesign/QrCodes";
import { studioCopy } from "@/lib/intern/copy/studio";
import { InternIcon, type InternIconName } from "./icons";
import { formatPhone, telHref } from "./links";
import styles from "./InternContact.module.css";

type Network = "linkedin" | "instagram" | "facebook";
const NETWORKS: { type: Network; label: string; icon: InternIconName }[] = [
  { type: "linkedin", label: "LinkedIn", icon: "linkedin" },
  { type: "instagram", label: "Instagram", icon: "instagram" },
  { type: "facebook", label: "Facebook", icon: "facebook" },
];

/** A readable handle for a profile URL: `https://t.me/tbs` → `@tbs`, LinkedIn → its path. */
export function socialHandle(url: string, at = false): string {
  try {
    const u = new URL(url);
    const path = u.pathname.replace(/\/+$/, "").replace(/^\/+/, "");
    if (!path) return u.host.replace(/^www\./, "");
    if (at) return `@${path.split("/").pop()}`;
    return `${u.host.replace(/^www\./, "")}/${path}`;
  } catch {
    return url;
  }
}

/**
 * "Contactează-ne": the company's social profiles, phone, email and Telegram, ALL taken from
 * the live site content (`useSiteContent()`, edited in the admin). A network appears only once
 * its URL is set — never a placeholder or a dead link — so with no socials filled in the row
 * of profile cards is simply not drawn. QR codes appear only when the admin set an image.
 */
export default function InternContact({ id = "contact" }: { id?: string }) {
  const l = useLoc();
  const { socials, contacts } = useSiteContent();
  const copy = studioCopy.contact;

  // Only an absolute http(s) URL counts — anything else (empty, `javascript:`…) hides the item.
  const urlOf = (type: string) => {
    const url = socials.find((s) => s.type === type)?.url.trim() ?? "";
    return /^https?:\/\/\S+$/i.test(url) ? url : undefined;
  };
  const profiles = NETWORKS.flatMap((n) => {
    const url = urlOf(n.type);
    return url ? [{ ...n, url }] : [];
  });
  const telegram = urlOf("telegram");
  const phone = contacts.find((c) => c.type === "phone" && c.value.trim())?.value.trim();
  const email = contacts.find((c) => c.type === "email" && c.value.trim())?.value.trim();

  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={styles.title}>
        {l(copy.title)}
      </h2>

      {profiles.length > 0 && (
        <ul className={styles.profiles} data-count={profiles.length}>
          {profiles.map((p) => (
            <li key={p.type} className={styles.profile} data-network={p.type}>
              <span className={styles.profileIcon}>
                <InternIcon name={p.icon} strokeWidth={2} />
              </span>
              <span className={styles.profileName}>{p.label}</span>
              <span className={styles.profileHandle}>{socialHandle(p.url, p.type === "instagram")}</span>
              <a className={styles.follow} href={p.url} target="_blank" rel="noopener noreferrer">
                {l(copy.follow)} <span aria-hidden="true">→</span>
                <span className={styles.srOnly}> {p.label}</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      {(phone || email || telegram) && (
        <ul className={styles.direct}>
          {phone && (
            <li>
              <a className={styles.card} href={telHref(phone)}>
                <span className={styles.tile}>
                  <PhoneGlyph />
                </span>
                <span className={styles.cardText}>
                  <span className={styles.cardLabel}>{l(copy.phone)}</span>
                  <span className={styles.cardValue}>{formatPhone(phone)}</span>
                </span>
              </a>
            </li>
          )}
          {email && (
            <li>
              <a className={styles.card} href={`mailto:${email}`}>
                <span className={styles.tile}>
                  <InternIcon name="mail" />
                </span>
                <span className={styles.cardText}>
                  <span className={styles.cardLabel}>{l(copy.email)}</span>
                  <span className={styles.cardValue}>{email}</span>
                </span>
              </a>
            </li>
          )}
          {telegram && (
            <li>
              <a className={styles.card} href={telegram} target="_blank" rel="noopener noreferrer">
                <span className={`${styles.tile} ${styles.tileTelegram}`}>
                  <InternIcon name="send" />
                </span>
                <span className={styles.cardText}>
                  <span className={styles.cardLabel}>Telegram</span>
                  <span className={styles.cardValue}>{socialHandle(telegram, true)}</span>
                </span>
              </a>
            </li>
          )}
        </ul>
      )}

      {/* QR codes appear only when the admin set an image — otherwise nothing is drawn. */}
      <QrCodes className={styles.qr} />
    </section>
  );
}

function PhoneGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M8.6 3.5H6A2 2 0 0 0 4 5.6C4.3 13.6 10.4 19.7 18.4 20a2 2 0 0 0 2.1-2v-2.6a1 1 0 0 0-.8-1l-3.4-.8a1 1 0 0 0-1 .3l-1.4 1.6a12 12 0 0 1-5.4-5.4l1.6-1.4a1 1 0 0 0 .3-1l-.8-3.4a1 1 0 0 0-1-.8Z" />
    </svg>
  );
}
