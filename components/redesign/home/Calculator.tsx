"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowIcon } from "@/components/redesign/icons";
import { ApiError, isNetworkError, submitContact } from "@/lib/api";
import { useLoc } from "@/lib/i18n/content";
import { useT } from "@/lib/i18n/LanguageProvider";
import { useSiteContent } from "@/lib/siteContent";
import { LIMITS, isEmail, validateText } from "@/lib/validation";
import { APPROACH, CALC, PROJECT_TYPES, type ProjectTypeValue } from "@/lib/redesign/copy/home";
import { useProjectTypes } from "./prices";
import { fill, prefersReducedMotion, useLocalePath } from "./shared";
import styles from "./home.module.css";

/** `?serviciu=<direction>` (the service pages' links) → the project type it preselects. */
const DIRECTION_TO_TIP: Record<string, ProjectTypeValue> = {
  "produs-digital": "site",
  "e-commerce": "shop",
  "automatizare-api": "crm",
  "asistenti-ia": "ai",
  "brand-ui": "site",
};

function isTip(v: string | null): v is ProjectTypeValue {
  return !!v && PROJECT_TYPES.some((p) => p.value === v);
}

function initialTip(params: URLSearchParams | null): ProjectTypeValue {
  const tip = params?.get("tip") ?? null;
  if (isTip(tip)) return tip;
  const dir = params?.get("serviciu");
  return (dir && DIRECTION_TO_TIP[dir]) || "site";
}

/** Room left in the message for the options/verify lines the form appends to the details. */
const DETAILS_MAX = LIMITS.message - 600;

type Field = "name" | "email" | "phone" | "details" | "consent";
type Status = "idle" | "sending" | "sent" | "error";

/** "+373 60417671" → "+373 60 417 671" (any other shape is shown as entered). */
function formatPhone(v: string): string {
  const m = /^\+373(\d{2})(\d{3})(\d{3})$/.exec(v.replace(/\s+/g, ""));
  return m ? `+373 ${m[1]} ${m[2]} ${m[3]}` : v;
}

/** Counts the summary price up/down to `target` (prototype countTo; instant with reduced motion). */
function useCountTo(target: number): number {
  const [shown, setShown] = useState(target);
  const shownRef = useRef(target);
  useEffect(() => {
    const from = shownRef.current;
    if (from === target) return;
    const reduce = prefersReducedMotion();
    let t0 = -1;
    let raf = 0;
    const step = (t: number) => {
      if (t0 < 0) t0 = t;
      const k = reduce ? 1 : Math.min(1, Math.max(0, (t - t0) / 520));
      const e = 1 - Math.pow(1 - k, 3);
      const v = Math.round(from + (target - from) * e);
      shownRef.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

/**
 * #oferta — the quote calculator. Project type (with the admin's prices), options and "what to
 * check first" drive a live "de la X€" summary (and the phone dock); the contact fields are
 * validated with the site's shared rules (lib/validation — the same the API enforces) and the
 * request goes to the real `submitContact()` (POST /api/contact) with the consent flag.
 */
export function Calculator() {
  const l = useLoc();
  const t = useT();
  const tr = (key: string) => t(key as Parameters<typeof t>[0]);
  const to = useLocalePath();
  const params = useSearchParams();
  const { contacts } = useSiteContent();
  const types = useProjectTypes();

  const [tip, setTip] = useState<ProjectTypeValue>(() => initialTip(params));
  const [opts, setOpts] = useState<number[]>([]);
  const [verify, setVerify] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [details, setDetails] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState("");
  const [sentName, setSentName] = useState("");

  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const type = types.find((x) => x.value === tip) ?? types[0];
  const shown = useCountTo(type.amount);
  const optLabels = opts.map((i) => l(CALC.options[i]));
  const verifyLabel = verify === null ? "" : l(APPROACH.questions[verify]);

  useEffect(() => {
    if (status === "sent") successRef.current?.focus();
  }, [status]);

  const email0 = contacts.find((c) => c.type === "email")?.value.trim() ?? "";
  const phone0 = contacts.find((c) => c.type === "phone")?.value.trim() ?? "";
  const address0 = contacts.find((c) => c.type === "other")?.value.trim() ?? "";

  const toggleOpt = (i: number) =>
    setOpts((cur) => (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i].sort((a, b) => a - b)));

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
      ? validateText(name, { label: l(CALC.fieldName), max: LIMITS.name, required: true }, tr)
      : l(CALC.errName);
    if (nameErr) next.name = nameErr;
    const emailErr =
      !email.trim() || !isEmail(email.trim())
        ? l(CALC.errEmail)
        : validateText(email, { label: l(CALC.fieldEmail), max: LIMITS.email, required: true, email: true }, tr);
    if (emailErr) next.email = emailErr;
    const phoneErr = validateText(phone, { label: l(CALC.fieldPhone), max: LIMITS.phone, phone: true }, tr);
    if (phoneErr) next.phone = phoneErr;
    const detailsErr = validateText(details, { label: l(CALC.fieldDetails), max: DETAILS_MAX }, tr);
    if (detailsErr) next.details = detailsErr;
    if (!consent) next.consent = l(CALC.errConsent);
    return next;
  };

  const buildMessage = () =>
    [
      details.trim(),
      optLabels.length ? `${l(CALC.msgOptions)}: ${optLabels.join(", ")}` : "",
      verifyLabel ? `${l(CALC.msgVerify)}: ${verifyLabel}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending") return; // double-submit guard
    setFormError("");
    const next = validate();
    setErrors(next);
    const order: Field[] = ["name", "email", "phone", "details", "consent"];
    const bad = order.find((f) => next[f]);
    if (bad) {
      formRef.current?.querySelector<HTMLElement>(`#f-${bad === "details" ? "msg" : bad === "phone" ? "tel" : bad}`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      await submitContact({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        message: buildMessage(),
        project: type.label,
        estimate: type.priceText,
        consent: true,
      });
      setSentName(name.trim().split(/[ ,]/)[0] ?? "");
      setStatus("sent");
    } catch (err) {
      // 429 is the public endpoint's rate limit — worth its own wording.
      const rate = err instanceof ApiError && err.status === 429;
      setFormError(l(isNetworkError(err) ? CALC.errNetwork : rate ? CALC.errRate : CALC.errGeneric));
      setStatus("error");
    }
  };

  const reset = () => {
    setTip("site");
    setOpts([]);
    setVerify(null);
    setName("");
    setEmail("");
    setPhone("");
    setDetails("");
    setConsent(false);
    setErrors({});
    setFormError("");
    setStatus("idle");
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>('input[name="tip"]')?.focus());
  };

  const errProps = (f: Field, id: string) => ({
    "aria-invalid": errors[f] ? (true as const) : undefined,
    "aria-describedby": errors[f] || f === "name" || f === "email" || f === "consent" ? id : undefined,
  });
  const sent = status === "sent";
  const sending = status === "sending";

  return (
    <section className="section band band--paper2" id="oferta" aria-labelledby="of-title" style={{ position: "relative" }}>
      <span id="estimare" className={styles.anchor} aria-hidden="true" />
      <div className="wrap">
        <div className="section-head section-head--left reveal">
          <h2 className="h2" id="of-title" style={{ maxWidth: "18ch" }}>
            {l(CALC.title)}
          </h2>
        </div>
        <div className="calc">
          <div className="card reveal">
            {!sent && (
            <form className="form" noValidate onSubmit={onSubmit} ref={formRef}>
              <fieldset className="fieldset">
                <legend>{l(CALC.legendType)}</legend>
                <div className="choices">
                  {types.map((p) => (
                    <label className="choice" key={p.value}>
                      <input
                        type="radio"
                        name="tip"
                        value={p.value}
                        checked={tip === p.value}
                        onChange={() => setTip(p.value)}
                      />
                      <span className="choice__box">
                        <span className="choice__title">{p.label}</span>
                        <span className="price">{p.priceText}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className="fieldset">
                <legend>{l(CALC.legendOptions)}</legend>
                <div className="checks">
                  {CALC.options.map((o, i) => (
                    <label className="check" key={i}>
                      <input
                        type="checkbox"
                        name="optiuni"
                        value={l(o)}
                        checked={opts.includes(i)}
                        onChange={() => toggleOpt(i)}
                      />
                      <span>{l(o)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className="fieldset">
                <legend>{l(CALC.legendVerify)}</legend>
                <div className="checks">
                  {APPROACH.questions.map((q, i) => (
                    <label className="check check--radio" key={i}>
                      <input
                        type="radio"
                        name="verificare"
                        value={l(q)}
                        checked={verify === i}
                        onChange={() => setVerify(i)}
                      />
                      <span>{l(q)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="form-grid">
                <div className="field" style={{ gridColumn: "1/-1" }}>
                  <label className="field__label" htmlFor="f-name">
                    {l(CALC.name)}
                  </label>
                  <input
                    className="input"
                    id="f-name"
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
                    {...errProps("name", "e-name")}
                  />
                  <span className="field__error" id="e-name">
                    {errors.name}
                  </span>
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="f-email">
                    {l(CALC.email)}
                  </label>
                  <input
                    className="input"
                    id="f-email"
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
                    {...errProps("email", "e-email")}
                  />
                  <span className="field__error" id="e-email">
                    {errors.email}
                  </span>
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="f-tel">
                    {l(CALC.phone)}{" "}
                    <span className="muted" style={{ fontWeight: 400 }}>
                      {l(CALC.optional)}
                    </span>
                  </label>
                  <input
                    className="input"
                    id="f-tel"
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
                    {...errProps("phone", "e-tel")}
                  />
                  {errors.phone && (
                    <span className="field__error" id="e-tel">
                      {errors.phone}
                    </span>
                  )}
                </div>
                <div className="field" style={{ gridColumn: "1/-1" }}>
                  <label className="field__label" htmlFor="f-msg">
                    {l(CALC.details)}
                  </label>
                  <textarea
                    className="textarea"
                    id="f-msg"
                    name="detalii"
                    rows={4}
                    maxLength={DETAILS_MAX}
                    value={details}
                    onChange={(e) => {
                      setDetails(e.target.value);
                      clearError("details");
                    }}
                    {...errProps("details", "e-msg")}
                  />
                  {errors.details && (
                    <span className="field__error" id="e-msg">
                      {errors.details}
                    </span>
                  )}
                </div>
              </div>
              <div className="field">
                <label className="consent">
                  <input
                    type="checkbox"
                    name="acord"
                    id="f-consent"
                    required
                    checked={consent}
                    onChange={(e) => {
                      setConsent(e.target.checked);
                      clearError("consent");
                    }}
                    {...errProps("consent", "e-consent")}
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
                <span className="field__error" id="e-consent">
                  {errors.consent}
                </span>
              </div>
              {formError && (
                <p className={styles.formError} role="alert">
                  {formError}
                </p>
              )}
              <div className="cluster calc-dock">
                <div className="calc-dock__est" aria-hidden="true">
                  <span>{l(CALC.from)}</span>
                  <b>{shown}€</b>
                  <em>{type.label}</em>
                </div>
                <button className="btn btn--primary" type="submit" disabled={sending} aria-busy={sending || undefined}>
                  {l(sending ? CALC.sending : CALC.submit)} <ArrowIcon />
                </button>
              </div>
            </form>
            )}
            <div className="form-success" hidden={!sent} tabIndex={-1} ref={successRef} role="status">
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
              <h3 className="h3">
                {sentName ? fill(l(CALC.successTitle), { name: sentName }) : l(CALC.successTitlePlain)}
              </h3>
              <p className="muted">{l(CALC.successText)}</p>
              <button className="btn btn--secondary btn--sm" type="button" onClick={reset}>
                {l(CALC.reset)}
              </button>
            </div>
          </div>
          <aside className="calc__summary reveal reveal-d1" aria-label={l(CALC.summaryLabel)}>
            <div className="card card--ink">
              <span className="approach__label">{l(CALC.summaryTitle)}</span>
              <div className="calc__price" aria-live="polite">
                <span className="calc__from">{l(CALC.from)}</span>
                <b data-testid="calc-price">{shown}€</b>
              </div>
              <ul className="calc__lines">
                <li>
                  <span>{l(CALC.sumType)}</span>
                  <span>{type.label}</span>
                </li>
                <li>
                  <span>{l(CALC.sumOptions)}</span>
                  <span>{optLabels.length ? optLabels.join(", ") : "—"}</span>
                </li>
                <li>
                  <span>{l(CALC.sumVerify)}</span>
                  <span>{verifyLabel || "—"}</span>
                </li>
              </ul>
              <p className="calc__note">{l(CALC.note)}</p>
              {(email0 || phone0 || address0) && (
                <div className="calc__contacts">
                  {email0 && <a href={`mailto:${email0}`}>{email0}</a>}
                  {phone0 && <a href={`tel:${phone0.replace(/[^\d+]/g, "")}`}>{formatPhone(phone0)}</a>}
                  {address0 && (
                    <span className="small muted" style={{ minHeight: 40, display: "inline-flex", alignItems: "center" }}>
                      {fill(l(CALC.address), { v: address0.replace(/^str\.\s*/i, "") })}
                    </span>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
