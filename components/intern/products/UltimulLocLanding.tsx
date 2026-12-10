"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Rubik } from "next/font/google";
import InternLangSelect from "@/components/intern/InternLangSelect";
import StudioContact from "@/components/intern/products/ultimul-loc/StudioContact";
import { useLoc } from "@/lib/i18n/content";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { LOCALE_PREFIX } from "@/lib/i18n/locales";
import { ULTIMUL_LOC_COPY as T } from "@/lib/intern/copy/ultimul-loc";
import styles from "./UltimulLocLanding.module.css";

// The game's display face (heavy, rounded) — cyrillic for /ru, latin-ext for ă â î ș ț.
const rubik = Rubik({
  variable: "--font-ul",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["500", "600", "700", "800", "900"],
  display: "swap",
  preload: false,
});

/** The game's name — a proper noun, the same in every language. */
const NAME = "Ultimul Loc";

/** In-page anchors (the header links and the hero/CTA buttons point at these). */
const ID = {
  howToPlay: "cum-se-joaca",
  cards: "cartile",
  play: "joaca",
} as const;

/**
 * /intern/ultimul-loc — landing of the party game "Ultimul Loc" (the bunker game).
 * A dark, warm "shelter" look: hazard tape, riveted metal plates, amber glow. The art (app
 * icon, phone screens) are cut-outs of the design in public/intern/ultimul-loc/; everything
 * else is real text, localized through lib/intern/copy/ultimul-loc.ts.
 *
 * There is no public store link yet, so "Joacă" / "Creează o cameră" lead to the closing
 * call-to-action and the App Store button is not a link.
 */
export default function UltimulLocLanding() {
  const l = useLoc();
  const { locale } = useLanguage();
  const studioHref = `${LOCALE_PREFIX[locale]}/intern`;

  // On a phone the stats are a sideways strip; like the design, it opens centred.
  const statsRef = useRef<HTMLUListElement | null>(null);
  useEffect(() => {
    const el = statsRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);

  return (
    <div className={`${rubik.variable} ${styles.page}`}>
      <div className={styles.tape} aria-hidden="true" />

      <header className={styles.header}>
        <a className={styles.brand} href="#top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.brandIcon}
            src="/intern/ultimul-loc/logo.webp"
            alt=""
            width={160}
            height={161}
            decoding="async"
          />
          <span>{NAME}</span>
        </a>
        <nav className={styles.nav} aria-label={l(T.nav.label)}>
          <a href={`#${ID.howToPlay}`}>{l(T.nav.howToPlay)}</a>
          <a href={`#${ID.cards}`}>{l(T.nav.cards)}</a>
          <Link href={studioHref}>{l(T.nav.studio)}</Link>
        </nav>
        <div className={styles.headerActions}>
          <div className={styles.lang}>
            <InternLangSelect tone="dark" />
          </div>
          <a
            className={`${styles.btn} ${styles.btnPrimary} ${styles.btnSmall}`}
            href={`#${ID.play}`}
          >
            {l(T.nav.play)}
          </a>
        </div>
      </header>

      <main id="top">
        <section className={styles.hero} aria-labelledby="ul-title">
          <h1 id="ul-title" className={styles.title}>
            {NAME}
          </h1>
          <p className={styles.tagline}>{l(T.hero.tagline)}</p>
          <div className={styles.heroCtas}>
            <a
              className={`${styles.btn} ${styles.btnPrimary}`}
              href={`#${ID.play}`}
            >
              {l(T.hero.createRoom)}
            </a>
            <a
              className={`${styles.btn} ${styles.btnGhost}`}
              href={`#${ID.howToPlay}`}
            >
              {l(T.hero.howToPlay)}
            </a>
          </div>
          <div className={styles.heroArt}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className={styles.heroIcon}
              src="/intern/ultimul-loc/hero-icon.webp"
              alt={l(T.hero.iconAlt)}
              width={481}
              height={484}
              decoding="async"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className={styles.heroPhone}
              src="/intern/ultimul-loc/hero-phone.webp"
              alt={l(T.hero.phoneAlt)}
              width={677}
              height={1330}
              decoding="async"
            />
          </div>
        </section>

        <div className={styles.tape} aria-hidden="true" />

        <section className={styles.stats} aria-label={NAME}>
          <ul ref={statsRef} className={styles.statsList}>
            {T.stats.map((s) => (
              <li key={s.value.ro} className={`${styles.plate} ${styles.stat}`}>
                <span className={styles.statValue}>{l(s.value)}</span>
                <span className={styles.statLabel}>{l(s.label)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section
          id={ID.howToPlay}
          className={styles.steps}
          aria-labelledby="ul-steps"
        >
          <h2 id="ul-steps" className={styles.sectionTitle}>
            {l(T.steps.title)}
          </h2>
          <ol className={styles.stepList}>
            {T.steps.items.map((s) => (
              <li key={s.image} className={styles.step}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className={styles.stepShot}
                  src={s.image}
                  alt={l(s.alt)}
                  width={560}
                  height={1181}
                  loading="lazy"
                  decoding="async"
                />
                <h3 className={styles.stepTitle}>{l(s.title)}</h3>
                <p className={styles.stepText}>{l(s.text)}</p>
              </li>
            ))}
          </ol>
        </section>

        <section
          id={ID.cards}
          className={styles.cardsSection}
          aria-labelledby="ul-cards"
        >
          <div className={`${styles.plate} ${styles.cardsPlate}`}>
            <h2 id="ul-cards" className={styles.cardsTitle}>
              {l(T.cards.title)}
            </h2>
            <ul className={styles.cardGrid}>
              {T.cards.items.map((c) => (
                <li key={c.tone} className={styles.card} data-tone={c.tone}>
                  <span className={styles.cardLabel}>{l(c.label)}</span>
                  <span className={styles.cardValue}>{l(c.value)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          id={ID.play}
          className={styles.ctaSection}
          aria-labelledby="ul-cta"
        >
          <div className={`${styles.plate} ${styles.ctaPlate}`}>
            <h2 id="ul-cta" className={styles.ctaTitle}>
              {l(T.cta.title)}
            </h2>
            <div className={styles.ctaButtons}>
              <span
                className={`${styles.btn} ${styles.btnPrimary} ${styles.btnStore}`}
              >
                {l(T.cta.appStore)}
              </span>
              <span className={`${styles.btn} ${styles.btnDark}`}>
                {l(T.cta.googlePlay)}
              </span>
            </div>
          </div>
        </section>
      </main>

      <StudioContact className={styles.contactTheme} rows="stack" />
    </div>
  );
}
