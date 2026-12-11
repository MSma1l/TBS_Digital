"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type RefObject } from "react";
import { createPortal } from "react-dom";
import { ApiError, isNetworkError, submitContact } from "@/lib/api";
import { useLoc } from "@/lib/i18n/content";
import { useT } from "@/lib/i18n/LanguageProvider";
import { useSiteContent } from "@/lib/siteContent";
import { LIMITS, isEmail, validateText } from "@/lib/validation";
import { lockScroll, unlockScroll } from "@/lib/redesign/scrollLock";
import { CALC } from "@/lib/redesign/copy/home";
import { QUOTE } from "@/lib/redesign/copy/quote";
import { ArrowIcon, CloseIcon } from "@/components/redesign/icons";
import { fill, useLocalePath } from "@/components/redesign/home/shared";
import styles from "./QuoteModal.module.css";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
/** Last-resort address when the admin has no e-mail contact set. */
const FALLBACK_EMAIL = "office@tbs.md";

type Field = "name" | "email" | "phone" | "project" | "message" | "consent";
type Status = "idle" | "sending" | "sent" | "error";

/**
 * The header's "Cere ofertă" dialog: a short contact form posted to the same real endpoint as the
 * home calculator (`submitContact()`, POST /api/contact, with the consent flag), validated with the
 * same shared rules (lib/validation — the ones the API re-checks).
 *
 * Mounted by SiteHeader only while open (so every opening starts with a clean form). Accessible
 * modal: role="dialog" + aria-modal, labelled by its title, focus moved in on open and trapped,
 * Escape / backdrop / × close it, focus goes back to `returnFocusTo` (or whatever had it before),
 * and the page scroll is locked with the shared reference-counted lock.
 */
export function QuoteModal({
  onClose,
  returnFocusTo,
}: {
  onClose: () => void;
  returnFocusTo?: RefObject<HTMLElement | null>;
}) {
  const l = useLoc();
  const t = useT();
  const tr = (key: string) => t(key as Parameters<typeof t>[0]);
  const to = useLocalePath();
  const { services, contacts } = useSiteContent();
  const uid = useId();
  const id = (f: string) => `q${uid}-${f}`;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [project, setProject] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState("");
  const [showFallback, setShowFallback] = useState(false);
  const [sentName, setSentName] = useState("");

  const panelRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const contactEmail = contacts.find((c) => c.type === "email")?.value.trim() || FALLBACK_EMAIL;

  /* scroll lock + initial focus; on close hand focus back to the trigger */
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    lockScroll();
    // A fine pointer gets the first field; on touch, focusing an input would pop the keyboard
    // over the sheet before it is even read, so the dialog itself takes focus there.
    const fine = window.matchMedia?.("(pointer: fine)")?.matches ?? true;
    const first = fine ? formRef.current?.querySelector<HTMLElement>("input") : null;
    (first ?? panelRef.current)?.focus({ preventScroll: true });
    const back = returnFocusTo;
    return () => {
      unlockScroll();
      const target = back?.current ?? previous;
      // sticky header: a plain focus() would scroll the page back to the top
      target?.focus?.({ preventScroll: true });
    };
  }, [returnFocusTo]);

  useEffect(() => {
    if (status === "sent") successRef.current?.focus({ preventScroll: true });
  }, [status]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      // the menu / assistant listen on document: this Escape belongs to the dialog only
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab" || !panelRef.current) return;
    const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => !el.closest("[hidden]"),
    );
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement as HTMLElement | null;
    const inside = !!active && items.includes(active);
    if (e.shiftKey && (active === first || !inside)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !inside)) {
      e.preventDefault();
      first.focus();
    }
  };

  const clearError = (f: Field) =>
    setErrors((cur) => {
      if (!cur[f]) return cur;
      const next = { ...cur };
      delete next[f];
      return next;
    });

  /** Client half of the defence-in-depth pair; the API re-validates everything. */
  const validate = (): Partial<Record<Field, string>> => {
    const next: Partial<Record<Field, string>> = {};
    const nameErr = name.trim()
      ? validateText(name, { label: l(QUOTE.fieldName), max: LIMITS.name, required: true }, tr)
      : l(QUOTE.errName);
    if (nameErr) next.name = nameErr;
    const emailErr =
      !email.trim() || !isEmail(email.trim())
        ? l(CALC.errEmail)
        : validateText(email, { label: l(CALC.fieldEmail), max: LIMITS.email, required: true, email: true }, tr);
    if (emailErr) next.email = emailErr;
    const phoneErr = validateText(phone, { label: l(CALC.fieldPhone), max: LIMITS.phone, phone: true }, tr);
    if (phoneErr) next.phone = phoneErr;
    const msgErr = message.trim()
      ? validateText(message, { label: l(QUOTE.fieldMessage), max: LIMITS.message, required: true }, tr)
      : l(QUOTE.errMessage);
    if (msgErr) next.message = msgErr;
    if (!consent) next.consent = l(CALC.errConsent);
    return next;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending") return; // double-submit guard
    setFormError("");
    setShowFallback(false);
    const next = validate();
    setErrors(next);
    const order: Field[] = ["name", "email", "phone", "message", "consent"];
    const bad = order.find((f) => next[f]);
    if (bad) {
      document.getElementById(id(bad))?.focus();
      return;
    }
    const service = services.find((s) => s.id === project);
    setStatus("sending");
    try {
      await submitContact({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        message: message.trim(),
        ...(service ? { project: l(service.name) } : {}),
        consent: true,
      });
      setSentName(name.trim().split(/[ ,]/)[0] ?? "");
      setStatus("sent");
    } catch (err) {
      // 429 is the public endpoint's rate limit — worth its own wording.
      const network = isNetworkError(err);
      const rate = err instanceof ApiError && err.status === 429;
      setFormError(l(network ? CALC.errNetwork : rate ? CALC.errRate : CALC.errGeneric));
      setShowFallback(!network); // the network message already names the address
      setStatus("error");
    }
  };

  const errProps = (f: Field) => ({
    "aria-invalid": errors[f] ? (true as const) : undefined,
    "aria-describedby": errors[f] ? id(`${f}-err`) : undefined,
  });
  const errorText = (f: Field) =>
    errors[f] ? (
      <span className="field__error" id={id(`${f}-err`)}>
        {errors[f]}
      </span>
    ) : null;

  const sent = status === "sent";
  const sending = status === "sending";
  const titleId = id("title");

  return createPortal(
    <div
      className={styles.overlay}
      onKeyDown={onKeyDown}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className={styles.head}>
          <h2 className={`h3 ${styles.title}`} id={titleId}>
            {l(QUOTE.title)}
          </h2>
          <button className={styles.close} type="button" aria-label={l(QUOTE.close)} onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        {!sent && (
          <form className={`form ${styles.form}`} noValidate onSubmit={onSubmit} ref={formRef}>
            <p className={`muted ${styles.intro}`}>{l(QUOTE.intro)}</p>
            <div className={styles.grid}>
              <div className={`field ${styles.full}`}>
                <label className="field__label" htmlFor={id("name")}>
                  {l(QUOTE.name)}
                </label>
                <input
                  className="input"
                  id={id("name")}
                  name="nume"
                  autoComplete="name"
                  autoCapitalize="words"
                  enterKeyHint="next"
                  required
                  maxLength={LIMITS.name}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearError("name");
                  }}
                  {...errProps("name")}
                />
                {errorText("name")}
              </div>
              <div className="field">
                <label className="field__label" htmlFor={id("email")}>
                  {l(QUOTE.email)}
                </label>
                <input
                  className="input"
                  id={id("email")}
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  autoCapitalize="off"
                  spellCheck={false}
                  enterKeyHint="next"
                  required
                  maxLength={LIMITS.email}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearError("email");
                  }}
                  {...errProps("email")}
                />
                {errorText("email")}
              </div>
              <div className="field">
                <label className="field__label" htmlFor={id("phone")}>
                  {l(QUOTE.phone)}{" "}
                  <span className="muted" style={{ fontWeight: 400 }}>
                    {l(CALC.optional)}
                  </span>
                </label>
                <input
                  className="input"
                  id={id("phone")}
                  name="telefon"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  enterKeyHint="next"
                  maxLength={LIMITS.phone}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    clearError("phone");
                  }}
                  {...errProps("phone")}
                />
                {errorText("phone")}
              </div>
              {services.length > 0 && (
                <div className={`field ${styles.full}`}>
                  <label className="field__label" htmlFor={id("project")}>
                    {l(QUOTE.project)}{" "}
                    <span className="muted" style={{ fontWeight: 400 }}>
                      {l(CALC.optional)}
                    </span>
                  </label>
                  <select
                    className={`input ${styles.select}`}
                    id={id("project")}
                    name="proiect"
                    value={project}
                    onChange={(e) => setProject(e.target.value)}
                  >
                    <option value="">{l(QUOTE.projectNone)}</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {l(s.name)}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className={`field ${styles.full}`}>
                <label className="field__label" htmlFor={id("message")}>
                  {l(QUOTE.message)}
                </label>
                <textarea
                  className="textarea"
                  id={id("message")}
                  name="mesaj"
                  rows={4}
                  required
                  maxLength={LIMITS.message}
                  placeholder={l(QUOTE.messagePlaceholder)}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    clearError("message");
                  }}
                  {...errProps("message")}
                />
                {errorText("message")}
              </div>
            </div>
            <div className="field">
              <label className="consent">
                <input
                  type="checkbox"
                  name="acord"
                  id={id("consent")}
                  required
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    clearError("consent");
                  }}
                  {...errProps("consent")}
                />
                <span>
                  {l(CALC.consentBefore)}
                  <a href={to("/confidentialitate")} target="_blank" rel="noopener">
                    {l(CALC.privacy)}
                    <span className="sr-only">{l(CALC.newTab)}</span>
                  </a>
                  {l(CALC.and)}
                  <a href={to("/cookies")} target="_blank" rel="noopener">
                    {l(CALC.cookies)}
                    <span className="sr-only">{l(CALC.newTab)}</span>
                  </a>
                  .
                </span>
              </label>
              {errorText("consent")}
            </div>
            {formError && (
              <div className={styles.formError} role="alert">
                <p>{formError}</p>
                {showFallback && (
                  <p>
                    {l(QUOTE.errFallback)}
                    <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
                  </p>
                )}
              </div>
            )}
            <button
              className={`btn btn--primary ${styles.submit}`}
              type="submit"
              disabled={sending}
              aria-busy={sending || undefined}
            >
              {l(sending ? QUOTE.sending : QUOTE.submit)} <ArrowIcon />
            </button>
          </form>
        )}

        <div className={`form-success ${styles.success}`} hidden={!sent} tabIndex={-1} ref={successRef} role="status">
          <span className="form-success__icon">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="m5.5 12.5 4 4 9-9.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <h3 className="h3">{sentName ? fill(l(QUOTE.successTitle), { name: sentName }) : l(QUOTE.successTitlePlain)}</h3>
          <p className="muted">{l(QUOTE.successText)}</p>
          <button className="btn btn--secondary btn--sm" type="button" onClick={onClose}>
            {l(QUOTE.close)}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
