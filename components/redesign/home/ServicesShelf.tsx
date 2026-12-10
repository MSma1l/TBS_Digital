"use client";

import { ServiceIcon } from "@/components/redesign/icons";
import { useLoc } from "@/lib/i18n/content";
import { SHELF } from "@/lib/redesign/copy/home";
import { useServicePrice } from "./prices";
import { LocaleLink } from "./shared";

/**
 * A trailing arrow ("vezi direcția →") in its own span: the self-hosted mono subset has no
 * arrow, so the browser would draw next/font's Arial fallback (a long arrow). `.glyph-arrow`
 * (site.css) asks for the system mono arrow, as the prototype renders it.
 */
function WithArrow({ text }: { text: string }) {
  const m = /^(.*?)\s*([→↗])$/u.exec(text);
  if (!m) return <>{text}</>;
  return (
    <>
      {m[1]} <span className="glyph-arrow" aria-hidden="true">{m[2]}</span>
    </>
  );
}

/** #servicii — the shelf of the five directions, each with the admin's starting price. */
export function ServicesShelf() {
  const l = useLoc();
  const price = useServicePrice();

  return (
    <section className="section band band--paper2" id="servicii" aria-labelledby="sv-title">
      <div className="wrap">
        <div className="section-head reveal">
          <h2 className="h2" id="sv-title">
            {l(SHELF.title)}
          </h2>
        </div>
        <div className="shelf reveal reveal-d1">
          <div className="shelf__head">
            <span>{l(SHELF.head)}</span>
            <span>{l(SHELF.count)}</span>
          </div>
          <div className="shelf__grid">
            {SHELF.items.map((item) => (
              <LocaleLink className="shelf-item" href={`/servicii/${item.slug}`} key={item.slug}>
                <ServiceIcon slug={item.slug} />
                <span className="shelf-item__name">{l(item.name)}</span>
                <span className="shelf-item__meta">{l(item.meta)}</span>
                <span className="price">{price(item.service) || <WithArrow text={l(SHELF.seeDirection)} />}</span>
              </LocaleLink>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
