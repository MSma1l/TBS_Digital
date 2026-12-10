"use client";

import { useLoc } from "@/lib/i18n/content";
import { useSiteContent } from "@/lib/siteContent";
import { PARTNERS } from "@/lib/redesign/copy/home";

/** #parteneri — the admin's partners as the prototype's typographic wordmarks. */
export function Partners() {
  const l = useLoc();
  const { partners } = useSiteContent();
  if (partners.length === 0) return null;
  return (
    <section className="section section--tight" id="parteneri" aria-labelledby="pt-title">
      <div className="wrap">
        <div className="section-head reveal">
          <h2 className="h2" id="pt-title" style={{ fontSize: "clamp(1.875rem,1.2rem + 2.2vw,3rem)" }}>
            {l(PARTNERS.title)}
          </h2>
        </div>
        <ul className="partners reveal reveal-d1">
          {partners.map((p) => {
            const mark = PARTNERS.marks[p.id];
            const variant = mark?.variant ? ` partner__mark--${mark.variant}` : "";
            return (
              <li className="partner" key={p.id}>
                <span className={`partner__mark${variant}`}>{mark?.text ?? p.name}</span>
                {mark && <span className="partner__role">{l(mark.role)}</span>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
