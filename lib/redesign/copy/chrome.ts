/**
 * Copy for the redesign's site chrome — header, mobile menu, footer, assistant.
 *
 * Romanian is verbatim from the approved static prototype; ru/en are its translations.
 * Every field is a `LocalizedText`, resolved with `useLoc()` / `loc()` (lib/i18n/content.tsx).
 * Admin-editable facts (prices, contacts, partners, project count) are NOT here: they come
 * from `useSiteContent()` and are only formatted by the helpers below.
 */
import type { LocalizedText } from "@/lib/i18n/content";
import type { Locale } from "@/lib/i18n/locales";
import type { ServiceSlug } from "@/components/redesign/icons";

const L = (ro: string, ru: string, en: string): LocalizedText => ({ ro, ru, en });

export const CHROME = {
  skipLink: L("Sari la conținut", "Перейти к содержанию", "Skip to content"),
  logoLabel: L("TBS Digital — acasă", "TBS Digital — главная", "TBS Digital — home"),
  navLabel: L("Navigare principală", "Основная навигация", "Main navigation"),

  services: L("Servicii", "Услуги", "Services"),
  company: L("Companie", "Компания", "Company"),
  about: L("Despre", "О нас", "About"),
  team: L("Echipă", "Команда", "Team"),
  teamDesc: L(
    "Oamenii care îți construiesc produsul",
    "Люди, которые создают ваш продукт",
    "The people who build your product",
  ),
  partners: L("Parteneri", "Партнёры", "Partners"),
  partnersDesc: L("Cu cine lucrăm", "С кем мы работаем", "Who we work with"),
  works: L("Lucrări", "Работы", "Work"),

  clockCity: L("Chișinău", "Кишинёв", "Chișinău"),
  clockLabel: L("Ora în Chișinău", "Время в Кишинёве", "Time in Chișinău"),
  langLabel: L("Limba", "Язык", "Language"),
  themeLabel: L("Comută tema", "Сменить тему", "Toggle theme"),
  themeToLight: L(
    "Comută la tema deschisă",
    "Переключить на светлую тему",
    "Switch to the light theme",
  ),
  themeToDark: L(
    "Comută la tema întunecată",
    "Переключить на тёмную тему",
    "Switch to the dark theme",
  ),
  themeShort: L("Temă", "Тема", "Theme"),

  cta: L("Cere ofertă", "Оставить заявку", "Get a quote"),

  menuLabel: L("Meniu", "Меню", "Menu"),
  menuOpen: L("Deschide meniul", "Открыть меню", "Open the menu"),
  menuClose: L("Închide meniul", "Закрыть меню", "Close the menu"),

  /* footer */
  footerNav: L("Navigare", "Навигация", "Navigation"),
  footerPartners: L("Parteneri de afaceri", "Бизнес-партнёры", "Business partners"),
  footerPortfolio: L("Portofoliu", "Портфолио", "Portfolio"),
  allProjects: L("Toate proiectele", "Все проекты", "All projects"),
  legal: L("Legal", "Правовая информация", "Legal"),
  privacy: L("Confidențialitate", "Конфиденциальность", "Privacy"),
  cookies: L("Cookie-uri", "Файлы cookie", "Cookies"),

  /* admin QR codes (components/redesign/QrCodes.tsx — main footer and /intern contact blocks) */
  qrList: L("Coduri QR", "QR-коды", "QR codes"),
  qrCode: L("Cod QR", "QR-код", "QR code"),
  qrOpen: L("Deschide link", "Открыть ссылку", "Open link"),

  /* assistant */
  assistantName: L("Asistent TBS", "Ассистент TBS", "TBS Assistant"),
  assistantSub: L(
    "Răspunsuri rapide despre servicii",
    "Быстрые ответы об услугах",
    "Quick answers about our services",
  ),
  assistantOpen: L("Deschide Asistent TBS", "Открыть ассистента TBS", "Open the TBS Assistant"),
  assistantClose: L("Închide asistentul", "Закрыть ассистента", "Close the assistant"),
  assistantHello: L(
    "Bună! Sunt asistentul TBS. Alege o întrebare de mai jos.",
    "Здравствуйте! Я ассистент TBS. Выберите вопрос ниже.",
    "Hi! I'm the TBS assistant. Pick a question below.",
  ),
  /** Followed by the e-mail link. */
  assistantFoot: L(
    "Pentru o discuție reală scrie la",
    "Чтобы обсудить проект, напишите на",
    "To talk it through with a person, write to",
  ),
} as const;

/** The five service pages, in prototype order, with the nav copy for each. */
export const SERVICE_NAV: ReadonlyArray<{
  slug: ServiceSlug;
  name: LocalizedText;
  desc: LocalizedText;
}> = [
  {
    slug: "produs-digital",
    name: L("Produs digital", "Цифровой продукт", "Digital product"),
    desc: L("Site-uri, aplicații și MVP", "Сайты, приложения и MVP", "Websites, apps and MVPs"),
  },
  {
    slug: "e-commerce",
    name: L("E-commerce", "E-commerce", "E-commerce"),
    desc: L(
      "Magazin online, plăți și acces digital",
      "Интернет-магазин, платежи и цифровой доступ",
      "Online store, payments and digital access",
    ),
  },
  {
    slug: "automatizare-api",
    name: L("Automatizare & API", "Автоматизация и API", "Automation & API"),
    desc: L("Procese, CRM și integrări", "Процессы, CRM и интеграции", "Processes, CRM and integrations"),
  },
  {
    slug: "asistenti-ia",
    name: L("Asistenți IA", "ИИ-ассистенты", "AI assistants"),
    desc: L(
      "Chat, asistenți și boți Telegram",
      "Чаты, ассистенты и Telegram-боты",
      "Chat, assistants and Telegram bots",
    ),
  },
  {
    slug: "brand-ui",
    name: L("Brand & UI", "Бренд и UI", "Brand & UI"),
    desc: L("Poziționare și design UI", "Позиционирование и UI-дизайн", "Positioning and UI design"),
  },
];

/**
 * Which `useSiteContent().services` entry carries the "from X€" price of a service page.
 * `null` = the prototype shows "—" (no public starting price).
 */
export const SERVICE_PRICE_SOURCE: Record<ServiceSlug, string | null> = {
  "produs-digital": "site",
  "e-commerce": "shop",
  "automatizare-api": "automation",
  "asistenti-ia": "ai",
  "brand-ui": null,
};

/** Shown when a service has no public starting price. */
export const NO_PRICE = "—";

/** "Toate cele 9 proiecte" — the Lucrări dropdown line, with the real project count. */
export function allProjectsCount(n: number, locale: Locale): string {
  if (locale === "ru") {
    const d = n % 10;
    const dd = n % 100;
    const word =
      d === 1 && dd !== 11
        ? "проект"
        : d >= 2 && d <= 4 && (dd < 12 || dd > 14)
          ? "проекта"
          : "проектов";
    return `Все ${n} ${word}`;
  }
  if (locale === "en") return n === 1 ? "The 1 project" : `All ${n} projects`;
  if (n === 1) return "Singurul proiect";
  // Romanian puts "de" between a number ≥ 20 (other than 1-19 endings) and the noun.
  const de = n % 100 >= 20 || (n >= 100 && n % 100 === 0) ? "de " : "";
  return `Toate cele ${n} ${de}proiecte`;
}

/** The address line in the footer, from the admin's free-text address value. */
export function addressLine(value: string, locale: Locale): string {
  const v = value.trim();
  if (!v) return "";
  if (locale === "ru") return `${v}, Кишинёв`;
  if (locale === "en") return `${v}, Chișinău`;
  return /^str\.?\s/i.test(v) ? `${v}, Chișinău` : `str. ${v}, Chișinău`;
}

/** "+373 60417671" → "+373 60 417 671" (Moldovan 8-digit numbers); anything else unchanged. */
export function formatPhone(value: string): string {
  const digits = value.replace(/[^\d+]/g, "");
  const m = /^\+373(\d{2})(\d{3})(\d{3})$/.exec(digits);
  return m ? `+373 ${m[1]} ${m[2]} ${m[3]}` : value.trim();
}

/** Canned assistant Q&A. `a` receives the live prices (number per service id, if known). */
export type AssistantPrices = Partial<Record<"site" | "automation" | "crm" | "mobile" | "shop", number>>;

export const ASSISTANT_QA: ReadonlyArray<{
  q: LocalizedText;
  a: (p: AssistantPrices) => LocalizedText;
}> = [
  {
    q: L(
      "Cât costă un site sau o aplicație?",
      "Сколько стоит сайт или приложение?",
      "How much does a website or an app cost?",
    ),
    a: (p) => {
      const n = (k: keyof AssistantPrices, fallback: number) => p[k] ?? fallback;
      const site = n("site", 150);
      const auto = n("automation", 150);
      const crm = n("crm", 450);
      const mob = n("mobile", 500);
      const shop = n("shop", 550);
      return L(
        `Prețurile pornesc de la: site / prezentare ${site}€, automatizare cu AI ${auto}€, CRM la comandă ${crm}€, aplicație mobilă ${mob}€, magazin online ${shop}€. Prețul exact îl primești în plan.`,
        `Цены начинаются от: сайт / презентация ${site}€, автоматизация с ИИ ${auto}€, CRM под заказ ${crm}€, мобильное приложение ${mob}€, интернет-магазин ${shop}€. Точную цену вы получите в плане.`,
        `Prices start at: website / presentation site ${site}€, AI automation ${auto}€, custom CRM ${crm}€, mobile app ${mob}€, online store ${shop}€. You get the exact price in the plan.`,
      );
    },
  },
  {
    q: L(
      "În cât timp primesc planul și prețul?",
      "Когда я получу план и цену?",
      "How soon do I get the plan and the price?",
    ),
    a: () =>
      L(
        "În cel mult o zi lucrătoare după ce ne spui ideea — prin formularul de pe pagină sau la office@tbs.md.",
        "Не позже чем через один рабочий день после того, как вы расскажете идею — через форму на странице или на office@tbs.md.",
        "Within one working day at most after you tell us the idea — through the form on the page or at office@tbs.md.",
      ),
  },
  {
    q: L("Ce înseamnă un MVP?", "Что такое MVP?", "What is an MVP?"),
    a: (p) => {
      const site = p.site ?? 150;
      return L(
        `Prima versiune a produsului, doar cu ce e necesar pentru un test real cu clienți. Vezi ce funcționează înainte să investești mult. Pornește de la ${site}€.`,
        `Первая версия продукта — только то, что нужно для реального теста с клиентами. Вы видите, что работает, прежде чем вкладывать много. От ${site}€.`,
        `The first version of the product, with only what a real test with customers needs. You see what works before you invest a lot. From ${site}€.`,
      );
    },
  },
];
