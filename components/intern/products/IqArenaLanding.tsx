"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, Plus, Zap } from "lucide-react";
import InternLangSelect from "@/components/intern/InternLangSelect";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useLoc } from "@/lib/i18n/content";
import { LOCALE_PREFIX } from "@/lib/i18n/locales";
import { IQ_ARENA_COPY as C, IQ_ARENA_STORE_FALLBACK } from "@/lib/intern/copy/iq-arena";
import { useSiteContent } from "@/lib/siteContent";
import { iqSerif, iqSerifCyr } from "./iq-arena/fonts";
import { useOnScreen } from "./iq-arena/useOnScreen";
import { SnowHills, Snowfall, StringLights } from "./iq-arena/Winter";
import StudioContactFooter from "./soft-security/StudioContactFooter";
import styles from "./IqArenaLanding.module.css";

/** In-page anchors of the header. */
const IDS = { how: "cum-se-joaca", download: "descarca" } as const;

/** A store link from the admin-editable project data, only if it is a real web address. */
const storeUrl = (url: string | undefined) => (url && /^https:\/\//i.test(url) ? url : "");

function StoreButtons({ appStore, playStore }: { appStore: string; playStore: string }) {
  const l = useLoc();
  const external = (href: string) =>
    href.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <div className={styles.stores}>
      <a className={`${styles.btn} ${styles.btnGold}`} href={appStore} {...external(appStore)}>
        {l(C.store.appStore)} <span aria-hidden="true">→</span>
      </a>
      <a className={`${styles.btn} ${styles.btnDark}`} href={playStore} {...external(playStore)}>
        {l(C.store.googlePlay)}
      </a>
    </div>
  );
}

/**
 * /intern/iq-arena — the landing of IQ-Arena, the studio's trivia game, in its Christmas
 * edition: navy page with a string of lights, snowfall and snowy hills, the app's screens,
 * how a round works, the game's features, a download call and the studio contact + footer.
 */
export default function IqArenaLanding() {
  const l = useLoc();
  const { locale } = useLanguage();
  const { projects } = useSiteContent();
  const topRef = useRef<HTMLDivElement | null>(null);
  const heroOnScreen = useOnScreen(topRef);

  const project = projects.find((p) => p.id === "iq-arena");
  const appStore = storeUrl(project?.appStore);
  const playStore = storeUrl(project?.playStore);
  const studioHref = `${LOCALE_PREFIX[locale]}/intern`;

  return (
    <div className={`${styles.page} ${iqSerif.variable} ${iqSerifCyr.variable}`} id="top">
      <div ref={topRef} className={styles.top} data-motion={heroOnScreen ? "running" : "paused"}>
        <StringLights />
        <Snowfall />

        <header className={styles.header}>
          <div className={`${styles.container} ${styles.headerRow}`}>
            <a href="#top" className={styles.logo} aria-label={l(C.nav.homeLabel)}>
              <span className={styles.logoMark} aria-hidden="true">
                <Zap />
              </span>
              <span className={styles.logoName}>{C.name}</span>
            </a>
            <nav className={styles.nav} aria-label={l(C.nav.menuLabel)}>
              <a href={`#${IDS.how}`}>{l(C.nav.how)}</a>
              <a href={`#${IDS.download}`}>{l(C.nav.download)}</a>
              <Link href={studioHref} className={styles.studio}>
                <ArrowLeft aria-hidden="true" />
                {l(C.nav.studio)}
              </Link>
            </nav>
            <span className={styles.langSlot}>
              <InternLangSelect tone="dark" />
            </span>
          </div>
        </header>

        <section className={`${styles.container} ${styles.hero}`} aria-labelledby="iq-title">
          <div className={styles.heroText}>
            <h1 id="iq-title" className={styles.h1}>
              {l(C.hero.title)}
            </h1>
            {/* Up top the store buttons lead to the download section (the listings are not
                public yet — see IQ_ARENA_STORE_FALLBACK); once set they go straight out. */}
            <StoreButtons appStore={appStore || `#${IDS.download}`} playStore={playStore || `#${IDS.download}`} />
          </div>
          {/* `unoptimized`: the optimizer only serves /projects/* (next.config.ts localPatterns);
              these crops are already sized for a ~250px phone at 2.5x. */}
          <div className={styles.phones} role="group" aria-label={l(C.hero.phonesLabel)}>
            <div className={`${styles.phone} ${styles.phoneLow}`}>
              <Image
                src="/intern/iq-arena/phone-login.jpg"
                alt={l(C.hero.loginAlt)}
                width={612}
                height={1312}
                unoptimized
                priority
              />
            </div>
            <div className={`${styles.phone} ${styles.phoneHigh}`}>
              <Image
                src="/intern/iq-arena/phone-join.jpg"
                alt={l(C.hero.joinAlt)}
                width={608}
                height={1316}
                unoptimized
                priority
              />
            </div>
          </div>
        </section>

        <SnowHills />
      </div>

      <main>
        <section id={IDS.how} className={`${styles.container} ${styles.steps}`} aria-labelledby="iq-steps">
          <h2 id="iq-steps" className={styles.h2}>
            {l(C.steps.title)}
          </h2>
          <ol className={styles.stepGrid}>
            <li className={styles.step}>
              <span className={styles.plus} aria-hidden="true">
                <Plus />
              </span>
              <h3 className={styles.stepTitle}>{l(C.steps.create.title)}</h3>
              <p className={styles.stepBody}>{l(C.steps.create.body)}</p>
            </li>
            <li className={styles.step}>
              <span className={styles.code} aria-hidden="true">
                {C.steps.share.code}
              </span>
              <h3 className={styles.stepTitle}>{l(C.steps.share.title)}</h3>
              <p className={styles.stepBody}>{l(C.steps.share.body)}</p>
            </li>
            <li className={`${styles.step} ${styles.stepWide}`}>
              <span className={styles.timer} aria-hidden="true">
                <b>{C.steps.answer.seconds}</b>
                <span>{l(C.steps.answer.unit)}</span>
              </span>
              <h3 className={styles.stepTitle}>{l(C.steps.answer.title)}</h3>
              <p className={styles.stepBody}>{l(C.steps.answer.body)}</p>
            </li>
          </ol>
        </section>

        <div className={styles.container}>
          <ul className={styles.features}>
            {C.features.map((f) => (
              <li key={f.title.ro}>
                <h3>{l(f.title)}</h3>
                <p>{l(f.body)}</p>
              </li>
            ))}
          </ul>
        </div>

        <section id={IDS.download} className={`${styles.container} ${styles.download}`} aria-labelledby="iq-cta">
          <div className={styles.ctaCard}>
            <h2 id="iq-cta" className={styles.ctaTitle}>
              {l(C.cta.title)}
            </h2>
            <StoreButtons
              appStore={appStore || IQ_ARENA_STORE_FALLBACK.appStore}
              playStore={playStore || IQ_ARENA_STORE_FALLBACK.playStore}
            />
          </div>
        </section>
      </main>

      <StudioContactFooter tone="gold" />
    </div>
  );
}
