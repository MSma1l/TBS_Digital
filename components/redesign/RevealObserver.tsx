"use client";

import { useEffect } from "react";

/**
 * Site-wide behaviours of the prototype's assets/site.js that are not tied to one component.
 * Mounted ONCE by app/(site)/layout.tsx; renders nothing.
 *
 *  - Reveal on scroll: every `.reveal` element gets `.is-in` the first time it enters the
 *    viewport (`.reveal-d1/-d2/-d3` stagger it, see site.css). Elements mounted later — a client
 *    navigation, a filtered grid, a lazily rendered section — are picked up by a
 *    MutationObserver, so pages only add the classes. If React re-renders an element's
 *    `className` and drops `.is-in`, it is put back (a revealed element never hides again).
 *    Reduced motion or no IntersectionObserver: everything is shown at once. Without
 *    JavaScript the layout's <noscript> style shows them.
 *  - Root classes: `.lite` (weak touch device: cheaper effects <1024px) and `.tab-hidden`
 *    (pauses CSS loops while the tab is hidden).
 */
export function RevealObserver() {
  /* root classes */
  useEffect(() => {
    const root = document.documentElement;
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const weak =
      (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) ||
      (nav.deviceMemory && nav.deviceMemory <= 4) ||
      nav.connection?.saveData;
    if (weak && window.matchMedia("(pointer: coarse)").matches) root.classList.add("lite");
    const onVis = () => root.classList.toggle("tab-hidden", document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  /* reveal */
  useEffect(() => {
    const revealed = new WeakSet<Element>();
    const showAll =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window);

    const reveal = (el: Element) => {
      revealed.add(el);
      el.classList.add("is-in");
    };

    const io = showAll
      ? null
      : new IntersectionObserver(
          (entries) => {
            for (const en of entries) {
              if (!en.isIntersecting) continue;
              reveal(en.target);
              io?.unobserve(en.target);
            }
          },
          { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
        );

    const scan = () => {
      document.querySelectorAll(".reveal").forEach((el) => {
        // already shown — by the boot script (lib/redesign/revealBoot.ts) before hydration, or an earlier pass
        if (!revealed.has(el) && el.classList.contains("is-in")) revealed.add(el);
        if (revealed.has(el)) {
          if (!el.classList.contains("is-in")) el.classList.add("is-in");
          return;
        }
        if (io) io.observe(el);
        else reveal(el);
      });
    };

    let raf = 0;
    const schedule = () => {
      if (!raf) {
        raf = window.requestAnimationFrame(() => {
          raf = 0;
          scan();
        });
      }
    };

    const mo = new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === "childList" && r.addedNodes.length) {
          schedule();
          return;
        }
        if (r.type === "attributes" && revealed.has(r.target as Element)) {
          const el = r.target as Element;
          if (!el.classList.contains("is-in")) el.classList.add("is-in");
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    scan();

    return () => {
      mo.disconnect();
      io?.disconnect();
      window.cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
