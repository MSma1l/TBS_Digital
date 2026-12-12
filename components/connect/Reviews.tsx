"use client";

import { REVIEWS } from "@/lib/connect/copy";
import { formatAverage, pluralForm, relativeTime } from "@/lib/connect/format";
import type { LiveFeedback } from "@/lib/connect/liveFeedback";
import { useLoc } from "@/lib/i18n/content";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { fill } from "@/components/redesign/home/shared";
import { Stars } from "./Stars";
import styles from "./Reviews.module.css";

/**
 * Everyone's reviews, live (useLiveFeedback). Nothing is rendered on the server but the heading:
 * the cards and their relative times exist only after the first answer, so there is no clock to
 * disagree about during hydration. Comments are plain text; React escapes them.
 */
export function Reviews({ feed, onMore }: { feed: LiveFeedback; onMore: () => void }) {
  const l = useLoc();
  const { locale } = useLanguage();
  const { status, items, average, count, fresh, loadingMore, now } = feed;
  const left = count - items.length;

  return (
    <section className={styles.section} aria-labelledby="reviews-title">
      <div className={styles.head}>
        <h2 className={styles.title} id="reviews-title">
          {l(REVIEWS.title)}
        </h2>
        <span className={styles.live}>
          <span className={styles.dot} aria-hidden="true" />
          {l(REVIEWS.live)}
        </span>
        {status === "ready" && average !== null && count > 0 && (
          <div className={styles.summary}>
            <strong>{formatAverage(average, locale)}</strong>
            <Stars value={average} />
            <span>{fill(pluralForm(REVIEWS.count, count, locale), { n: String(count) })}</span>
          </div>
        )}
      </div>

      {items.length > 0 ? (
        <ul className={styles.grid}>
          {items.map((item) => {
            const comment = item.comment.trim().replace(/(\r?\n){3,}/g, "\n\n");
            return (
              <li key={item.id} className={`${styles.card}${fresh.has(item.id) ? ` ${styles.fresh}` : ""}`}>
                <Stars value={item.rating} />
                {comment && (
                  <p className={styles.comment} dir="auto">
                    {comment}
                  </p>
                )}
                <p className={styles.by}>
                  <bdi className={styles.name}>{item.name.trim() || l(REVIEWS.anonymous)}</bdi>
                  <time dateTime={item.created_at}>
                    {relativeTime(item.created_at, now, locale, l(REVIEWS.justNow))}
                  </time>
                </p>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={styles.line}>
          {l(status === "loading" ? REVIEWS.loading : status === "error" ? REVIEWS.unavailable : REVIEWS.empty)}
        </p>
      )}

      {status === "ready" && left > 0 && items.length > 0 && (
        <button className={styles.more} type="button" onClick={onMore} aria-busy={loadingMore || undefined}>
          {l(REVIEWS.more)}
        </button>
      )}
    </section>
  );
}
