"use client";

import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import InternLangSelect from "@/components/intern/InternLangSelect";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useLoc } from "@/lib/i18n/content";
import { LOCALE_PREFIX } from "@/lib/i18n/locales";
import { SOFT_SECURITY_COPY as C, SOFT_SECURITY_DEMO_HREF } from "@/lib/intern/copy/soft-security";
import Dashboard from "./soft-security/Dashboard";
import FeatureCards from "./soft-security/FeatureCards";
import StudioContactFooter from "./soft-security/StudioContactFooter";
import styles from "./SoftSecurityLanding.module.css";

/** In-page anchors (the header links and "Vezi funcțiile" scroll to them). */
const IDS = { features: "functii", how: "cum-functioneaza" } as const;

/**
 * /intern/soft-security — the landing of Soft Security, the studio's IT inventory and
 * monitoring product. Dark, mint-accented page from the approved design: header, hero with the
 * live-HTML device map, features, the agent's checks, the three steps, a demo CTA and the
 * studio contact block + footer.
 */
export default function SoftSecurityLanding() {
  const l = useLoc();
  const { locale } = useLanguage();
  const studioHref = `${LOCALE_PREFIX[locale]}/intern`;

  return (
    <div className={styles.page} id="top">
      <header className={styles.header}>
        <div className={`${styles.container} ${styles.headerRow}`}>
          <a href="#top" className={styles.logo} aria-label={l(C.nav.homeLabel)}>
            <span className={styles.logoMark} aria-hidden="true" />
            <span className={styles.logoName}>{C.name}</span>
          </a>
          <nav className={styles.nav} aria-label={l(C.nav.menuLabel)}>
            <a href={`#${IDS.features}`}>{l(C.nav.features)}</a>
            <a href={`#${IDS.how}`}>{l(C.nav.how)}</a>
            <Link href={studioHref} className={styles.studio}>
              <ArrowLeft aria-hidden="true" />
              {l(C.nav.studio)}
            </Link>
          </nav>
          <div className={styles.headerEnd}>
            <span className={styles.langSlot}>
              <InternLangSelect tone="dark" />
            </span>
            <a
              className={`${styles.btn} ${styles.btnPrimary} ${styles.headerCta}`}
              href={SOFT_SECURITY_DEMO_HREF}
              aria-label={l(C.nav.demo)}
            >
              <span className={styles.ctaFull}>{l(C.nav.demo)}</span>
              <span className={styles.ctaShort} aria-hidden="true">
                {l(C.nav.demoShort)}
              </span>
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className={`${styles.container} ${styles.hero}`}>
          <h1 className={styles.h1}>{l(C.hero.title)}</h1>
          <div className={styles.heroCtas}>
            <a className={`${styles.btn} ${styles.btnPrimary} ${styles.btnLg}`} href={SOFT_SECURITY_DEMO_HREF}>
              {l(C.nav.demo)}
            </a>
            <a className={`${styles.btn} ${styles.btnGhost} ${styles.btnLg}`} href={`#${IDS.features}`}>
              {l(C.hero.seeFeatures)}
            </a>
          </div>
          <div className={styles.dashStage}>
            <Dashboard />
          </div>
        </section>

        <section id={IDS.features} className={`${styles.container} ${styles.section} ${styles.features}`} aria-labelledby="ss-features">
          <h2 id="ss-features" className={styles.h2Big}>
            {l(C.features.title)}
          </h2>
          <FeatureCards />
        </section>

        <section className={`${styles.container} ${styles.section}`} aria-labelledby="ss-checks">
          <h2 id="ss-checks" className={styles.h2Mid}>
            {l(C.checks.title)}
          </h2>
          <ul className={styles.checks}>
            {C.checks.items.map((item) => (
              <li key={item.ro}>
                <span className={styles.checkBox} aria-hidden="true">
                  <Check />
                </span>
                {l(item)}
              </li>
            ))}
          </ul>
        </section>

        <section id={IDS.how} className={`${styles.container} ${styles.section}`} aria-labelledby="ss-steps">
          <h2 id="ss-steps" className={styles.h2Mid}>
            {l(C.steps.title)}
          </h2>
          <ol className={styles.steps}>
            {C.steps.items.map((step, i) => (
              <li key={step.title.ro}>
                <span className={styles.stepNo} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className={styles.stepTitle}>{l(step.title)}</h3>
                <p className={styles.stepBody}>{l(step.body)}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={`${styles.container} ${styles.cta}`} aria-labelledby="ss-cta">
          <h2 id="ss-cta" className={styles.ctaTitle}>
            {l(C.cta.title)}
          </h2>
          <a className={`${styles.btn} ${styles.btnPrimary} ${styles.btnLg}`} href={SOFT_SECURITY_DEMO_HREF}>
            {l(C.nav.demo)}
          </a>
        </section>
      </main>

      <StudioContactFooter tone="mint" />
    </div>
  );
}
