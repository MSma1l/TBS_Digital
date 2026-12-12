"use client";

import type { CSSProperties } from "react";
import { FEEDBACK } from "@/lib/connect/copy";
import { formatAverage } from "@/lib/connect/format";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { fill } from "@/components/redesign/home/shared";
import { StarShape } from "./icons";
import styles from "./Stars.module.css";

const FIVE = [1, 2, 3, 4, 5];

/** Five gold stars. Purely visual without `value`; with it, filled up to the score and labelled. */
export function Stars({ value, size = 19, gap = 4 }: { value?: number; size?: number; gap?: number }) {
  const { locale } = useLanguage();
  const score = value ?? 5;
  const n = Number.isInteger(score) ? String(score) : formatAverage(score, locale);
  const row = FIVE.map((i) => <StarShape key={i} size={size} strokeWidth={1.3} />);
  return (
    <span
      className={styles.stars}
      style={{ "--star-gap": `${gap}px` } as CSSProperties}
      {...(value === undefined
        ? { "aria-hidden": true }
        : { role: "img", "aria-label": fill(FEEDBACK.ratedOf[locale], { n }) })}
    >
      {score < 5 && <span className={styles.empty}>{row}</span>}
      {/* The gold row is cut at the score, so an average of 4.6 shows a partly filled star. */}
      <span
        className={styles.gold}
        style={score < 5 ? { width: `calc(${score} * ${size}px + ${Math.ceil(score) - 1} * ${gap}px)` } : undefined}
      >
        {row}
      </span>
    </span>
  );
}
