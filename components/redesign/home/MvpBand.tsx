"use client";

import { useEffect, useRef, type RefObject } from "react";
import { ArrowIcon } from "@/components/redesign/icons";
import { useLoc } from "@/lib/i18n/content";
import { CALC, MVP } from "@/lib/redesign/copy/home";
import { useServicePrice } from "./prices";
import { LocaleLink, hasFinePointer, prefersReducedMotion } from "./shared";

/** The prototype's device budget: a weak touch device gets the cheaper effects. */
function isLite(): boolean {
  const root = document.documentElement;
  if (root.classList.contains("lite")) return true;
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const weak =
    (n.hardwareConcurrency && n.hardwareConcurrency <= 4) ||
    (n.deviceMemory && n.deviceMemory <= 4) ||
    n.connection?.saveData;
  return !!weak && !!window.matchMedia?.("(pointer: coarse)").matches;
}

type Pt = { x: number; y: number; vx: number; vy: number; r: number; a: number; red: boolean };

/**
 * The MVP particle cloud (prototype `[data-particles]`). Density follows the device budget,
 * the loop runs only while the band is on screen and the tab is visible, and with reduced
 * motion it draws one still frame.
 */
function useParticles(canvasRef: RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext?.("2d");
    if (!cv || !ctx) return;
    const host = cv.parentElement;
    if (!host) return;
    const reduce = prefersReducedMotion();
    const fine = hasFinePointer();
    let W = 0;
    let H = 0;
    let pts: Pt[] = [];
    let running = false;
    let raf = 0;
    let mx = -999;
    let my = -999;
    let inView = false;
    let lastW = 0;

    const size = () => {
      const r = cv.getBoundingClientRect();
      const small = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
      W = r.width;
      H = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(isLite() ? 40 : small ? 60 : 150, Math.round((W * H) / (small ? 14000 : 9000)));
      pts = [];
      for (let i = 0; i < n; i++) {
        pts.push({
          x: Math.pow(Math.random(), 0.7) * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.14,
          vy: (Math.random() - 0.5) * 0.14,
          r: 0.6 + Math.random() * 1.1,
          a: 0.18 + Math.random() * 0.4,
          red: Math.random() < 0.06,
        });
      }
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (!reduce) {
          const dx = p.x - mx;
          const dy = p.y - my;
          const d2 = dx * dx + dy * dy;
          if (d2 < 14400) {
            const f = (1 - d2 / 14400) * 0.6;
            p.x += (dx / Math.sqrt(d2 + 1)) * f;
            p.y += (dy / Math.sqrt(d2 + 1)) * f;
          }
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -10) p.x = W + 10;
          if (p.x > W + 10) p.x = -10;
          if (p.y < -10) p.y = H + 10;
          if (p.y > H + 10) p.y = -10;
        }
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const ex = p.x - q.x;
          const ey = p.y - q.y;
          const e2 = ex * ex + ey * ey;
          if (e2 < 7200) {
            ctx.strokeStyle = `rgba(255,255,255,${((1 - e2 / 7200) * 0.07).toFixed(3)})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
        ctx.fillStyle = p.red ? `rgba(229,38,59,${p.a + 0.2})` : `rgba(255,255,255,${p.a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.red ? p.r + 0.6 : p.r, 0, 6.2832);
        ctx.fill();
      }
    };
    const loop = () => {
      draw();
      if (running) raf = requestAnimationFrame(loop);
    };
    const sync = () => {
      const go = inView && !document.hidden;
      if (go && !running) {
        running = true;
        loop();
      } else if (!go && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    size();
    draw();

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    };
    const onLeave = () => {
      mx = my = -999;
    };
    if (fine) {
      host.addEventListener("pointermove", onMove, { passive: true });
      host.addEventListener("pointerleave", onLeave, { passive: true });
    }
    // Re-seed only when the width really changes (the mobile URL bar changes the height constantly).
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            const w = host.clientWidth;
            if (Math.abs(w - lastW) < 2 && pts.length) return;
            lastW = w;
            size();
            draw();
          })
        : null;
    ro?.observe(host);

    let io: IntersectionObserver | null = null;
    if (!reduce && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
        sync();
      });
      io.observe(host);
      document.addEventListener("visibilitychange", sync);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [canvasRef]);
}

/** The ink band: "test the idea first", the MVP starting price and its three steps. */
export function MvpBand() {
  const l = useLoc();
  const price = useServicePrice();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useParticles(canvasRef);
  const from = price("site") || `${l(CALC.from)} 150€`;

  return (
    <section className="section band band--ink mvp" aria-labelledby="mvp-title">
      <canvas className="particles" aria-hidden="true" ref={canvasRef} />
      <div className="wrap mvp__grid">
        <div className="reveal">
          <h2 className="h2 mvp__title" id="mvp-title">
            {l(MVP.title)}
          </h2>
          <div className="mvp__price">
            <b>{from}</b>
            <span>{l(MVP.priceNote)}</span>
          </div>
          <div className="mvp__ctas">
            <a className="btn btn--light" href="#oferta">
              {l(MVP.ctaQuote)} <ArrowIcon />
            </a>
            <LocaleLink className="btn btn--ghost" href="/servicii/produs-digital">
              {l(MVP.ctaDetails)}
            </LocaleLink>
          </div>
        </div>
        <div className="mvp__steps reveal reveal-d1">
          <ol>
            {MVP.steps.map((s, i) => (
              <li className="mvp__step" key={i}>
                <span className="mvp__n">{i + 1}</span>
                <span className="mvp__t">{l(s.t)}</span>
                <span className="mvp__d">{l(s.d)}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
