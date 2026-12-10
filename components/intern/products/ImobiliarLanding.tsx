"use client";

import { ArrowLeft, ChevronDown, House } from "lucide-react";
import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import InternLangSelect from "@/components/intern/InternLangSelect";
import { useLoc, type LocalizedText } from "@/lib/i18n/content";
import { IMOBILIAR_COPY as C } from "@/lib/intern/copy/imobiliar";
import ContactFooter from "./crowe-portal/ContactFooter";
import { mailto, useLocalePath, useOfficeContacts } from "./crowe-portal/links";
import styles from "./ImobiliarLanding.module.css";

/**
 * /intern/imobiliar — the Imobiliar product landing (design: "Produse", pages 5–6).
 * Header · hero with the search panel and three sample listings · "groups vs Imobiliar" ·
 * FIG 1.1–1.3 · "Vinzi sau dai în chirie?" · contact + footer.
 *
 * The search panel really filters the three sample listings (the design's own promise:
 * "Filtre care chiar filtrează"). Listing photos are drawn as the design's labelled
 * placeholders — the design has no real photographs to crop.
 */

type Deal = "sale" | "rent";
type Listing = {
  id: string;
  photo: LocalizedText;
  badge: LocalizedText;
  price: string;
  monthly?: boolean;
  amount: number;
  area: number;
  deal: Deal;
  region: string;
  desc: LocalizedText;
  tone: "sage" | "sand" | "mist";
};

const LISTINGS: Listing[] = [
  {
    id: "botanica",
    photo: C.listings.photoApartment,
    badge: C.listings.tour3d,
    price: "74 500 €",
    amount: 74500,
    area: 64,
    deal: "sale",
    region: "chisinau",
    desc: C.listings.apartment2,
    tone: "sage",
  },
  {
    id: "stauceni",
    photo: C.listings.photoHouse,
    badge: C.listings.video,
    price: "129 000 €",
    amount: 129000,
    area: 120,
    deal: "sale",
    region: "chisinau",
    desc: C.listings.house4,
    tone: "sand",
  },
  {
    id: "centru",
    photo: C.listings.photoApartment,
    badge: C.listings.rent,
    price: "350 €",
    monthly: true,
    amount: 350,
    area: 42,
    deal: "rent",
    region: "chisinau",
    desc: C.listings.apartment1,
    tone: "mist",
  },
];

/** Accent-free, lower-case form for a forgiving region match ("Chisinau" = "Chișinău" = "Кишинёв"). */
function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
}
const REGION_ALIASES: Record<string, string[]> = {
  chisinau: ["chisinau", "кишинев", "kishinev", "botanica", "ботаника", "centru", "центр", "stauceni", "ставчены"],
};

type Filters = { deal: Deal; region: string; maxPrice: number | null; minArea: number | null };

function matches(item: Listing, f: Filters): boolean {
  if (item.deal !== f.deal) return false;
  const q = norm(f.region);
  if (q && !(REGION_ALIASES[item.region] ?? [item.region]).some((alias) => alias.startsWith(q) || q.startsWith(alias))) {
    return false;
  }
  if (f.maxPrice != null && item.amount > f.maxPrice) return false;
  if (f.minArea != null && item.area < f.minArea) return false;
  return true;
}

/** Digits of a free-typed number ("75 000" → 75000); empty → no limit. */
function toNumber(raw: string): number | null {
  const digits = raw.replace(/[^\d]/g, "");
  return digits ? Number(digits) : null;
}

export default function ImobiliarLanding() {
  const l = useLoc();
  const path = useLocalePath();
  const { email } = useOfficeContacts();
  const publishHref = mailto(email, "Anunț Imobiliar");
  const ids = useId();

  const [deal, setDeal] = useState<Deal>("sale");
  const [region, setRegion] = useState<string | null>(null);
  const [maxPrice, setMaxPrice] = useState("");
  const [area, setArea] = useState("");
  /** null until the first search: the design shows all three sample listings. */
  const [applied, setApplied] = useState<Filters | null>(null);

  const regionValue = region ?? l(C.search.regionDefault);
  const shown = applied ? LISTINGS.filter((item) => matches(item, applied)) : LISTINGS;

  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setApplied({ deal, region: regionValue, maxPrice: toNumber(maxPrice), minArea: toNumber(area) });
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={`${styles.wrap} ${styles.headerRow}`}>
          <a href="#top" className={styles.brand}>
            <span className={styles.logo} aria-hidden="true">
              <House size={17} strokeWidth={2.2} />
            </span>
            Imobiliar
          </a>
          <nav className={styles.nav} aria-label={l(C.nav.label)}>
            <a href="#cauta">{l(C.nav.search)}</a>
            <a href="#de-ce-noi">{l(C.nav.why)}</a>
            <a href="#publica">{l(C.nav.publish)}</a>
            <Link href={path("/intern")} className={styles.back}>
              <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
              {l(C.nav.studio)}
            </Link>
          </nav>
          <div className={styles.headerEnd}>
            <InternLangSelect tone="light" />
            <a href={publishHref} className={`${styles.btn} ${styles.green} ${styles.headerCta}`}>
              {l(C.cta.publishFree)}
            </a>
          </div>
        </div>
      </header>

      <main>
        <section id="top" className={styles.hero} aria-labelledby="imo-hero-title">
          <div className={styles.wrap}>
            <h1 id="imo-hero-title" className={styles.h1}>
              {l(C.hero.title)}
            </h1>

            <form id="cauta" className={styles.search} role="search" aria-label={l(C.search.label)} onSubmit={onSearch}>
              <label className={`${styles.field} ${styles.fDeal}`}>
                <span className={styles.fieldLabel}>{l(C.search.transaction)}</span>
                <span className={styles.selectWrap}>
                  <select value={deal} onChange={(e) => setDeal(e.target.value as Deal)} className={styles.control}>
                    <option value="sale">{l(C.search.sale)}</option>
                    <option value="rent">{l(C.search.rent)}</option>
                  </select>
                  <ChevronDown size={16} strokeWidth={1.8} aria-hidden="true" />
                </span>
              </label>
              <label className={`${styles.field} ${styles.fRegion}`}>
                <span className={styles.fieldLabel}>{l(C.search.region)}</span>
                <input
                  className={styles.control}
                  value={regionValue}
                  onChange={(e) => setRegion(e.target.value)}
                  maxLength={60}
                  autoComplete="address-level2"
                />
              </label>
              <label className={`${styles.field} ${styles.fPrice}`}>
                <span className={styles.fieldLabel}>{l(C.search.maxPrice)}</span>
                <input
                  className={styles.control}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="€"
                  inputMode="numeric"
                  maxLength={12}
                />
              </label>
              <label className={`${styles.field} ${styles.fArea}`}>
                <span className={styles.fieldLabel}>{l(C.search.area)}</span>
                <input
                  className={styles.control}
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="m²"
                  inputMode="numeric"
                  maxLength={6}
                />
              </label>
              <button type="submit" className={`${styles.btn} ${styles.green} ${styles.searchBtn}`}>
                {l(C.search.submit)}
              </button>
            </form>

            <div className={styles.listingsViewport} aria-live="polite" aria-labelledby={`${ids}-results`}>
              <h2 id={`${ids}-results`} className={styles.srOnly}>
                {l(C.search.results)}
              </h2>
              {shown.length > 0 ? (
                <ul className={styles.listings}>
                  {shown.map((item) => (
                    <li key={item.id} className={styles.listing}>
                      <div className={`${styles.photo} ${styles[item.tone]}`}>
                        <span>{l(item.photo)}</span>
                        <span className={styles.badge}>{l(item.badge)}</span>
                      </div>
                      <div className={styles.listingBody}>
                        <p className={styles.price}>
                          {item.price}
                          {item.monthly ? ` ${l(C.listings.perMonth)}` : ""}
                        </p>
                        <p className={styles.desc}>{l(item.desc)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.empty}>{l(C.search.empty)}</p>
              )}
            </div>
          </div>
        </section>

        <section id="de-ce-noi" className={styles.why} aria-labelledby="imo-why-title">
          <div className={styles.wrap}>
            <h2 id="imo-why-title" className={styles.h2}>
              {l(C.why.title)}
            </h2>
            <div className={styles.compare}>
              <div className={`${styles.side} ${styles.groups}`}>
                <h3 className={styles.sideTitle}>{l(C.why.groupsTitle)}</h3>
                <ul>
                  {C.why.groups.map((item) => (
                    <li key={item.ro}>{l(item)}</li>
                  ))}
                </ul>
              </div>
              <div className={`${styles.side} ${styles.ours}`}>
                <h3 className={styles.sideTitle}>{l(C.why.oursTitle)}</h3>
                <ul>
                  {C.why.ours.map((item) => (
                    <li key={item.ro}>{l(item)}</li>
                  ))}
                </ul>
              </div>
            </div>

            <ul className={styles.figs}>
              {C.features.map((f, i) => (
                <li key={f.fig} className={`${styles.fig} ${i === 2 ? styles.figAccent : ""}`}>
                  <span className={styles.figLabel}>{f.fig}</span>
                  <h3 className={styles.figTitle}>{l(f.title)}</h3>
                  <p className={styles.figText}>{l(f.text)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="publica" className={styles.finalSection} aria-labelledby="imo-final-title">
          <div className={styles.wrap}>
            <div className={styles.final}>
              <h2 id="imo-final-title" className={`${styles.h2} ${styles.onGreen}`}>
                {l(C.final.title)}
              </h2>
              <a href={publishHref} className={`${styles.btn} ${styles.white}`}>
                {l(C.cta.publish)}
              </a>
            </div>
          </div>
        </section>
      </main>

      <ContactFooter tone="green" />
    </div>
  );
}
