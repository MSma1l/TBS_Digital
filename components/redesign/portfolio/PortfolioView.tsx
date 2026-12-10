"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { usePathname } from "next/navigation";
import { useSiteContent } from "@/lib/siteContent";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { loc, type LocalizedText } from "@/lib/i18n/content";
import { LOCALE_PREFIX, splitLocalePath } from "@/lib/i18n/locales";
import { SiteLink } from "@/components/layout/SiteLink";
import { ArrowIcon } from "@/components/redesign/icons";
import {
  PF_COPY,
  pfChipCount,
  pfLede,
  pfStatusText,
  type PfFilter,
} from "@/lib/redesign/copy/portfolio";
import { FeaturedViewer } from "./FeaturedViewer";
import { ProjectCard } from "./ProjectCard";
import { filterChips, gridLayout, inFilter, toPfProject, type PfProject } from "./model";
import { NARROW_QUERY, REDUCE_QUERY, matches } from "./useMedia";

// Layout effects only run in the browser; this keeps the server render quiet.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function reflow(el: Element | null) {
  return el?.getBoundingClientRect();
}

/**
 * /portofoliu in the redesign (prototype portofoliu.html + pages.js "portfolio"): hero with the
 * category chips, the featured viewer, the grid of every project and the closing CTA band.
 * Projects come from the live content store, so the admin's list is what renders.
 */
export function PortfolioView() {
  const { locale } = useLanguage();
  const { projects: items } = useSiteContent();
  const t = (v: LocalizedText) => loc(v, locale);

  const projects = useMemo<PfProject[]>(() => items.map((p) => toPfProject(p, locale)), [items, locale]);
  const chips = useMemo(() => filterChips(projects), [projects]);

  /* Chips, thumbs and the viewer follow `filter` at once; the grid follows `gridFilter`, which
     trails it by the leaving cards' fade so the FLIP can measure before and after. */
  const [filter, setFilter] = useState<PfFilter>("toate");
  const [gridFilter, setGridFilter] = useState<PfFilter>("toate");
  const [current, setCurrent] = useState(0);
  const [status, setStatus] = useState("");

  const list = useMemo(
    () => projects.map((_, i) => i).filter((i) => inFilter(projects[i], filter)),
    [projects, filter],
  );
  const cur = projects[current] ? current : 0;

  const gridRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const cards = useRef(new Map<string, HTMLElement>());
  const gridFilterRef = useRef<PfFilter>("toate");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const visible = useMemo(
    () => projects.filter((p) => inFilter(p, gridFilter)),
    [projects, gridFilter],
  );
  const layout = useMemo(() => gridLayout(visible.length), [visible.length]);
  const spanOf = useMemo(() => {
    const m = new Map<string, { span: number; wide: boolean; solo: boolean }>();
    visible.forEach((p, k) => m.set(p.id, layout[k]));
    return m;
  }, [visible, layout]);

  /* pages.js layout(): wide / solo classes, applied to the DOM so React never rewrites the
     cards' className (the reveal observer's `is-in` lives there). */
  useIsoLayoutEffect(() => {
    cards.current.forEach((el, id) => {
      const l = spanOf.get(id);
      el.classList.toggle("pcard--wide", !!l?.wide);
      el.classList.toggle("pcard--solo", !!l?.solo);
    });
  }, [spanOf]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const animateGrid = useCallback(
    (next: PfFilter) => {
      const prev = gridFilterRef.current;
      gridFilterRef.current = next;
      const el = (p: PfProject) => cards.current.get(p.id);
      const leaving = projects.filter((p) => inFilter(p, prev) && !inFilter(p, next)).map(el);
      const staying = projects.filter((p) => inFilter(p, prev) && inFilter(p, next)).map(el);
      const entering = projects.filter((p) => !inFilter(p, prev) && inFilter(p, next)).map(el);
      const live = (xs: (HTMLElement | undefined)[]) => xs.filter((x): x is HTMLElement => !!x);

      if (matches(REDUCE_QUERY)) {
        setGridFilter(next);
        return;
      }
      if (matches(NARROW_QUERY)) {
        /* Phones: one column, so FLIP would only slide cards down a long list. Swap at once
           and fade the newcomers in. */
        flushSync(() => setGridFilter(next));
        live(entering).forEach((c) => c.classList.add("is-enter"));
        reflow(gridRef.current);
        requestAnimationFrame(() => {
          live(entering).forEach((c) => {
            c.classList.add("is-entering");
            c.classList.remove("is-enter");
          });
          later(() => live(entering).forEach((c) => c.classList.remove("is-entering")), 260);
        });
        return;
      }
      live(leaving).forEach((c) => {
        c.style.transition = "opacity 150ms ease, transform 150ms ease";
        c.style.opacity = "0";
        c.style.transform = "scale(.97)";
      });
      later(
        () => {
          const first = new Map<HTMLElement, DOMRect>();
          live(staying).forEach((c) => first.set(c, c.getBoundingClientRect()));
          live(leaving).forEach((c) => {
            c.style.transition = c.style.opacity = c.style.transform = "";
          });
          flushSync(() => setGridFilter(next));
          live(entering).forEach((c) => c.classList.add("is-enter"));
          live(staying).forEach((c) => {
            const a = first.get(c);
            const b = c.getBoundingClientRect();
            if (!a) return;
            c.style.transition = "none";
            c.style.transform = `translate(${a.left - b.left}px,${a.top - b.top}px)`;
          });
          reflow(gridRef.current);
          requestAnimationFrame(() => {
            live(staying).forEach((c) => {
              c.style.transition = "transform 480ms cubic-bezier(.2,.8,.2,1)";
              c.style.transform = "";
            });
            live(entering).forEach((c) => {
              c.classList.add("is-entering");
              c.classList.remove("is-enter");
            });
            later(() => {
              live(staying).forEach((c) => {
                c.style.transition = "";
              });
              live(entering).forEach((c) => c.classList.remove("is-entering"));
            }, 520);
          });
        },
        leaving.length ? 150 : 0,
      );
    },
    [projects],
  );

  function applyFilter(f: PfFilter, chip: HTMLElement) {
    /* Centre the chip in the scrolling row (phones). */
    const row = rowRef.current;
    if (row && row.scrollWidth > row.clientWidth) {
      row.scrollTo?.({
        left: Math.max(0, chip.offsetLeft - row.clientWidth / 2 + chip.offsetWidth / 2),
        behavior: matches(REDUCE_QUERY) ? "auto" : "smooth",
      });
    }
    if (f === filter) return;
    setFilter(f);
    const nextList = projects.map((_, i) => i).filter((i) => inFilter(projects[i], f));
    if (!nextList.includes(cur) && nextList.length) setCurrent(nextList[0]);
    setStatus(pfStatusText(locale, nextList.length, f === "toate" ? "" : t(PF_COPY.filters[f])));
    animateGrid(f);
  }

  /* Chip-row edge fades on phones: which ends still hide chips (`data-at`, pages.css). */
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const at = () => {
      const max = row.scrollWidth - row.clientWidth;
      row.setAttribute(
        "data-at",
        max <= 2 ? "none" : row.scrollLeft <= 2 ? "start" : row.scrollLeft >= max - 2 ? "end" : "mid",
      );
    };
    at();
    row.addEventListener("scroll", at, { passive: true });
    window.addEventListener("resize", at, { passive: true });
    return () => {
      row.removeEventListener("scroll", at);
      window.removeEventListener("resize", at);
    };
  }, [chips, locale]);

  const prefix = LOCALE_PREFIX[splitLocalePath(usePathname() ?? "/").locale];
  const offerHref = prefix ? `${prefix}#oferta` : "/#oferta";
  const newTab = t(PF_COPY.newTab);

  return (
    <div className="pf">
      <div data-portfolio>
        <section className="pf-hero" aria-labelledby="hero-title">
          <div className="wrap">
            <h1 className="h-display reveal" id="hero-title">
              {t(PF_COPY.title)}
              <span className="logo__dot">.</span>
            </h1>
            <p className="lede reveal reveal-d1">{pfLede(locale, projects.length)}</p>
            <div
              className="pf-filters reveal reveal-d2"
              role="group"
              aria-label={t(PF_COPY.filtersLabel)}
              ref={rowRef}
            >
              {chips.map(({ key, count }) => (
                <button
                  key={key}
                  className="pf-chip"
                  type="button"
                  data-filter={key}
                  aria-pressed={filter === key}
                  onClick={(e) => applyFilter(key, e.currentTarget)}
                >
                  {t(PF_COPY.filters[key])}
                  <b aria-hidden="true">{count}</b>
                  <span className="sr-only">{pfChipCount(locale, count)}</span>
                </button>
              ))}
            </div>
            <p className="pf-note reveal reveal-d2">
              {t(PF_COPY.note)}{" "}
              <span className="sr-only" aria-live="polite" data-pf-status>
                {status}
              </span>
            </p>
          </div>
        </section>

        {projects.length ? (
          <section className="section section--flush-top" aria-labelledby="ft-title">
            <FeaturedViewer
              locale={locale}
              projects={projects}
              list={list}
              current={cur}
              onSelect={setCurrent}
            />
          </section>
        ) : null}

        <section className="section section--flush-top" aria-labelledby="all-title">
          <div className="wrap">
            <div className="section-head section-head--left reveal">
              <h2 className="h2" id="all-title">
                {t(PF_COPY.allTitle)}.
              </h2>
            </div>
            <div className="pf-grid" ref={gridRef}>
              {projects.map((p) => (
                <ProjectCard
                  key={p.id}
                  ref={(node) => {
                    if (node) cards.current.set(p.id, node);
                    else cards.current.delete(p.id);
                  }}
                  p={p}
                  newTab={newTab}
                  hidden={!inFilter(p, gridFilter)}
                  span={spanOf.get(p.id)?.span ?? 2}
                />
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="section band band--ink cta-band" aria-labelledby="cta-title">
        <span className="cta-band__glow" aria-hidden="true" />
        <div className="wrap cta-band__inner reveal">
          <h2 className="h2" id="cta-title">
            {t(PF_COPY.ctaTitle)}
          </h2>
          <p className="lede">{t(PF_COPY.ctaLede)}</p>
          <SiteLink className="btn btn--light" href={offerHref}>
            {t(PF_COPY.ctaButton)} <ArrowIcon />
          </SiteLink>
        </div>
      </section>
    </div>
  );
}
