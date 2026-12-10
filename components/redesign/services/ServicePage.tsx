"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import { SiteLink } from "@/components/layout/SiteLink";
import { ArrowIcon, ServiceIcon } from "@/components/redesign/icons";
import { useLoc } from "@/lib/i18n/content";
import { directionHref } from "@/lib/directions";
import { useSiteContent, type ProjectItem, type ServiceItem } from "@/lib/siteContent";
import {
  PROJECT_META,
  SERVICE_ORDER,
  SERVICE_PAGES,
  SERVICE_UI,
  TBS_BOT_CASE,
  type ProjectStatus,
  type ServicePageSlug,
} from "@/lib/redesign/copy/services";
import { BackArrowIcon, OfferGlyphIcon } from "./glyphs";
import { ServiceStage } from "./stages";

/**
 * A service page of the redesign (/servicii/<slug>), the prototype's servicii/*.html:
 * hero with the animated stage, the offer, the relevant projects, how we work, the CTA band
 * and the other directions. One template for the five pages; the words are in
 * lib/redesign/copy/services.ts, the prices and projects in the admin-editable site content.
 */

type Loc = ReturnType<typeof useLoc>;

/** "de la 150€" → { prefix: "de la", amount: "150€" }; null when there is no figure. */
export function splitPrice(text: string): { prefix: string; amount: string } | null {
  const m = text.match(/^(.*?)(\d[\d\s.,]*\s?€|€\s?\d[\d\s.,]*)(.*)$/);
  if (!m) return null;
  return { prefix: `${m[1]} ${m[3]}`.trim(), amount: m[2].trim() };
}

function priceOf(services: ServiceItem[], id: string | null, l: Loc): string {
  if (!id) return "";
  const text = l(services.find((s) => s.id === id)?.price);
  return splitPrice(text) ? text : "";
}

/** "Creare {site-uri}, aplicații" → the braced part kept on one line. */
function withNobr(text: string): ReactNode[] {
  return text.split(/(\{[^}]*\})/).map((part, k) =>
    part.startsWith("{") && part.endsWith("}") ? (
      <span key={k} className="nobr">
        {part.slice(1, -1)}
      </span>
    ) : (
      part
    ),
  );
}

type ProjectCard = {
  kind: "project";
  key: string;
  span: number;
  name: string;
  type: string;
  status: ProjectStatus;
  desc: string;
  href: string | null;
  urlLabel: string;
  img: string;
  w?: number;
  h?: number;
  alt: string;
  bg: string;
  fg: string;
  accent: string;
  dark: boolean;
  phone: boolean;
};
type Card = ProjectCard | { kind: "tbs-bot"; key: string; span: number };

/** Spans for a selection the admin data shortened (a project removed): rows that still close. */
const FALLBACK_SPANS: Record<number, number[]> = {
  1: [12],
  2: [6, 6],
  3: [4, 4, 4],
  4: [6, 6, 6, 6],
  5: [7, 5, 4, 4, 4],
};

const hostOf = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/+$/, "");

function buildCards(slug: ServicePageSlug, projects: ProjectItem[], l: Loc): Card[] {
  const refs = SERVICE_PAGES[slug].projects;
  const make = (useAdmin: boolean): Card[] =>
    refs.flatMap((ref): Card[] => {
      if (ref.kind === "tbs-bot") return [{ kind: "tbs-bot", key: "tbs-bot", span: ref.span }];
      const meta = PROJECT_META[ref.id];
      const p = projects.find((x) => x.id === ref.id);
      if (useAdmin && !p) return [];
      if (!useAdmin && !meta) return [];
      const href = p ? p.url || null : (meta?.href ?? null);
      const status: ProjectStatus = meta?.status ?? (href ? "public" : "private");
      const urlLabel = href
        ? hostOf(href)
        : l(status === "soon" ? SERVICE_UI.comingSoon : SERVICE_UI.privateAccess);
      return [
        {
          kind: "project",
          key: ref.id,
          span: ref.span,
          name: p?.name || meta?.name || ref.id,
          type: meta ? l(meta.type) : l(p?.tag),
          status,
          desc: l(ref.desc ?? meta?.desc ?? p?.desc),
          href,
          urlLabel,
          img: meta?.img ?? p?.images[0] ?? "",
          w: meta?.w,
          h: meta?.h,
          alt: meta ? l(meta.alt) : p?.name || "",
          bg: meta?.bg ?? "#eef1ff",
          fg: meta?.fg ?? "#111318",
          accent: meta?.accent ?? "#3b5bdb",
          dark: meta?.dark ?? false,
          phone: meta?.phone ?? false,
        },
      ];
    });
  let cards = make(true);
  // The admin removed every project of this page: show the prototype's selection instead.
  if (!cards.some((c) => c.kind === "project")) cards = make(false);
  if (cards.length !== refs.length) {
    const spans = FALLBACK_SPANS[cards.length] ?? cards.map(() => 4);
    cards = cards.map((c, k) => ({ ...c, span: spans[k] ?? 4 }));
  }
  return cards;
}

/** The prototype's pointer tilt on project cards (fine pointers, no reduced motion). */
function useTilt(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || typeof window.matchMedia !== "function") return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    const offs: (() => void)[] = [];
    el.querySelectorAll<HTMLElement>("[data-tilt]").forEach((card) => {
      let raf = 0;
      const move = (e: PointerEvent) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          card.style.transform = `perspective(1200px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 3.5).toFixed(2)}deg) translateY(-2px)`;
        });
      };
      const leave = () => {
        cancelAnimationFrame(raf);
        card.style.transform = "";
      };
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", leave);
      offs.push(() => {
        cancelAnimationFrame(raf);
        card.removeEventListener("pointermove", move);
        card.removeEventListener("pointerleave", leave);
      });
    });
    return () => offs.forEach((off) => off());
  });
}

const delay = (k: number) => (k === 1 ? " reveal-d1" : k === 2 ? " reveal-d2" : "");

function ProjectCardView({ card, k, evenRow, l }: { card: Card; k: number; evenRow: boolean; l: Loc }) {
  const d = evenRow ? delay(k) : "";
  if (card.kind === "tbs-bot") {
    return (
      <article
        className={`card card--project pcard span-${card.span} reveal${d}`}
        data-tilt
        style={{ "--p-bg": "#111318", "--p-fg": "#f4f3ef", "--p-accent": "#6f9bff" } as CSSProperties}
      >
        <div className="pcard__text">
          <div className="pcard__meta">
            <span className="tag">
              <span className="dot" />
              {l(TBS_BOT_CASE.type)}
            </span>
            <span className="pstatus">{l(SERVICE_UI.status.internal)}</span>
          </div>
          <h3 className="pcard__name">{TBS_BOT_CASE.name}</h3>
          <p className="pcard__desc">{l(TBS_BOT_CASE.desc)}</p>
        </div>
        <div className="pcard__shot" aria-hidden="true">
          <div className="case-bot">
            {TBS_BOT_CASE.rows.map((row, i) => (
              <div key={i}>
                <i style={{ "--c1": row.c1, "--c2": row.c2 } as CSSProperties} />
                <span>
                  <b>{l(row.title)}</b>
                  <span>{l(row.text)}</span>
                </span>
                <em>{l(row.tag)}</em>
              </div>
            ))}
          </div>
        </div>
      </article>
    );
  }
  const wide = card.span === 12;
  const img = card.img ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={card.phone ? "crop-iq" : undefined}
      src={card.img}
      width={card.w}
      height={card.h}
      alt={card.alt}
      loading="lazy"
      decoding="async"
    />
  ) : null;
  return (
    <article
      className={`card card--project pcard${wide ? " pcard--wide" : ""} span-${card.span} reveal${d}`}
      data-tilt
      data-project={card.key}
      style={{ "--p-bg": card.bg, "--p-fg": card.fg, "--p-accent": card.accent } as CSSProperties}
    >
      <div className="pcard__text">
        <div className="pcard__meta">
          <span className="tag">
            <span className="dot" />
            {card.type}
          </span>
          <span className={`pstatus pstatus--${card.status}`}>{l(SERVICE_UI.status[card.status])}</span>
        </div>
        <h3 className="pcard__name">{card.name}</h3>
        <p className="pcard__desc">{card.desc}</p>
        {card.href ? (
          <a className="pcard__link" href={card.href} target="_blank" rel="noopener">
            {card.urlLabel} <span aria-hidden="true">↗</span>
            <span className="sr-only"> {l(SERVICE_UI.newTab)}</span>
          </a>
        ) : null}
      </div>
      <div className="pcard__shot">
        {card.phone ? (
          <div className="phone">
            <span className="phone__island" />
            <div className="phone__screen">{img}</div>
          </div>
        ) : (
          <div className={card.dark ? "browser browser--dark" : "browser"}>
            <div className="browser__bar">
              <span className="browser__dots">
                <i />
                <i />
                <i />
              </span>
              <span className="browser__url">{card.urlLabel}</span>
            </div>
            <div className="browser__view">{img}</div>
          </div>
        )}
      </div>
    </article>
  );
}

export function ServicePage({ slug }: { slug: ServicePageSlug }) {
  const copy = SERVICE_PAGES[slug];
  const l = useLoc();
  const { services, projects } = useSiteContent();
  const rootRef = useRef<HTMLDivElement>(null);
  useTilt(rootRef);

  const price = splitPrice(priceOf(services, copy.priceServiceId, l));
  const cards = buildCards(slug, projects, l);
  const evenRow = cards.length === 3 && cards.every((c) => c.span === 4);
  const others = SERVICE_ORDER.filter((s) => s !== slug).map((s) => SERVICE_PAGES[s]);

  return (
    <div ref={rootRef} className={`svc svc--${copy.tone}`} data-service={slug}>
      <section className="svc-hero" aria-labelledby="hero-title">
        <div className="wrap">
          <SiteLink className="svc-back" href="/#servicii">
            <BackArrowIcon />
            {l(SERVICE_UI.back)}
          </SiteLink>
          <div className="svc-hero__grid">
            <div className="svc-hero__text">
              <span className="reveal">
                <ServiceIcon slug={slug} />
              </span>
              <h1 className="svc-hero__title reveal" id="hero-title">
                {withNobr(l(copy.title))}
                <span className="logo__dot">.</span>
              </h1>
              <p className="lede svc-hero__lede reveal reveal-d1">{l(copy.lede)}</p>
              {price ? (
                <p className="svc-price reveal reveal-d2" data-testid="service-price">
                  {price.prefix ? <span>{price.prefix}</span> : null}
                  <b>{price.amount}</b>
                </p>
              ) : null}
              <div className="svc-hero__ctas reveal reveal-d3">
                <SiteLink className="btn btn--primary" href="/#oferta">
                  {l(SERVICE_UI.requestQuote)} <ArrowIcon />
                </SiteLink>
                <a className="btn btn--secondary" href="#proiecte">
                  {l(SERVICE_UI.seeProjects)}
                </a>
              </div>
            </div>
            <ServiceStage kind={copy.stage} label={l(copy.stageLabel)} />
          </div>
        </div>
      </section>

      <section className="section band band--paper2" aria-labelledby="of-title">
        <div className="wrap">
          <div className="section-head section-head--left reveal">
            <h2 className="h2" id="of-title">
              {l(copy.offersTitle)}
            </h2>
          </div>
          <div className="offers">
            {copy.offers.map((o, k) => (
              <article key={k} className={`card offer reveal${delay(k)}`}>
                <OfferGlyphIcon glyph={o.glyph} />
                <h3 className="h3">{l(o.title)}</h3>
                <p>{l(o.text)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="proiecte" aria-labelledby="pr-title">
        <div className="wrap">
          <div className="section-head section-head--left reveal">
            <h2 className="h2" id="pr-title">
              {l(copy.projectsTitle)}
            </h2>
            {copy.projectsLede ? <p className="lede">{l(copy.projectsLede)}</p> : null}
          </div>
          <div className="pcards">
            {cards.map((card, k) => (
              <ProjectCardView key={card.key} card={card} k={k} evenRow={evenRow} l={l} />
            ))}
          </div>
          <div className="cluster reveal" style={{ marginTop: 28 }}>
            <SiteLink className="link-arrow" href="/portofoliu">
              {l(SERVICE_UI.allProjects).replace("{n}", String(projects.length))}{" "}
              <span aria-hidden="true">→</span>
            </SiteLink>
          </div>
        </div>
      </section>

      <section className="section section--flush-top" aria-labelledby="st-title">
        <div className="wrap">
          <div className="section-head section-head--left reveal">
            <h2 className="h2" id="st-title">
              {l(SERVICE_UI.stepsTitle)}
            </h2>
          </div>
          <ol className="steps">
            {copy.steps.map((s, k) => (
              <li key={k} className={`step reveal${delay(k)}`}>
                <span className="step__n">{k + 1}</span>
                <span className="step__title">{l(s.title)}</span>
                <span className="step__text">{l(s.text)}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section band band--ink cta-band" aria-labelledby="cta-title">
        <span className="cta-band__glow" aria-hidden="true" />
        <div className="wrap cta-band__inner reveal">
          <ServiceIcon slug={slug} />
          <h2 className="h2" id="cta-title">
            {l(copy.ctaTitle)}
          </h2>
          <p className="lede">{l(copy.ctaLede)}</p>
          <SiteLink className="btn btn--light" href="/#oferta">
            {l(SERVICE_UI.requestQuote)} <ArrowIcon />
          </SiteLink>
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="ot-title">
        <div className="wrap">
          <h2 className="h3 reveal" id="ot-title" style={{ marginBottom: 20 }}>
            {l(SERVICE_UI.othersTitle)}
          </h2>
          <nav className="others reveal reveal-d1" aria-labelledby="ot-title">
            {others.map((o) => {
              const otherPrice = priceOf(services, o.priceServiceId, l);
              return (
                <Link key={o.slug} className="others__item" href={directionHref(o.slug)}>
                  <ServiceIcon slug={o.slug} />
                  <span className="others__name">{l(o.name)}</span>
                  {otherPrice ? (
                    <span className="price">{otherPrice}</span>
                  ) : o.othersMeta ? (
                    <span className="others__meta">{l(o.othersMeta)}</span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>
      </section>
    </div>
  );
}
