"use client";

import Image from "next/image";
import { Playfair_Display } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useLoc } from "@/lib/i18n/content";
import { INTERN_PRODUCTS, type InternSlug } from "@/lib/intern/products";
import { studioCopy, studioMocks, studioShowcase } from "@/lib/intern/copy/studio";
import { localePath } from "@/components/intern/shared/links";
import { InternIcon } from "@/components/intern/shared/icons";
import styles from "./Showcases.module.css";

// IQ-Arena's headline is set in a high-contrast serif in the design; Cyrillic for /ru.
const serif = Playfair_Display({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["700"],
  display: "swap",
  variable: "--font-intern-serif",
  preload: false,
});

/** The order of the large cards in the design (not the shelf order). */
const ORDER: InternSlug[] = ["crowe-portal", "imobiliar", "soft-security", "atelier", "iq-arena", "ultimul-loc"];

/** Two cards wear a different tile than the shelf does (the design's own choice). */
const CARD_ICON: Partial<Record<InternSlug, string>> = {
  "soft-security": "/intern/studio/soft-security-monitor.png",
  "iq-arena": "/intern/studio/iq-arena-gold.png",
};

/**
 * "Produse Interne": one large card per product, each in its own palette, with a glimpse of the
 * product. Board, listings, device map and AI chat are real HTML (crisp and translated); the two
 * games show their phone screens (raster crops of the design, public/intern/studio/).
 */
export default function Showcases() {
  const { locale } = useLanguage();
  const l = useLoc();

  return (
    <section className={`${styles.section} ${serif.variable}`} aria-labelledby="studio-products-title">
      <h2 id="studio-products-title" className={styles.title}>
        {l(studioCopy.showcase.title)}
      </h2>
      <div className={styles.stack}>
        {ORDER.map((slug) => {
          const product = INTERN_PRODUCTS.find((p) => p.slug === slug)!;
          const copy = studioShowcase[slug];
          return (
            <article key={slug} className={styles.card} data-product={slug} aria-labelledby={`showcase-${slug}`}>
              {slug === "iq-arena" && <Garland />}
              <div className={styles.head}>
                <Image
                  src={CARD_ICON[slug] ?? `/intern/icons/${slug}.png`}
                  alt=""
                  unoptimized
                  width={135}
                  height={140}
                  className={styles.icon}
                />
                <div className={styles.names}>
                  <h3 id={`showcase-${slug}`} className={styles.name}>
                    {product.name}
                  </h3>
                  <span className={styles.kicker}>{l(copy.kicker)}</span>
                </div>
              </div>
              <p className={styles.headline}>{l(copy.headline)}</p>
              <Link href={localePath(locale, `/intern/${slug}`)} className={styles.cta}>
                {l(copy.cta)} <span aria-hidden="true">→</span>
              </Link>
              <div className={styles.visual}>{VISUALS[slug](l)}</div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

type L = ReturnType<typeof useLoc>;

const VISUALS: Record<InternSlug, (l: L) => ReactNode> = {
  "crowe-portal": (l) => <CroweBoard l={l} />,
  imobiliar: (l) => <Listings l={l} />,
  "soft-security": (l) => <DeviceMap l={l} />,
  atelier: (l) => <AtelierChat l={l} />,
  "iq-arena": (l) => (
    <>
      <Image
        src="/intern/studio/iq-arena-phones.jpg"
        alt={l(studioMocks.iqArenaAlt)}
        unoptimized
        width={650}
        height={720}
        className={styles.phones}
      />
      <PhonePair
        label={l(studioMocks.iqArenaAlt)}
        framed
        shots={[
          { src: "/intern/iq-arena/phone-login.jpg", w: 612, h: 1312 },
          { src: "/intern/iq-arena/phone-join.jpg", w: 608, h: 1316 },
        ]}
      />
    </>
  ),
  "ultimul-loc": (l) => (
    <>
      <Image
        src="/intern/studio/ultimul-loc-phones.jpg"
        alt={l(studioMocks.ultimulLocAlt)}
        unoptimized
        width={733}
        height={650}
        className={styles.phones}
      />
      <PhonePair
        label={l(studioMocks.ultimulLocPairAlt)}
        shots={[
          { src: "/intern/ultimul-loc/step-1.webp", w: 560, h: 1181 },
          { src: "/intern/ultimul-loc/step-2.webp", w: 560, h: 1181 },
        ]}
      />
    </>
  ),
};

/**
 * The phone layout of the two game cards: two upright screens side by side (the 390px design),
 * in place of the tilted desktop composite. Only one of the two is ever displayed (CSS), so
 * assistive tech meets a single description.
 */
function PhonePair({
  label,
  shots,
  framed = false,
}: {
  label: string;
  shots: { src: string; w: number; h: number }[];
  framed?: boolean;
}) {
  return (
    <div className={`${styles.phonePair} ${framed ? styles.phonePairFramed : ""}`} role="img" aria-label={label}>
      {shots.map((s) => (
        <span key={s.src} className={styles.pairPhone}>
          <Image src={s.src} alt="" unoptimized width={s.w} height={s.h} />
        </span>
      ))}
    </div>
  );
}

function CroweBoard({ l }: { l: L }) {
  const m = studioMocks.crowe;
  return (
    <div className={styles.crowe} aria-hidden="true">
      <aside className={styles.croweSide}>
        <div className={styles.croweLogo}>
          <svg viewBox="0 0 24 24">
            <path d="M12 3 21 20h-3.4L12 9.2 6.4 20H3Z" fill="#e9b44c" />
          </svg>
          Crowe Portal
        </div>
        <ul>
          {m.nav.map((item, i) => (
            <li key={item.ro} className={i === 0 ? styles.croweActive : undefined}>
              {l(item)}
            </li>
          ))}
        </ul>
      </aside>
      <div className={styles.croweMain}>
        <div className={styles.croweTop}>
          <strong>{l(m.board)}</strong>
          <span className={styles.croweNew}>{l(m.newProject)}</span>
        </div>
        <div className={styles.croweCols}>
          <div className={styles.croweCol} data-tone="amber">
            <div className={styles.croweColHead}>
              {l(m.inWork)} <span>3</span>
            </div>
            <div className={styles.croweTask} data-tone="amber">
              <small>P1-312-12-J</small>„Vinăria Codru” S.R.L.
            </div>
            <div className={styles.croweTask} data-tone="teal">
              <small>P1-315-12-J</small>„Nistru Pack” S.R.L.
            </div>
          </div>
          <div className={styles.croweCol} data-tone="blue">
            <div className={styles.croweColHead}>
              {l(m.review)} <span>1</span>
            </div>
            <div className={styles.croweTask} data-tone="blue">
              <small>P1-309-12-G</small>BlueRiver Soft — GDPR
            </div>
          </div>
          <div className={styles.croweCol} data-tone="violet">
            <div className={styles.croweColHead}>
              {l(m.sent)} <span>2</span>
            </div>
            <div className={styles.croweTask} data-tone="violet">
              <small>P1-298-11-G</small>Orhei Fresh — GDPR
              <em>{l(m.canClose)}</em>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Listings({ l }: { l: L }) {
  const m = studioMocks.imobiliar;
  return (
    <div className={styles.imob} aria-hidden="true">
      <div className={styles.imobBar}>
        <span className={styles.imobOn}>{l(m.sale)}</span>
        <span>{l(m.city)}</span>
        <span>50–90 m²</span>
      </div>
      <div className={styles.imobCards}>
        <div className={styles.imobCard}>
          <div className={styles.imobArt} data-tone="green">
            <span className={styles.imobBadge}>{l(m.tour)}</span>
            <svg viewBox="0 0 140 130" className={styles.imobHouse}>
              <path d="M0 52 70 0l70 52Z" fill="#2f6447" />
              <rect x="11" y="52" width="118" height="78" fill="#f6f3ec" />
              <rect x="30" y="70" width="25" height="22" fill="#8fc2a6" />
              <rect x="85" y="70" width="25" height="22" fill="#8fc2a6" />
              <rect x="57" y="90" width="26" height="40" fill="#3f8763" />
            </svg>
          </div>
          <div className={styles.imobInfo}>
            <strong>74 500 €</strong>
            <span>{l(m.flat)}</span>
          </div>
        </div>
        <div className={`${styles.imobCard} ${styles.imobCardAlt}`}>
          <div className={styles.imobArt} data-tone="sand">
            <span className={styles.imobBadge}>{l(m.video)}</span>
            <svg viewBox="0 0 92 116" className={styles.imobBlock}>
              <rect width="92" height="116" fill="#f6f3ec" />
              <rect x="12" y="12" width="20" height="18" fill="#c9b994" />
              <rect x="60" y="12" width="20" height="18" fill="#c9b994" />
              <rect x="12" y="45" width="20" height="18" fill="#c9b994" />
              <rect x="60" y="45" width="20" height="18" fill="#c9b994" />
              <rect x="35" y="78" width="22" height="38" fill="#857353" />
            </svg>
          </div>
          <div className={styles.imobInfo}>
            <strong>129 000 €</strong>
            <span>{l(m.house)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function DeviceMap({ l }: { l: L }) {
  const m = studioMocks.security;
  return (
    <div className={styles.sec} aria-hidden="true">
      <div className={styles.secStats}>
        <div>
          <strong>34</strong>
          {l(m.devices)}
        </div>
        <div data-tone="ok">
          <strong>27</strong>
          {l(m.online)}
        </div>
        <div data-tone="bad">
          <strong>3</strong>
          {l(m.critical)}
        </div>
      </div>
      <div className={styles.secGroup}>
        <div className={styles.secGroupHead}>
          {l(m.office)} <span>· {l(m.oneCritical)}</span>
        </div>
        <div className={styles.secDevices}>
          <div data-tone="bad">
            <b>NB-V07</b>
            <span>{l(m.antivirusOff)}</span>
          </div>
          <div data-tone="ok">
            <b>WS-V03</b>
            <span>CPU 12% · 46°</span>
          </div>
          <div data-tone="warn">
            <b>WS-K02</b>
            <span>{l(m.disk)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function AtelierChat({ l }: { l: L }) {
  const m = studioMocks.atelier;
  return (
    <div className={styles.atelier} aria-hidden="true">
      <div className={styles.atelierBar}>
        <i />
        <i />
        <i />
      </div>
      <div className={styles.atelierBody}>
        <aside className={styles.atelierSide}>
          <div className={styles.atelierLogo}>
            <InternIcon name="layers" />
            atelier
          </div>
          <ul>
            <li className={styles.atelierActive}>spicul-auriu</li>
            <li>raport-lunar</li>
            <li>bot-programari</li>
          </ul>
        </aside>
        <div className={styles.atelierChat}>
          <p className={styles.atelierUser}>{l(m.prompt)}</p>
          <p>
            {l(m.before)} <code>index.html</code> {l(m.and)} <code>menu.json</code>
            {l(m.after)}
          </p>
          <span className={styles.atelierTool}>↳ write_files</span>
          <span className={styles.atelierTool}>↳ run_command</span>
          <p>{l(m.done)}</p>
        </div>
      </div>
    </div>
  );
}

/** The string of Christmas lights across the top of the IQ-Arena card. */
function Garland() {
  return (
    <div className={styles.garland} aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  );
}
