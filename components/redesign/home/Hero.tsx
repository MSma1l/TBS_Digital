"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ArrowIcon } from "@/components/redesign/icons";
import { useLoc } from "@/lib/i18n/content";
import { useSiteContent } from "@/lib/siteContent";
import { HERO } from "@/lib/redesign/copy/home";
import { hasFinePointer, prefersReducedMotion, useOffscreenClass } from "./shared";

/**
 * Hero: title, CTAs, the isometric chip (server-rendered, passed in as `chipArt`) between the
 * two stats. Behaviour from the prototype: layered pointer parallax on the chip (fine pointers,
 * no reduced motion) and `.is-offscreen` on the section so the circuit pulses pause off-screen.
 * The stats are the admin's first two when set, the prototype's otherwise.
 */
export function Hero({ chipArt }: { chipArt: ReactNode }) {
  const l = useLoc();
  const { stats } = useSiteContent();
  const heroRef = useRef<HTMLElement>(null);
  useOffscreenClass(heroRef);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || prefersReducedMotion() || !hasFinePointer()) return;
    const layers = Array.from(hero.querySelectorAll<SVGGElement>(".chip-svg .layer"));
    if (!layers.length) return;
    const move = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      for (const layer of layers) {
        const d = parseFloat(layer.getAttribute("data-depth") ?? "") || 0;
        layer.style.transform = `translate(${(nx * d * 22).toFixed(1)}px,${(ny * d * 14).toFixed(1)}px)`;
      }
    };
    const leave = () => layers.forEach((layer) => (layer.style.transform = ""));
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
    };
  }, []);

  const stat = (i: 0 | 1) => {
    const s = stats[i];
    const fallback = i === 0 ? HERO.stat1 : HERO.stat2;
    return s && s.value.trim()
      ? { value: s.value, label: l(s.label) }
      : { value: l(fallback.value), label: l(fallback.label) };
  };
  const s1 = stat(0);
  const s2 = stat(1);

  return (
    <section className="hero" aria-labelledby="hero-title" ref={heroRef}>
      <div className="wrap">
        <h1 className="h-display hero__title reveal" id="hero-title">
          {l(HERO.title)}
          <span className="logo__dot">.</span>
        </h1>
        <p className="lede hero__lede reveal reveal-d1">{l(HERO.lede)}</p>
        <div className="hero__ctas reveal reveal-d2">
          <a className="btn btn--primary" href="#oferta">
            {l(HERO.ctaQuote)} <ArrowIcon />
          </a>
          <a className="btn btn--secondary" href="#servicii">
            {l(HERO.ctaServices)}
          </a>
        </div>
        <div className="hero__stage">
          <div className="stat reveal reveal-d2">
            <span className="stat__n">{s1.value}</span>
            <span className="stat__l">{s1.label}</span>
          </div>
          <div className="chip-stage reveal reveal-d1" role="img" aria-label={l(HERO.chipLabel)}>
            {chipArt}
          </div>
          <div className="stat stat--r reveal reveal-d3">
            <span className="stat__n">{s2.value}</span>
            <span className="stat__l">{s2.label}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
