"use client";

import Link from "next/link";
import InternLangSelect from "@/components/intern/InternLangSelect";
import AtelierWindow from "@/components/intern/products/atelier/AtelierWindow";
import {
  ChatIcon,
  CheckIcon,
  ChipIcon,
  KeyIcon,
  LayersIcon,
  SparkIcon,
} from "@/components/intern/products/atelier/icons";
import StudioContact from "@/components/intern/products/ultimul-loc/StudioContact";
import { useLoc } from "@/lib/i18n/content";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { LOCALE_PREFIX } from "@/lib/i18n/locales";
import { ATELIER_COPY as T } from "@/lib/intern/copy/atelier";
import styles from "./AtelierLanding.module.css";

/** In-page anchors of the header links and the hero's secondary button. */
const ID = { models: "modele", agent: "mod-agent" } as const;

const CHIP_ICONS = { chat: ChatIcon, spark: SparkIcon, chip: ChipIcon, key: KeyIcon } as const;

/**
 * /intern/atelier — landing of Atelier, the local AI workspace for the Mac. Graphite surfaces,
 * a soft green accent, and the app itself drawn in HTML (atelier/AtelierWindow.tsx).
 *
 * There is no public download yet: every "Descarcă pentru Mac" button opens an e-mail to the
 * studio (subject "Atelier pentru Mac", localized) instead of pointing at a made-up build URL.
 */
export default function AtelierLanding() {
  const l = useLoc();
  const { locale } = useLanguage();
  const studioHref = `${LOCALE_PREFIX[locale]}/intern`;
  const downloadHref = `mailto:office@tbs.md?subject=${encodeURIComponent(l(T.downloadSubject))}`;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <a className={styles.brand} href="#top">
          <LayersIcon className={styles.brandIcon} />
          <span>atelier</span>
        </a>
        <nav className={styles.nav} aria-label={l(T.nav.label)}>
          <a href={`#${ID.models}`}>{l(T.nav.models)}</a>
          <a href={`#${ID.agent}`}>{l(T.nav.agent)}</a>
          <Link href={studioHref}>{l(T.nav.studio)}</Link>
        </nav>
        <div className={styles.lang}>
          <InternLangSelect tone="dark" />
        </div>
        <a className={`${styles.btn} ${styles.btnGreen} ${styles.headerCta}`} href={downloadHref}>
          {l(T.download)}
        </a>
      </header>

      <main id="top">
        <section className={styles.hero} aria-labelledby="at-title">
          <h1 id="at-title" className={styles.title}>
            <span className={styles.titleLine}>{l(T.hero.line1)}</span>{" "}
            <span className={styles.titleLine}>{l(T.hero.line2)}</span>
          </h1>
          <div className={styles.heroCtas}>
            <a className={`${styles.btn} ${styles.btnGreen} ${styles.btnGlow}`} href={downloadHref}>
              {l(T.download)}
            </a>
            <a className={`${styles.btn} ${styles.btnGhost}`} href={`#${ID.agent}`}>
              {l(T.hero.howItWorks)}
            </a>
          </div>
          <div className={styles.windowWrap}>
            <AtelierWindow />
          </div>
        </section>

        <section id={ID.models} className={styles.section} aria-labelledby="at-models">
          <div className={styles.modelsBox}>
            <h2 id="at-models" className={styles.h2}>
              {l(T.models.title)}
            </h2>
            <p className={styles.lead}>{l(T.models.text)}</p>

            <ul className={styles.connections}>
              {T.models.connections.map((c) => (
                <li key={c.title.ro} className={styles.connection}>
                  <span className={styles.checkRing} aria-hidden="true">
                    <CheckIcon />
                  </span>
                  <span className={styles.connText}>
                    <strong>{l(c.title)}</strong>
                    <span>{l(c.text)}</span>
                  </span>
                  <span className={styles.connState}>
                    {l(T.models.active)}
                    <span className={styles.toggle} aria-hidden="true" />
                  </span>
                </li>
              ))}
            </ul>

            <ul className={styles.chips}>
              {T.models.chips.map((chip) => {
                const Icon = CHIP_ICONS[chip.icon];
                return (
                  <li
                    key={chip.name.ro}
                    className={`${styles.chip} ${chip.selected ? styles.chipOn : ""}`}
                  >
                    <Icon className={styles.chipIcon} />
                    <span>{l(chip.name)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section id={ID.agent} className={styles.section} aria-labelledby="at-agent">
          <h2 id="at-agent" className={`${styles.h2} ${styles.agentTitle}`}>
            {l(T.agent.title)}
          </h2>
          <div className={styles.cards}>
            <article className={styles.card}>
              <h3 className={styles.h3}>{l(T.agent.modeTitle)}</h3>
              <p className={styles.cardText}>{l(T.agent.modeText)}</p>
              <ul className={styles.tools}>
                {T.agent.tools.map((t) => (
                  <li key={t.name}>
                    <code>↳ {t.name}</code>
                    <span>{l(t.detail)}</span>
                  </li>
                ))}
              </ul>
            </article>
            <article className={styles.card}>
              <h3 className={styles.h3}>{l(T.agent.localTitle)}</h3>
              <p className={styles.cardText}>{l(T.agent.localText)}</p>
              <ul className={styles.points}>
                {T.agent.localPoints.map((point) => (
                  <li key={point.ro}>
                    <CheckIcon className={styles.pointIcon} />
                    <span>{l(point)}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        <section className={styles.cta} aria-labelledby="at-cta">
          <span className={styles.appIcon} aria-hidden="true">
            <LayersIcon />
          </span>
          <h2 id="at-cta" className={styles.ctaTitle}>
            {l(T.cta.title)}
          </h2>
          <a className={`${styles.btn} ${styles.btnGreen}`} href={downloadHref}>
            {l(T.download)}
          </a>
        </section>
      </main>

      <StudioContact className={styles.contactTheme} rows="grid" />
    </div>
  );
}
