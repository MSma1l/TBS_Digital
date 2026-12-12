"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useLoc } from "@/lib/i18n/content";
import { INTERN_PRODUCTS } from "@/lib/intern/products";
import { studioCopy } from "@/lib/intern/copy/studio";
import { BrandMark } from "@/components/redesign/BrandLogo";
import InternLangSelect from "@/components/intern/InternLangSelect";
import InternContact from "@/components/intern/shared/InternContact";
import InternFooter from "@/components/intern/shared/InternFooter";
import { InternIcon, type InternIconName } from "@/components/intern/shared/icons";
import { localePath } from "@/components/intern/shared/links";
import Showcases from "./Showcases";
import styles from "./StudioPage.module.css";

const FEATURE_ICONS: Record<string, InternIconName> = {
  languages: "translate",
  platforms: "devices",
  ai: "sparkles",
  servers: "server",
  gdpr: "shield",
  telegram: "send",
};

const SERVICE_ICONS: Record<string, { icon: InternIconName; tone: string }> = {
  "ai-automation": { icon: "sparkle", tone: "amber" },
  landing: { icon: "browser", tone: "mint" },
  crm: { icon: "users", tone: "periwinkle" },
  telegram: { icon: "send", tone: "sky" },
  mobile: { icon: "phone", tone: "sand" },
  ecommerce: { icon: "cart", tone: "coral" },
  desktop: { icon: "monitor", tone: "lilac" },
  rag: { icon: "server", tone: "mint" },
};

/**
 * /intern — the Think & Build Studio showcase: header with the product chips, the hero, the
 * shelf of six products, one large card per product (Showcases), the details, the services
 * we sell to clients, contacts and the footer. Copy: lib/intern/copy/studio.ts.
 */
export default function StudioPage() {
  const { locale } = useLanguage();
  const l = useLoc();
  const href = (path: string) => localePath(locale, path);
  const c = studioCopy;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.bar}>
          <Link href={href("/intern")} className={styles.brand} aria-label={l(c.header.home)}>
            <BrandMark className={styles.logo} />
            <span className={styles.brandName}>
              Think &amp; Build <span className={styles.brandStudio}>Studio</span>
            </span>
          </Link>
          <div className={styles.actions}>
            <InternLangSelect />
            <Link href={href("/#oferta")} className={styles.cta}>
              {l(c.header.cta)}
            </Link>
          </div>
        </div>
        <nav aria-label={l(c.header.chipsLabel)} className={styles.chipsWrap}>
          <ul className={styles.chips}>
            {INTERN_PRODUCTS.map((p) => (
              <li key={p.slug}>
                <Link href={href(`/intern/${p.slug}`)} className={styles.chip}>
                  <Image
                    src={
                      p.slug === "soft-security"
                        ? "/intern/studio/soft-security-monitor.png"
                        : `/intern/icons/${p.slug}.png`
                    }
                    alt=""
                    unoptimized
                    width={135}
                    height={140}
                    className={styles.chipIcon}
                  />
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main>
        <section className={styles.hero} aria-labelledby="studio-hero-title">
          <h1 id="studio-hero-title" className={styles.heroTitle}>
            {l(c.hero.title)}
          </h1>
          <div className={styles.heroActions}>
            <a href="#produse" className={styles.btnPrimary}>
              {l(c.hero.primary)}
            </a>
            <Link href={href("/#servicii")} className={styles.btnSecondary}>
              {l(c.hero.secondary)} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        <section id="produse" className={styles.shelf} aria-label={l(c.shelf.label)}>
          <div className={styles.shelfHead} aria-hidden="true">
            <span>{l(c.shelf.label)}</span>
            <span>{l(c.shelf.count)}</span>
          </div>
          <ul className={styles.shelfGrid}>
            {INTERN_PRODUCTS.map((p, i) => (
              <li key={p.slug}>
                <Link href={href(`/intern/${p.slug}`)} className={styles.shelfItem}>
                  <Image
                    src={`/intern/icons/${p.slug}.png`}
                    alt=""
                    unoptimized
                    width={135}
                    height={140}
                    className={styles.shelfIcon}
                    priority={i < 3}
                  />
                  <span className={styles.shelfName}>{p.name}</span>
                  <span className={styles.shelfTag}>{l(p.tagline)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <Showcases />

        <section className={styles.features} aria-labelledby="studio-features-title">
          <h2 id="studio-features-title" className={styles.sectionTitle}>
            {l(c.features.title)}
          </h2>
          <ul className={styles.featureGrid}>
            {c.features.items.map((f) => (
              <li key={f.id} className={styles.feature}>
                <span className={styles.featureIcon}>
                  <InternIcon name={FEATURE_ICONS[f.id] ?? "sparkle"} />
                </span>
                <h3 className={styles.featureTitle}>{l(f.title)}</h3>
                <p className={styles.featureText}>{l(f.text)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.services} aria-labelledby="studio-services-title">
          <div className={styles.servicesInner}>
            <h2 id="studio-services-title" className={styles.servicesTitle}>
              {l(c.services.title)}
            </h2>
            <ul className={styles.serviceGrid}>
              {c.services.items.map((s) => {
                const meta = SERVICE_ICONS[s.id];
                return (
                  <li key={s.id}>
                    <Link href={href(s.href)} className={styles.service}>
                      <span className={styles.serviceIcon} data-tone={meta?.tone}>
                        <InternIcon name={meta?.icon ?? "sparkle"} strokeWidth={2} />
                      </span>
                      <span className={styles.serviceText}>
                        <span className={styles.serviceTitle}>{l(s.title)}</span>
                        <span className={styles.serviceSub}>{l(s.text)}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <InternContact />
      </main>

      <InternFooter />
    </div>
  );
}
