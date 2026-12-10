"use client";

import { useLoc } from "@/lib/i18n/content";
import { SEO } from "@/lib/redesign/copy/home";

/** The SEO paragraph block: what the studio does, in prose. */
export function SeoText() {
  const l = useLoc();
  return (
    <section className="section section--tight" aria-labelledby="seo-title">
      <div className="wrap seo">
        <h2 className="h2 reveal" id="seo-title" style={{ fontSize: "clamp(1.875rem,1.2rem + 2.2vw,3rem)" }}>
          {l(SEO.title)}
        </h2>
        <div className="reveal reveal-d1">
          <p>{l(SEO.p1)}</p>
          <p>{l(SEO.p2)}</p>
        </div>
      </div>
    </section>
  );
}
