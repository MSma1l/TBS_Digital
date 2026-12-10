import { DM_Serif_Display, Playfair_Display } from "next/font/google";

/**
 * IQ-Arena's display face: the design sets its headlines in a heavy high-contrast serif
 * (DM Serif Display). It has no Cyrillic, so /ru falls back per glyph to Playfair Display
 * (bold, full Cyrillic) — the stack in IqArenaLanding.module.css lists DM Serif first.
 * Self-hosted by next/font (CSP: font-src 'self').
 */
export const iqSerif = DM_Serif_Display({
  variable: "--font-iq-serif",
  subsets: ["latin", "latin-ext"],
  weight: "400",
  display: "swap",
  // No generated "DM Serif Display Fallback" face: it covers every code point (local Times),
  // so Cyrillic would stop there and never reach Playfair below.
  adjustFontFallback: false,
  preload: false,
});

export const iqSerifCyr = Playfair_Display({
  variable: "--font-iq-serif-cyr",
  subsets: ["cyrillic"],
  weight: ["700"],
  display: "swap",
  preload: false,
});
