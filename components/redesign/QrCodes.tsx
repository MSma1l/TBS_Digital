"use client";

import { mediaUrl } from "@/lib/api";
import { useLoc } from "@/lib/i18n/content";
import { useSiteContent } from "@/lib/siteContent";
import { CHROME } from "@/lib/redesign/copy/chrome";
import styles from "./QrCodes.module.css";

/** Only a site-relative path (`/api/uploads/…` or a bundled `/…` file) — CSP img-src is 'self'. */
const safeImage = (image: string | undefined) => {
  const v = (image ?? "").trim();
  return v.startsWith("/") && !v.startsWith("//") ? mediaUrl(v) : "";
};

/** Only an absolute http(s) URL becomes a link (admin data, not trusted markup). */
const safeUrl = (url: string | undefined) => {
  const v = (url ?? "").trim();
  return /^https?:\/\/\S+$/i.test(v) ? v : "";
};

/**
 * The QR codes the admin added (site content `qrCodes`), as a compact row of white tiles.
 * Owner's rule: a code is drawn ONLY when its `image` is set, its link ONLY when `url` is a
 * valid http(s) address, and with nothing to show the component renders nothing at all — no
 * heading, no empty box, no placeholder. Text colour and font are inherited from the host
 * section (currentColor); the tile itself stays white so the code scans in dark mode too.
 */
export function QrCodes({ className }: { className?: string }) {
  const l = useLoc();
  const { qrCodes } = useSiteContent();

  const items = (qrCodes ?? []).flatMap((q) => {
    const src = safeImage(q.image);
    return src ? [{ id: q.id, src, href: safeUrl(q.url), name: l(q.label).trim() }] : [];
  });
  if (items.length === 0) return null;

  return (
    <ul className={`${styles.list} ${className ?? ""}`} aria-label={l(CHROME.qrList)}>
      {items.map((q) => (
        <li key={q.id} className={styles.item}>
          <span className={styles.tile}>
            {/* eslint-disable-next-line @next/next/no-img-element -- admin QR image (uploaded or bundled), must stay pixel-exact */}
            <img
              className={styles.img}
              src={q.src}
              alt={q.name ? `${l(CHROME.qrCode)} — ${q.name}` : l(CHROME.qrCode)}
              width={128}
              height={128}
              loading="lazy"
              decoding="async"
            />
          </span>
          {q.name && <span className={styles.label}>{q.name}</span>}
          {q.href && (
            <a className={styles.link} href={q.href} target="_blank" rel="noopener noreferrer">
              {l(CHROME.qrOpen)}
              {q.name && <span className={styles.srOnly}> — {q.name}</span>}
              <span aria-hidden="true"> →</span>
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}
