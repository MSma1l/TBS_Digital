import type { Metadata } from "next";
import type { ComponentType } from "react";
import { notFound } from "next/navigation";
import CrowePortalLanding from "@/components/intern/products/CrowePortalLanding";
import ImobiliarLanding from "@/components/intern/products/ImobiliarLanding";
import SoftSecurityLanding from "@/components/intern/products/SoftSecurityLanding";
import IqArenaLanding from "@/components/intern/products/IqArenaLanding";
import UltimulLocLanding from "@/components/intern/products/UltimulLocLanding";
import AtelierLanding from "@/components/intern/products/AtelierLanding";
import { STUDIO_NAME, internMetadata } from "@/components/intern/shared/internMetadata";
import { INTERN_PRODUCTS, findInternProduct, type InternSlug } from "@/lib/intern/products";

/** Each product's landing, by slug (components/intern/products/*, one per product). */
const LANDINGS: Record<InternSlug, ComponentType> = {
  "crowe-portal": CrowePortalLanding,
  imobiliar: ImobiliarLanding,
  "soft-security": SoftSecurityLanding,
  "iq-arena": IqArenaLanding,
  "ultimul-loc": UltimulLocLanding,
  atelier: AtelierLanding,
};

/** Only the six products exist; anything else under /intern/ is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return INTERN_PRODUCTS.map((p) => ({ product: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ product: string }>;
}): Promise<Metadata> {
  const { product } = await params;
  const item = findInternProduct(product);
  if (!item) return {};
  const title = {
    ro: `${item.name} — ${item.tagline.ro} | ${STUDIO_NAME}`,
    ru: `${item.name} — ${item.tagline.ru} | ${STUDIO_NAME}`,
    en: `${item.name} — ${item.tagline.en} | ${STUDIO_NAME}`,
  };
  return internMetadata(`/intern/${item.slug}`, title, item.description);
}

/**
 * /intern/<product> — one in-house product's landing. The slug is not translated: /ru/intern/…
 * and /en/intern/… are this same route behind the language prefix (next.config.ts rewrites).
 */
export default async function InternProductPage({
  params,
}: {
  params: Promise<{ product: string }>;
}) {
  const { product } = await params;
  const item = findInternProduct(product);
  if (!item) notFound();
  const Landing = LANDINGS[item.slug];
  return <Landing />;
}
