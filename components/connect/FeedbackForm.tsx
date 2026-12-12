"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ApiError, submitFeedback, type FeedbackItem } from "@/lib/api";
import { FEEDBACK } from "@/lib/connect/copy";
import { useLoc } from "@/lib/i18n/content";
import { useT } from "@/lib/i18n/LanguageProvider";
import { validateText } from "@/lib/validation";
import { fill } from "@/components/redesign/home/shared";
import { ArrowRight, CheckIcon } from "./icons";
import { StarInput } from "./StarInput";
import { Stars } from "./Stars";
import styles from "./Feedback.module.css";

/** The API's limits (backend FeedbackIn). */
const COMMENT_MAX = 500;
const NAME_MAX = 80;

type Errors = { rating?: string; comment?: string; name?: string };

/**
 * The rating card. Only the stars are required. Whatever was typed stays in the fields when
 * sending fails, and a failure is always said in our own words, never in the server's.
 */
export function FeedbackForm({ onSent }: { onSent: (item: FeedbackItem) => void }) {
  const l = useLoc();
  const t = useT();
  const tr = (key: string) => t(key as Parameters<typeof t>[0]);
  const uid = useId();
  const id = (name: string) => `fb${uid}-${name}`;

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [name, setName] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<FeedbackItem | null>(null);

  const starsRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const refocusStars = useRef(false);

  const focusStars = () => {
    const radios = starsRef.current?.querySelectorAll<HTMLInputElement>("input");
    radios?.[Math.max(0, rating - 1)]?.focus();
  };

  useEffect(() => {
    if (sent) {
      successRef.current?.focus({ preventScroll: true });
      successRef.current?.scrollIntoView?.({ block: "nearest" });
    } else if (refocusStars.current) {
      refocusStars.current = false;
      starsRef.current?.querySelector<HTMLInputElement>("input")?.focus();
    }
  }, [sent]);

  const validate = (): Errors => {
    const next: Errors = {};
    if (!rating) next.rating = l(FEEDBACK.errRating);
    const commentErr = validateText(comment, { label: l(FEEDBACK.commentField), max: COMMENT_MAX }, tr);
    if (commentErr) next.comment = commentErr;
    const nameErr = validateText(name, { label: l(FEEDBACK.nameField), max: NAME_MAX }, tr);
    if (nameErr) next.name = nameErr;
    return next;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return; // double-submit guard
    setFormError("");
    const next = validate();
    setErrors(next);
    if (next.rating) return focusStars();
    if (next.comment || next.name) {
      document.getElementById(id(next.comment ? "comment" : "name"))?.focus();
      return;
    }
    setSending(true);
    try {
      const item = await submitFeedback({ rating, comment: comment.trim(), name: name.trim() });
      setSent(item);
      onSent(item);
    } catch (err) {
      const tooMany = err instanceof ApiError && err.status === 429;
      setFormError(l(tooMany ? FEEDBACK.errRate : FEEDBACK.errGeneric));
    } finally {
      setSending(false);
    }
  };

  const again = () => {
    setRating(0);
    setComment("");
    setName("");
    setErrors({});
    refocusStars.current = true;
    setSent(null);
  };

  if (sent) {
    return (
      <div className={`${styles.card} ${styles.success}`} ref={successRef} tabIndex={-1} role="status">
        <span className={styles.successIcon}>
          <CheckIcon />
        </span>
        <h2 className={styles.cardTitle}>{l(FEEDBACK.successTitle)}</h2>
        <Stars value={sent.rating} size={26} gap={5} />
        <p className={styles.cardText}>{l(FEEDBACK.successText)}</p>
        <button className={styles.secondary} type="button" onClick={again}>
          {l(FEEDBACK.again)}
        </button>
      </div>
    );
  }

  return (
    <form className={styles.card} noValidate onSubmit={onSubmit} aria-labelledby={id("title")}>
      <h2 className={styles.cardTitle} id={id("title")}>
        {l(FEEDBACK.rateTitle)}
      </h2>
      <p className={styles.cardText} id={id("text")}>
        {l(FEEDBACK.rateText)}
      </p>
      <StarInput
        ref={starsRef}
        value={rating}
        onChange={(value) => {
          setRating(value);
          setErrors((cur) => ({ ...cur, rating: undefined }));
        }}
        error={errors.rating}
        labelledBy={id("title")}
        describedBy={id("text")}
      />

      <div className={styles.labelRow}>
        <label className={styles.label} htmlFor={id("comment")}>
          {l(FEEDBACK.comment)}
        </label>
        <span className={styles.counter} aria-hidden="true">
          {comment.length}/{COMMENT_MAX}
        </span>
      </div>
      <textarea
        className={styles.textarea}
        id={id("comment")}
        name="comment"
        maxLength={COMMENT_MAX}
        placeholder={l(FEEDBACK.commentPlaceholder)}
        value={comment}
        onChange={(e) => {
          setComment(e.target.value);
          setErrors((cur) => ({ ...cur, comment: undefined }));
        }}
        aria-invalid={errors.comment ? true : undefined}
        aria-describedby={`${id("comment-count")}${errors.comment ? ` ${id("comment-err")}` : ""}`}
      />
      <span className="sr-only" id={id("comment-count")}>
        {fill(l(FEEDBACK.commentCount), { n: String(comment.length), max: String(COMMENT_MAX) })}
      </span>
      {errors.comment && (
        <p className={styles.error} id={id("comment-err")}>
          {errors.comment}
        </p>
      )}

      <div className={`${styles.labelRow} ${styles.nameRow}`}>
        <label className={styles.label} htmlFor={id("name")}>
          {l(FEEDBACK.name)} <span className={styles.optional}>{l(FEEDBACK.optional)}</span>
        </label>
      </div>
      <input
        className={styles.input}
        id={id("name")}
        name="name"
        autoComplete="given-name"
        maxLength={NAME_MAX}
        placeholder={l(FEEDBACK.namePlaceholder)}
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          setErrors((cur) => ({ ...cur, name: undefined }));
        }}
        aria-invalid={errors.name ? true : undefined}
        aria-describedby={errors.name ? id("name-err") : undefined}
      />
      {errors.name && (
        <p className={styles.error} id={id("name-err")}>
          {errors.name}
        </p>
      )}

      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}
      <button className={styles.submit} type="submit" aria-disabled={sending || undefined} aria-busy={sending || undefined}>
        {l(sending ? FEEDBACK.sending : FEEDBACK.submit)}
        {!sending && <ArrowRight />}
      </button>
      <p className={styles.note}>{l(FEEDBACK.publicNote)}</p>
    </form>
  );
}
