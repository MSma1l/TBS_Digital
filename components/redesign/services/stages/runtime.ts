"use client";

/**
 * The service stages' shared behaviour, ported from the prototype's assets/pages.js:
 *
 *   - `useStageFit`  scales the fixed scene canvas to its stage (600×520 desktop composition,
 *                    280×H compact composition under 640px of stage width);
 *   - `runLoop`      a timeline that replays forever while the scene is on screen and the tab
 *                    is visible, sleeps otherwise, and jumps to its final state under
 *                    prefers-reduced-motion;
 *   - `press`        the short "tap" a button gets before the timeline moves on.
 *
 * The scenes' markup is rendered by React once; the timelines only toggle classes and swap a
 * few words on that markup, exactly as the prototype did. That keeps the CSS transitions that
 * depend on a reflow between two class states (a message appearing, a pulse restarting).
 */
import { useLayoutEffect, useEffect, type RefObject } from "react";

/** useLayoutEffect on the client, nothing on the server (no SSR warning). */
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function reflow(el: Element): void {
  el.getBoundingClientRect();
}

/** Restart the `.is-press` tap on an element (button feedback in the scenes). */
export function press(el: Element | null, ms = 260): void {
  if (!el) return;
  el.classList.remove("is-press");
  reflow(el);
  el.classList.add("is-press");
  window.setTimeout(() => el.classList.remove("is-press"), ms);
}

export type Timeline = {
  reset: () => void;
  final: () => void;
  /** [delay since the previous step in ms, action] */
  steps: [number, () => void][];
  tail?: number;
};

/**
 * Play `api` in a loop while `el` is at least 20% on screen and the tab is visible.
 * Returns the cleanup. Under reduced motion it shows the final state once and never animates.
 */
export function runLoop(el: Element, api: Timeline, threshold = 0.2): () => void {
  if (prefersReducedMotion()) {
    api.final();
    return () => {};
  }
  let timers: number[] = [];
  let running = false;
  let visible = false;
  const clear = () => {
    timers.forEach((t) => window.clearTimeout(t));
    timers = [];
  };
  const play = () => {
    clear();
    api.reset();
    let t = 0;
    for (const [delay, action] of api.steps) {
      t += delay;
      timers.push(window.setTimeout(action, t));
    }
    timers.push(window.setTimeout(play, t + (api.tail ?? 0)));
  };
  const sync = () => {
    const should = visible && !document.hidden;
    if (should && !running) {
      running = true;
      play();
    } else if (!should && running) {
      running = false;
      clear();
    }
  };
  api.reset();
  let io: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== "undefined") {
    io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        sync();
      },
      { threshold },
    );
    io.observe(el);
  } else {
    visible = true;
    sync();
  }
  document.addEventListener("visibilitychange", sync);
  return () => {
    clear();
    running = false;
    io?.disconnect();
    document.removeEventListener("visibilitychange", sync);
  };
}

/**
 * Scale the scene canvas to the stage, as pages.js does:
 *   viewport >= 1024  k = width / 600, height from the stage's aspect-ratio;
 *   below 1024        k capped (1.3 compact / 1.15 desktop canvas), canvas centred, and the
 *                     stage height set to H·k so the text never shrinks below its design size.
 * The compact canvas is chosen by the stage's own width (< 640, the `@container stage` rule).
 */
export function useStageFit(
  stageRef: RefObject<HTMLElement | null>,
  sceneRef: RefObject<HTMLElement | null>,
): void {
  useIsoLayoutEffect(() => {
    const st = stageRef.current;
    const sc = sceneRef.current;
    if (!st || !sc) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    let lastW = -1;
    const fit = () => {
      const w = st.clientWidth;
      if (!w || w === lastW) return;
      lastW = w;
      if (wide.matches) {
        st.style.height = "";
        sc.style.setProperty("--ox", "0px");
        sc.style.setProperty("--k", (w / 600).toFixed(4));
        return;
      }
      const compact = w < 640;
      const W = compact ? 280 : 600;
      const H = sc.offsetHeight || 520;
      const k = Math.min(w / W, compact ? 1.3 : 1.15);
      sc.style.setProperty("--k", k.toFixed(4));
      sc.style.setProperty("--ox", ((w - W * k) / 2).toFixed(1) + "px");
      st.style.height = Math.round(H * k) + "px";
    };
    const refit = () => {
      lastW = -1;
      fit();
    };
    fit();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(fit);
      ro.observe(st);
    } else {
      window.addEventListener("resize", fit, { passive: true });
    }
    wide.addEventListener?.("change", refit);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", fit);
      wide.removeEventListener?.("change", refit);
    };
  }, [stageRef, sceneRef]);
}
