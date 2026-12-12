"use client";

import { FEEDBACK } from "@/lib/connect/copy";
import { useLoc } from "@/lib/i18n/content";
import { FeedbackForm } from "./FeedbackForm";
import { Reviews } from "./Reviews";
import { useLiveFeedback } from "./useLiveFeedback";
import styles from "./Feedback.module.css";

/** /feedback: the mockup's two columns (title + steps, rating card), then the live reviews. */
export function FeedbackView() {
  const l = useLoc();
  const { feed, showMore, addOwn } = useLiveFeedback();
  return (
    <>
      <div className={styles.columns}>
        <div className={styles.intro}>
          <h1 className={styles.title}>
            {l(FEEDBACK.titleTop)} <br />
            {l(FEEDBACK.titleBottom)}
            <span className={styles.mark}>{l(FEEDBACK.titleMark)}</span>
          </h1>
          <ol className={styles.steps}>
            {FEEDBACK.steps.map((step, i) => (
              <li key={i}>
                <span className={styles.stepN} aria-hidden="true">
                  {i + 1}
                </span>
                {l(step)}
              </li>
            ))}
          </ol>
        </div>
        <FeedbackForm onSent={addOwn} />
      </div>
      <Reviews feed={feed} onMore={showMore} />
    </>
  );
}
