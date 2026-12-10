import type { CSSProperties } from "react";
import styles from "./Winter.module.css";

/** Decorative winter pieces of the IQ-Arena hero: string lights, snowfall, snowy hills. */

const BULB_COLORS = ["red", "green", "gold", "blue"] as const;
const BULBS = 14;

/** The garland across the top of the page — 14 bulbs at every width, as in all three designs. */
export function StringLights() {
  return (
    <div className={styles.lights} aria-hidden="true">
      {Array.from({ length: BULBS }, (_, i) => (
        <span
          key={i}
          className={`${styles.bulb} ${styles[BULB_COLORS[i % BULB_COLORS.length]]}`}
          style={{ "--x": `${((i + 0.5) / BULBS) * 100}%`, "--d": `${(i * 0.37) % 2.4}s` } as CSSProperties}
        />
      ))}
    </div>
  );
}

/* A fixed pseudo-random scatter (same on server and client — no hydration mismatch). */
function scatter(count: number, seed: number) {
  let s = seed;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  return Array.from({ length: count }, () => ({
    x: rnd() * 100,
    y: rnd() * 100,
    size: 2 + Math.round(rnd() * 2),
    dur: 14 + rnd() * 12,
    drift: (rnd() - 0.5) * 60,
    alpha: 0.35 + rnd() * 0.4,
  }));
}

const FLAKES = scatter(28, 7);

/**
 * Slow snowfall over the hero. Each flake is a full-height column that slides down by its own
 * height, so the dot at its foot crosses the whole hero; with reduced motion the flakes stay
 * where the design draws them (scattered static dots).
 */
export function Snowfall() {
  return (
    <div className={styles.snow} aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className={styles.flake}
          style={
            {
              left: `${f.x.toFixed(2)}%`,
              "--y": `${f.y.toFixed(2)}%`,
              "--s": `${f.size}px`,
              "--a": f.alpha.toFixed(2),
              "--dur": `${f.dur.toFixed(1)}s`,
              "--delay": `${(-f.dur * (f.y / 100)).toFixed(1)}s`,
              "--drift": `${f.drift.toFixed(0)}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

const TREES = [
  { x: 9.6, y: 74, h: 1 },
  { x: 21.8, y: 60, h: 0.78 },
  { x: 60.5, y: 56, h: 0.72 },
  { x: 83, y: 66, h: 1.1 },
  { x: 92.6, y: 68, h: 0.86 },
];

/** The snowy hills that close the hero (full-bleed, drawn in SVG). */
export function SnowHills() {
  return (
    <svg className={styles.hills} viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path
        fill="#404879"
        d="M0 46 C 160 28 300 8 470 16 C 640 24 760 44 940 30 C 1110 16 1260 10 1440 24 L1440 140 L0 140 Z"
      />
      {TREES.map((t, i) => {
        const w = 32 * t.h;
        const h = 48 * t.h;
        const x = (t.x / 100) * 1440;
        const y = (t.y / 140) * 140 + 12;
        return <path key={i} fill="#2f5a46" d={`M${x} ${y - h} L${x + w / 2} ${y} L${x - w / 2} ${y} Z`} />;
      })}
      <path
        fill="#bbc6e6"
        d="M0 92 C 200 72 420 64 640 70 C 860 76 1020 60 1220 56 C 1330 54 1400 58 1440 62 L1440 140 L0 140 Z"
      />
      <path
        fill="#eef3f9"
        d="M0 118 C 240 110 480 104 760 108 C 1000 112 1220 106 1440 112 L1440 140 L0 140 Z"
      />
    </svg>
  );
}
