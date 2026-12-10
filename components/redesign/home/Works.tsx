"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowIcon } from "@/components/redesign/icons";
import { mediaUrl } from "@/lib/api";
import { useLoc } from "@/lib/i18n/content";
import { useSiteContent, type ProjectItem } from "@/lib/siteContent";
import { WORKS, WORK_CAPTIONS } from "@/lib/redesign/copy/home";
import { LocaleLink, SnapDots, fill, prefersReducedMotion, useCarousel } from "./shared";

/** The prototype's frame per project: card colours and the cropped screenshot it was drawn with. */
const WORK_THEME: Record<
  string,
  { bg: string; fg: string; accent: string; dark: boolean; img: string; w: number; h: number }
> = {
  bizcheck: { bg: "#eef1ff", fg: "#111318", accent: "#3b5bdb", dark: false, img: "bizcheck.jpg", w: 1098, h: 685 },
  "itara-global": { bg: "#0b3d2c", fg: "#eef5f1", accent: "#4fd69c", dark: true, img: "itara.jpg", w: 1098, h: 685 },
  docusafe: { bg: "#fbf6ee", fg: "#1a1409", accent: "#e8730c", dark: false, img: "docusafe.jpg", w: 1098, h: 567 },
  "crowe-portal": { bg: "#14223d", fg: "#f2f4f8", accent: "#f0b429", dark: true, img: "crowe-portal.jpg", w: 1098, h: 603 },
  cgam: { bg: "#0c0d14", fg: "#f3f1ea", accent: "#f5a524", dark: true, img: "cgam.jpg", w: 1098, h: 685 },
  "iq-arena": { bg: "#101014", fg: "#f5f1e6", accent: "#fbbf24", dark: true, img: "iq-arena.jpg", w: 1098, h: 685 },
  "balloons-breeze": { bg: "#2a0d16", fg: "#f7ece4", accent: "#d9a441", dark: true, img: "balloons-breeze.jpg", w: 1098, h: 457 },
  statistic: { bg: "#ffffff", fg: "#111318", accent: "#2f6bef", dark: false, img: "statistic.jpg", w: 1098, h: 489 },
  flirt: { bg: "#0b0b0e", fg: "#f6eef2", accent: "#ff2d78", dark: true, img: "flirt.jpg", w: 1034, h: 423 },
};
const DEFAULT_THEME = { bg: "#eef1ff", fg: "#111318", accent: "#3b5bdb", dark: false };

type Work = {
  id: string;
  name: string;
  type: string;
  status: string;
  desc: string;
  href: string;
  host: string;
  urlLabel: string;
  img: string;
  w: number;
  h: number;
  bg: string;
  fg: string;
  accent: string;
  dark: boolean;
};

const STEP = 38;
const R = 240;
const DY = 100;
const HEADER_H = 64;
const MOBILE_MQ = "(max-width: 900px), (max-height: 640px)";

function useWorks(projects: ProjectItem[]): Work[] {
  const l = useLoc();
  return useMemo(
    () =>
      projects.map((p) => {
        const theme = WORK_THEME[p.id];
        const cap = WORK_CAPTIONS[p.id];
        const href = /^https?:\/\//i.test(p.url) ? p.url : "";
        const host = href.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
        return {
          id: p.id,
          name: p.name,
          type: cap ? l(cap.type) : l(p.tag),
          status: cap ? l(cap.status) : l(href ? WORKS.statusPublic : WORKS.statusPrivate),
          desc: cap ? l(cap.desc) : l(p.desc),
          href,
          host,
          urlLabel: host || l(cap?.soon ? WORKS.urlSoon : WORKS.urlPrivate),
          img: theme ? `/redesign/works/${theme.img}` : mediaUrl(p.images[0] ?? ""),
          w: theme?.w ?? 1098,
          h: theme?.h ?? 685,
          bg: theme?.bg ?? DEFAULT_THEME.bg,
          fg: theme?.fg ?? DEFAULT_THEME.fg,
          accent: theme?.accent ?? DEFAULT_THEME.accent,
          dark: theme?.dark ?? DEFAULT_THEME.dark,
        };
      }),
    [projects, l],
  );
}

const pad = (n: number) => (n < 10 ? `0${n}` : String(n));
const vars = (w: Work) => ({ "--p-bg": w.bg, "--p-fg": w.fg, "--p-accent": w.accent }) as CSSProperties;

function Browser({ work, alt, lazy }: { work: Work; alt: string; lazy?: boolean }) {
  return (
    <div className={`browser${work.dark ? " browser--dark" : ""}`}>
      <div className="browser__bar">
        <span className="browser__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="browser__url">{work.urlLabel}</span>
      </div>
      <div className="browser__view">
        {work.img && (
          // eslint-disable-next-line @next/next/no-img-element -- the prototype's fixed frame; same-origin static asset
          <img src={work.img} width={work.w} height={work.h} alt={alt} loading={lazy ? "lazy" : undefined} decoding="async" />
        )}
      </div>
    </div>
  );
}

function NavBtn({ dir, label, onClick, disabled }: { dir: "prev" | "next"; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button className="btn btn--secondary btn--icon" type="button" aria-label={label} onClick={onClick} disabled={disabled}>
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path
          d={dir === "prev" ? "M10 3.5 5.5 8l4.5 4.5" : "M6 3.5 10.5 8 6 12.5"}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

function ExtLink({ work }: { work: Work }) {
  if (!work.href) return null;
  return (
    <a className="preview__link" href={work.href} target="_blank" rel="noopener noreferrer">
      {work.host} ↗
    </a>
  );
}

/**
 * #lucrari — desktop: a sticky section whose scroll turns a 3D helix of the projects and swaps
 * the large preview; phones/short screens: a snap carousel of cards. Both read the admin's
 * projects; colours and screenshot crops are the prototype's per project.
 */
export function Works() {
  const l = useLoc();
  const { projects } = useSiteContent();
  const works = useWorks(projects);
  const N = works.length;

  const secRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const goRef = useRef<(i: number) => void>(() => {});
  const listRef = useRef<HTMLDivElement>(null);
  const carousel = useCarousel(listRef);

  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0);
  const [swapping, setSwapping] = useState(false);
  const activeRef = useRef(0);

  /* The scroll-driven helix. */
  useEffect(() => {
    const sec = secRef.current;
    if (!sec || N === 0) return;
    const reduce = prefersReducedMotion();
    const mq = window.matchMedia(MOBILE_MQ);
    let cur = 0;
    let target = 0;
    let raf = 0;
    let inView = false;
    let settle = 0;
    let current = -1;
    let swapT = 0;
    let swapRaf = 0;

    /* Swap the preview: fade out, change the content, fade back in (prototype setActive). */
    const swapTo = (idx: number) => {
      setSwapping(true);
      clearTimeout(swapT);
      cancelAnimationFrame(swapRaf);
      swapT = window.setTimeout(
        () => {
          setShown(idx);
          swapRaf = requestAnimationFrame(() => setSwapping(false));
        },
        reduce ? 0 : 170,
      );
    };

    const geom = () => {
      const r = sec.getBoundingClientRect();
      const hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || HEADER_H;
      return { top: r.top + window.scrollY, span: Math.max(1, sec.offsetHeight - (window.innerHeight - hh)) };
    };
    const readTarget = () => {
      const g = geom();
      const prog = (window.scrollY + HEADER_H - g.top) / g.span;
      target = Math.max(0, Math.min(1, prog)) * (N - 1);
    };
    const render = () => {
      for (let i = 0; i < N; i++) {
        const card = cardRefs.current[i];
        if (!card) continue;
        const rel = i - cur;
        const a = Math.abs(rel);
        const s = 1 + Math.max(0, 1 - a) * 0.04;
        const pop = Math.max(0, 1 - a) * 90;
        card.style.transform = `translateY(${(rel * DY).toFixed(1)}px) rotateY(${(rel * STEP).toFixed(2)}deg) translateZ(${(R + pop).toFixed(1)}px) scale(${s.toFixed(3)})`;
        card.style.opacity = a > 2.6 ? "0" : Math.max(0, 1 - a * 0.3).toFixed(3);
        card.style.zIndex = String(100 - Math.round(a * 10));
      }
      const idx = Math.max(0, Math.min(N - 1, Math.round(cur)));
      if (idx !== current) {
        const first = current === -1;
        current = idx;
        activeRef.current = idx;
        setActive(idx);
        if (first) {
          // (Re)start: show the project directly — also clears a swap a re-run interrupted.
          setShown(idx);
          setSwapping(false);
        } else swapTo(idx);
      }
    };
    const frame = () => {
      const d = target - cur;
      cur = reduce || Math.abs(d) < 0.002 ? target : cur + d * 0.14;
      render();
      raf = inView && cur !== target ? requestAnimationFrame(frame) : 0;
    };
    // Follow the scroll, then settle on the nearest project once the reader stops, so the ring
    // never rests between two cards (half-turned cards intersect in 3D).
    const kick = () => {
      if (mq.matches) return;
      readTarget();
      if (!raf) raf = requestAnimationFrame(frame);
      clearTimeout(settle);
      settle = window.setTimeout(() => {
        target = Math.round(target);
        if (!raf) raf = requestAnimationFrame(frame);
      }, 160);
    };
    goRef.current = (i: number) => {
      if (mq.matches) return;
      const g = geom();
      window.scrollTo({ top: g.top - HEADER_H + (i / Math.max(1, N - 1)) * g.span + 2, behavior: reduce ? "auto" : "smooth" });
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0].isIntersecting;
        if (inView) kick();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(sec);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    readTarget();
    cur = target;
    render();

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(swapRaf);
      clearTimeout(settle);
      clearTimeout(swapT);
    };
  }, [N]);

  if (N === 0) return null;
  const pv = works[Math.min(shown, N - 1)];
  const alt = (w: Work) => fill(l(WORKS.shotAlt), { name: w.name });

  return (
    <section className="works band" id="lucrari" aria-labelledby="wk-title" ref={secRef}>
      <div className="works__sticky wrap">
        <div className="works__head reveal">
          <h2 className="h2" id="wk-title">
            {l(WORKS.title)}
          </h2>
          <div className="works__nav">
            <span className="works__count" aria-live="polite">
              <b>{pad(active + 1)}</b> / {pad(N)}
            </span>
            <div className="carousel__btns">
              <NavBtn dir="prev" label={l(WORKS.prev)} onClick={() => goRef.current(Math.max(0, activeRef.current - 1))} />
              <NavBtn dir="next" label={l(WORKS.next)} onClick={() => goRef.current(Math.min(N - 1, activeRef.current + 1))} />
            </div>
          </div>
        </div>
        <div className="works__body">
          <div className="helix" aria-hidden="true">
            <div className="helix__ring">
              {works.map((w, i) => (
                <button
                  key={w.id}
                  type="button"
                  className={`helix__card${i === active ? " is-active" : ""}`}
                  tabIndex={-1}
                  style={{ "--p-bg": w.bg, "--p-fg": w.fg } as CSSProperties}
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  onClick={() => goRef.current(i)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- decorative thumbnail, same-origin */}
                  {w.img && <img src={w.img} width={w.w} height={w.h} alt="" loading="lazy" decoding="async" />}
                  <span>
                    {w.name}
                    <em>{w.type.split(" · ")[0]}</em>
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <article className={`preview${swapping ? " is-swapping" : ""}`} style={vars(pv)}>
              <div className="preview__text">
                <div className="preview__meta">
                  <span className="tag">
                    <span className="dot" />
                    <span>{pv.type}</span>
                  </span>
                  <span>{pv.status}</span>
                </div>
                <h3 className="preview__name">{pv.name}</h3>
                <p className="preview__desc">{pv.desc}</p>
                <div>
                  <ExtLink work={pv} />
                </div>
              </div>
              <div className="preview__shot">
                <Browser work={pv} alt={alt(pv)} />
              </div>
            </article>
          </div>
        </div>
        <div className="works-list carousel">
          <div className="carousel__track" aria-label={l(WORKS.list)} ref={listRef}>
            {works.map((w) => (
              <article className="work-card" style={vars(w)} key={w.id}>
                <div className="work-card__text">
                  <div className="preview__meta">
                    <span className="tag">
                      <span className="dot" style={{ color: w.accent }} />
                      {w.type}
                    </span>
                    <span>{w.status}</span>
                  </div>
                  <h3 className="work-card__name">{w.name}</h3>
                  <p className="work-card__desc">{w.desc}</p>
                  <ExtLink work={w} />
                </div>
                <div className="work-card__shot">
                  <Browser work={w} alt={alt(w)} lazy />
                </div>
              </article>
            ))}
          </div>
          <div className="row" style={{ justifyContent: "space-between", marginTop: 4 }}>
            <SnapDots trackRef={listRef} count={N} withCount />
            <div className="carousel__btns">
              <NavBtn dir="prev" label={l(WORKS.prev)} onClick={carousel.prev} disabled={carousel.atStart} />
              <NavBtn dir="next" label={l(WORKS.next)} onClick={carousel.next} disabled={carousel.atEnd} />
            </div>
          </div>
        </div>
        <div className="works__ctas">
          <a className="btn btn--primary" href="#oferta">
            {l(WORKS.ctaSimilar)} <ArrowIcon />
          </a>
          <LocaleLink className="btn btn--secondary" href="/portofoliu">
            {l(WORKS.ctaAll)}
          </LocaleLink>
        </div>
      </div>
    </section>
  );
}
