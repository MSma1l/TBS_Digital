import type { LocalizedText } from "@/lib/i18n/content";

export type ConnectPartner = {
  name: string;
  url: string;
  text: LocalizedText;
  /** White-on-transparent art under public/partners; without one the plate shows the name. */
  logo?: { src: string; width: number; height: number };
};

/**
 * The partner links of /contacts, given by the owner for this page. Kept apart from the admin's
 * partner list on purpose: that one feeds the home page and the footer, where Crowe points at a
 * different address and IQ Arena is not a partner of its own.
 */
export const CONNECT_PARTNERS: readonly ConnectPartner[] = [
  {
    name: "Crowe Turcan Mikhailenko",
    url: "https://www.crowe.com/ua/crowemikhailenko/en-gb/moldova",
    text: { ro: "Pagina Crowe în Moldova", ru: "Страница Crowe в Молдове", en: "Crowe’s page in Moldova" },
    logo: { src: "/partners/crowe.png", width: 540, height: 160 },
  },
  {
    name: "CGAM Business Academy",
    url: "https://cgam.md/",
    text: {
      ro: "Academie de guvernanță corporativă",
      ru: "Академия корпоративного управления",
      en: "Corporate governance academy",
    },
    logo: { src: "/partners/cgam.png", width: 617, height: 160 },
  },
  {
    name: "IQ Arena",
    url: "https://cgam.md/arena",
    text: { ro: "Dezbate. Jurizează. Câștigă.", ru: "Дебатируй. Суди. Побеждай.", en: "Debate. Judge. Win." },
  },
];
