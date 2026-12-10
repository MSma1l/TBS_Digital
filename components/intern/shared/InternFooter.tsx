"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useLoc } from "@/lib/i18n/content";
import { useSiteContent } from "@/lib/siteContent";
import { INTERN_PRODUCTS } from "@/lib/intern/products";
import { studioCopy } from "@/lib/intern/copy/studio";
import { InternIcon } from "./icons";
import { localePath } from "./links";
import styles from "./InternFooter.module.css";

/** The /intern footer: the studio's email, the six products, the big "Think & Build" mark. */
export default function InternFooter() {
  const { locale } = useLanguage();
  const l = useLoc();
  const { contacts } = useSiteContent();
  const email = contacts.find((c) => c.type === "email" && c.value.trim())?.value.trim();
  const year = 2026;

  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        {email && (
          <a className={styles.mail} href={`mailto:${email}`}>
            <span className={styles.mailTile}>
              <InternIcon name="mail" />
            </span>
            <span className={styles.mailText}>{email}</span>
          </a>
        )}
        <nav aria-label={l(studioCopy.footer.productsLabel)}>
          <ul className={styles.links}>
            {INTERN_PRODUCTS.map((p) => (
              <li key={p.slug}>
                <Link href={localePath(locale, `/intern/${p.slug}`)}>{p.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <Link href={localePath(locale, "/intern")} className={styles.mark} aria-label="Think & Build Studio">
        <span className={styles.wordmark} aria-hidden="true">
          Think <span className={styles.amp}>&amp;</span> Build
        </span>
        <span className={styles.studio} aria-hidden="true">
          {l(studioCopy.footer.studio)}
        </span>
      </Link>

      <div className={styles.bottom}>
        <span>© {year} Think &amp; Build Studio · tbs.md</span>
        {email && <a href={`mailto:${email}`}>{email}</a>}
      </div>
    </footer>
  );
}
