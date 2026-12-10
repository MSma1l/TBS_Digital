"use client";

import { useMemo } from "react";
import { useLoc } from "@/lib/i18n/content";
import { useSiteContent } from "@/lib/siteContent";
import { CALC, PROJECT_TYPES, type ProjectTypeValue } from "@/lib/redesign/copy/home";
import { priceNumber } from "./shared";

/** A service's admin price, resolved to the active language ("de la 150€"), or "" when unset. */
export function useServicePrice(): (serviceId: string | null) => string {
  const { services } = useSiteContent();
  const l = useLoc();
  return (serviceId) => {
    if (!serviceId) return "";
    const s = services.find((x) => x.id === serviceId);
    const text = s ? l(s.price).trim() : "";
    return text && priceNumber(text) !== null ? text : "";
  };
}

export type ProjectTypeOption = {
  value: ProjectTypeValue;
  label: string;
  /** Starting price in euro — the admin's, or the prototype's when the admin has none. */
  amount: number;
  /** "de la 150€" as shown on the option. */
  priceText: string;
};

/** The calculator's five project types with their live prices (also the approach price list). */
export function useProjectTypes(): ProjectTypeOption[] {
  const { services } = useSiteContent();
  const l = useLoc();
  return useMemo(
    () =>
      PROJECT_TYPES.map((p) => {
        const s = services.find((x) => x.id === p.service);
        const text = s ? l(s.price).trim() : "";
        const n = text ? priceNumber(text) : null;
        const amount = n ?? p.fallback;
        return {
          value: p.value,
          label: l(p.label),
          amount,
          priceText: n !== null ? text : `${l(CALC.from)} ${amount}€`,
        };
      }),
    [services, l],
  );
}
