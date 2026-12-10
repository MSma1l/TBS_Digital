"use client";

import { useLoc } from "@/lib/i18n/content";
import { PROCESS } from "@/lib/redesign/copy/home";

/** "Un plan simplu, în trei pași." */
export function Process() {
  const l = useLoc();
  return (
    <section className="section" aria-labelledby="pr-title">
      <div className="wrap">
        <div className="section-head reveal">
          <h2 className="h2" id="pr-title">
            {l(PROCESS.title)}
          </h2>
        </div>
        <ol className="steps">
          {PROCESS.steps.map((s, i) => (
            <li className={`step reveal${i ? ` reveal-d${i}` : ""}`} key={i}>
              <span className="step__n">{i + 1}</span>
              <span className="step__title">{l(s.title)}</span>
              <span className="step__text">{l(s.text)}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
