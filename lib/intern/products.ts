import type { LocalizedText } from "@/lib/i18n/content";

/**
 * The six in-house products of Think & Build Studio, shown on /intern and each given its own
 * landing at /intern/<slug>. The slug is the route segment (not translated — /ru/intern/<slug>
 * and /en/intern/<slug> are the same route behind a language prefix, docs/16-i18n-seo.md).
 * `name` is a proper noun; `tagline` is the short line under the name on the shelf;
 * `description` is the one-sentence pitch used by the product page metadata.
 */
export const INTERN_PRODUCTS = [
  {
    slug: "crowe-portal",
    name: "Crowe Portal",
    tagline: { ro: "Ecosistemul firmei", ru: "Экосистема компании", en: "The firm's ecosystem" },
    description: {
      ro: "Toată firma, într-un singur loc: lucru, clienți, vânzări, bibliotecă și comunicare.",
      ru: "Вся компания в одном месте: работа, клиенты, продажи, библиотека и коммуникация.",
      en: "The whole firm in one place: work, clients, sales, library and communication.",
    },
  },
  {
    slug: "imobiliar",
    name: "Imobiliar",
    tagline: { ro: "Case, fără grupuri", ru: "Жильё без групп", en: "Homes, without the groups" },
    description: {
      ro: "Platformă imobiliară: locuința cu vizualizare 3D, video și filtre clare.",
      ru: "Платформа недвижимости: жильё с 3D-туром, видео и понятными фильтрами.",
      en: "A real-estate platform: homes with 3D tours, video and clear filters.",
    },
  },
  {
    slug: "soft-security",
    name: "Soft Security",
    tagline: { ro: "Liniște pentru IT", ru: "Спокойствие для IT", en: "Peace of mind for IT" },
    description: {
      ro: "Inventar și monitorizare IT: fiecare calculator, pe o singură hartă.",
      ru: "Инвентаризация и мониторинг IT: каждый компьютер на одной карте.",
      en: "IT inventory and monitoring: every computer on a single map.",
    },
  },
  {
    slug: "iq-arena",
    name: "IQ-Arena",
    tagline: { ro: "Joc de inteligență", ru: "Интеллектуальная игра", en: "A game of wits" },
    description: {
      ro: "Joc de cunoștințe în română și rusă: strânge prietenii la o masă.",
      ru: "Игра на знания на румынском и русском: собери друзей за одним столом.",
      en: "A trivia game in Romanian and Russian: gather your friends around one table.",
    },
  },
  {
    slug: "ultimul-loc",
    name: "Ultimul Loc",
    tagline: { ro: "Joc de buncăr", ru: "Игра в бункер", en: "A bunker game" },
    description: {
      ro: "Joc de petrecere pentru 3–16 jucători: convinge-i că meriți un loc.",
      ru: "Игра для вечеринки на 3–16 игроков: убеди всех, что ты заслуживаешь места.",
      en: "A party game for 3–16 players: convince them you deserve a place.",
    },
  },
  {
    slug: "atelier",
    name: "Atelier",
    tagline: { ro: "AI pe PC-ul tău", ru: "ИИ на твоём ПК", en: "AI on your PC" },
    description: {
      ro: "Spațiu de lucru AI: conturile tale, modelele tale, pe calculatorul tău.",
      ru: "Рабочее пространство ИИ: твои аккаунты, твои модели, на твоём компьютере.",
      en: "An AI workspace: your accounts, your models, on your own computer.",
    },
  },
] as const satisfies readonly {
  slug: string;
  name: string;
  tagline: LocalizedText;
  description: LocalizedText;
}[];

export type InternProduct = (typeof INTERN_PRODUCTS)[number];
export type InternSlug = InternProduct["slug"];

export function isInternSlug(value: unknown): value is InternSlug {
  return typeof value === "string" && INTERN_PRODUCTS.some((p) => p.slug === value);
}

export function findInternProduct(slug: string): InternProduct | undefined {
  return INTERN_PRODUCTS.find((p) => p.slug === slug);
}
