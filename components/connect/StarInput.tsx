"use client";

import { useId, useState, type Ref } from "react";
import { FEEDBACK } from "@/lib/connect/copy";
import { pluralForm } from "@/lib/connect/format";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { fill } from "@/components/redesign/home/shared";
import { StarShape } from "./icons";
import styles from "./Feedback.module.css";

const SCORES = [1, 2, 3, 4, 5];

/**
 * The five stars: native radios (arrow keys, one tab stop, form semantics for free) under drawn
 * stars, plus the line below them — a prompt, then one word for the chosen or hovered score.
 */
export function StarInput({
  ref,
  value,
  onChange,
  error,
  labelledBy,
  describedBy,
}: {
  ref?: Ref<HTMLDivElement>;
  value: number;
  onChange: (value: number) => void;
  error?: string;
  labelledBy: string;
  describedBy: string;
}) {
  const { locale } = useLanguage();
  const uid = useId();
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  const errorId = `${uid}-err`;

  return (
    <>
      <div
        ref={ref}
        className={styles.stars}
        role="radiogroup"
        aria-labelledby={labelledBy}
        aria-describedby={error ? `${describedBy} ${errorId}` : describedBy}
        aria-required="true"
        aria-invalid={error ? true : undefined}
        onMouseLeave={() => setHover(0)}
      >
        {SCORES.map((score) => (
          <label
            key={score}
            className={styles.star}
            data-on={score <= shown || undefined}
            onMouseEnter={() => setHover(score)}
          >
            <input
              className="sr-only"
              type="radio"
              name={`rating${uid}`}
              value={score}
              checked={value === score}
              onChange={() => {
                // The preview ends with a choice: it would hide an arrow-key change made while
                // the mouse still rests on a star, and stay stuck after a tap.
                setHover(0);
                onChange(score);
              }}
              aria-label={`${fill(pluralForm(FEEDBACK.stars, score, locale), { n: String(score) })}, ${FEEDBACK.scores[score - 1][locale]}`}
            />
            <StarShape size={39} strokeWidth={1.35} />
          </label>
        ))}
      </div>
      {error ? (
        <p className={`${styles.hint} ${styles.hintError}`} id={errorId}>
          {error}
        </p>
      ) : (
        <p className={styles.hint} data-chosen={shown > 0 || undefined} aria-hidden={shown > 0 || undefined}>
          {(shown ? FEEDBACK.scores[shown - 1] : FEEDBACK.rateHint)[locale]}
        </p>
      )}
    </>
  );
}
