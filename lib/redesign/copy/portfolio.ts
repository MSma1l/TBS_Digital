/**
 * Copy for /portofoliu in the redesign (prototype `portofoliu.html`). Romanian is verbatim from
 * the prototype; Russian and English are translations of it. Every user-visible string on the
 * page comes from here (docs/16-i18n-seo.md: never hardcoded).
 *
 * `PROJECT_LOOK` is the prototype's presentation layer for the projects it shows — the card's
 * colours, its short type label, the screenshot captured for the redesign
 * (`public/redesign/works/*.jpg`) with its alt text, the filter categories and a fallback
 * description. The project list itself (names, links, descriptions, order) is the live content
 * store (`useSiteContent().projects`): a project added from the admin still gets a card, with a
 * neutral look derived from its data (components/redesign/portfolio/model.ts).
 */
import type { LocalizedText } from "@/lib/i18n/content";
import type { Locale } from "@/lib/i18n/locales";

const L = (ro: string, ru: string, en: string): LocalizedText => ({ ro, ru, en });

/** The filter set of the prototype, in chip order (`toate` = all). */
export const PF_CATS = ["aplicatii", "interne", "boti", "site"] as const;
export type PfCat = (typeof PF_CATS)[number];
export type PfFilter = "toate" | PfCat;
export type PfStatus = "public" | "private" | "soon";

export const PF_COPY = {
  title: L("Portofoliu", "Портфолио", "Portfolio"),
  filtersLabel: L("Filtrează proiectele", "Фильтр проектов", "Filter projects"),
  filters: {
    toate: L("Toate", "Все", "All"),
    aplicatii: L("Aplicații și platforme", "Приложения и платформы", "Apps & platforms"),
    interne: L("Programe interne", "Внутренние программы", "Internal tools"),
    boti: L("Boturi și chat", "Боты и чаты", "Bots & chat"),
    site: L("Site-uri și design", "Сайты и дизайн", "Websites & design"),
  } satisfies Record<PfFilter, LocalizedText>,
  note: L(
    "Un proiect poate intra în mai multe categorii.",
    "Один проект может входить в несколько категорий.",
    "A project can belong to several categories.",
  ),
  featuredTitle: L("Proiect în prim-plan", "Проект в центре внимания", "Featured project"),
  carousel: L("carusel", "карусель", "carousel"),
  viewerLabel: L(
    "Proiect în prim-plan. Folosește săgețile stânga și dreapta pentru a schimba proiectul.",
    "Проект в центре внимания. Используйте стрелки влево и вправо, чтобы сменить проект.",
    "Featured project. Use the left and right arrow keys to change the project.",
  ),
  scroll: L("Derulează", "Прокрутить", "Scroll"),
  scrollBack: L("Înapoi sus", "Наверх", "Back to top"),
  prev: L("Proiectul anterior", "Предыдущий проект", "Previous project"),
  next: L("Proiectul următor", "Следующий проект", "Next project"),
  thumbsLabel: L("Alege proiectul", "Выберите проект", "Choose a project"),
  newTab: L(" (se deschide într-o filă nouă)", " (откроется в новой вкладке)", " (opens in a new tab)"),
  hintSoon: L("Se lansează în curând.", "Скоро запуск.", "Launching soon."),
  hintPrivate: L(
    "Proiect privat: fără link public.",
    "Приватный проект: без публичной ссылки.",
    "Private project: no public link.",
  ),
  status: {
    public: L("Public", "Публичный", "Public"),
    private: L("Privat", "Приватный", "Private"),
    soon: L("În curând", "Скоро", "Coming soon"),
  } satisfies Record<PfStatus, LocalizedText>,
  /** What the browser frame's address bar shows for a project without a public link. */
  urlLabel: {
    private: L("acces privat", "приватный доступ", "private access"),
    soon: L("în curând", "скоро", "coming soon"),
  },
  allTitle: L("Toate proiectele", "Все проекты", "All projects"),
  ctaTitle: L("Vrei un proiect ca acestea?", "Хотите такой же проект?", "Want a project like these?"),
  ctaLede: L(
    "Ne spui ideea și primești planul și prețul în cel mult o zi lucrătoare.",
    "Расскажите идею — план и цену получите максимум за один рабочий день.",
    "Tell us the idea and get the plan and the price within one working day.",
  ),
  ctaButton: L("Cere ofertă", "Оставить заявку", "Get a quote"),
};

/** Hero lede; the prototype spells the count out ("Nouă"), any other count is a numeral. */
export function pfLede(locale: Locale, count: number): string {
  const nine = count === 9;
  switch (locale) {
    case "ru":
      return `${nine ? "Девять" : count} ${ruProjects(count)}, созданных командой TBS: платформы, внутренние программы, боты и сайты. Одни публичные, другие работают внутри компаний клиентов.`;
    case "en":
      return `${nine ? "Nine" : count} ${count === 1 ? "project" : "projects"} built by the TBS team: platforms, internal tools, bots and websites. Some are public, others run inside our clients' companies.`;
    default:
      return `${nine ? "Nouă" : count} ${roProjects(count)} construite de echipa TBS: platforme, programe interne, boți și site-uri. Unele sunt publice, altele lucrează în interiorul companiilor clienților.`;
  }
}

function roProjects(n: number): string {
  if (n === 1) return "proiect";
  const r = n % 100;
  return n >= 20 && (r === 0 || r >= 20) ? "de proiecte" : "proiecte";
}

function ruProjects(n: number): string {
  const r10 = n % 10;
  const r100 = n % 100;
  if (r10 === 1 && r100 !== 11) return "проект";
  if (r10 >= 2 && r10 <= 4 && (r100 < 12 || r100 > 14)) return "проекта";
  return "проектов";
}

/** Screen-reader count after a chip label (", 6 proiecte"). */
export function pfChipCount(locale: Locale, n: number): string {
  if (locale === "ru") return `, ${n} ${ruProjects(n)}`;
  if (locale === "en") return `, ${n} ${n === 1 ? "project" : "projects"}`;
  return `, ${n} ${roProjects(n)}`;
}

/** Live-region text after a filter change. `label` is empty for „Toate”. */
export function pfStatusText(locale: Locale, n: number, label: string): string {
  if (locale === "ru") return `Показано: ${n} ${ruProjects(n)}${label ? ` в «${label}»` : ""}`;
  if (locale === "en") return `${n} ${n === 1 ? "project" : "projects"} shown${label ? ` in “${label}”` : ""}`;
  const shown = n === 1 ? "proiect afișat" : `${roProjects(n)} afișate`;
  return `${n} ${shown}${label ? ` în „${label}”` : ""}`;
}

/** The prototype's look for a known project (keyed by the content store's project id). */
export type ProjectLook = {
  type: LocalizedText;
  /** Used only when the content store has no description for the project. */
  desc: LocalizedText;
  alt: LocalizedText;
  img: string;
  w: number;
  h: number;
  bg: string;
  fg: string;
  accent: string;
  /** Dark browser chrome on the card. */
  dark: boolean;
  /** Shown in a phone frame instead of a browser. */
  phone: boolean;
  cats: PfCat[];
  /** The prototype marks it "coming soon" while it has no link. */
  soon?: boolean;
};

const WORKS = "/redesign/works";

export const PROJECT_LOOK: Record<string, ProjectLook> = {
  bizcheck: {
    type: L("Platformă web", "Веб-платформа", "Web platform"),
    desc: L(
      "Platformă de autoevaluare a riscurilor pentru IMM-uri, pe metodologia Crowe: teste interactive, șabloane juridice și un raport PDF detaliat.",
      "Платформа самооценки рисков для МСП по методологии Crowe: интерактивные тесты, юридические шаблоны и подробный PDF-отчёт.",
      "A risk self-assessment platform for SMEs on the Crowe methodology: interactive tests, legal templates and a detailed PDF report.",
    ),
    alt: L(
      "Pagina principală BizCheck: titlul „Bizcheck.md — чек-ап бизнеса”, butonul care pornește testul și un laptop cu raportul de evaluare",
      "Главная страница BizCheck: заголовок «Bizcheck.md — чек-ап бизнеса», кнопка запуска теста и ноутбук с отчётом об оценке",
      "BizCheck home page: the headline “Bizcheck.md — чек-ап бизнеса”, the button that starts the test and a laptop showing the assessment report",
    ),
    img: `${WORKS}/bizcheck.jpg`,
    w: 1098,
    h: 685,
    bg: "#eef1ff",
    fg: "#111318",
    accent: "#3b5bdb",
    dark: false,
    phone: false,
    cats: ["aplicatii", "boti"],
  },
  "itara-global": {
    type: L("Site corporativ", "Корпоративный сайт", "Corporate website"),
    desc: L(
      "Site pentru o companie de software, cu accent pe viteză și conversie.",
      "Сайт для софтверной компании с упором на скорость и конверсию.",
      "A website for a software company, built for speed and conversion.",
    ),
    alt: L(
      "Site-ul Itara Global: prima secțiune pe verde închis, cu titlul „Turning Ideas into Technology” și butoanele pentru servicii și ofertă",
      "Сайт Itara Global: первый экран на тёмно-зелёном фоне с заголовком «Turning Ideas into Technology» и кнопками услуг и заявки",
      "The Itara Global site: the dark-green first section with the headline “Turning Ideas into Technology” and the services and quote buttons",
    ),
    img: `${WORKS}/itara.jpg`,
    w: 1098,
    h: 685,
    bg: "#0b3d2c",
    fg: "#eef5f1",
    accent: "#4fd69c",
    dark: true,
    phone: false,
    cats: ["site"],
  },
  docusafe: {
    type: L(
      "Platformă SaaS · gestiune documente",
      "SaaS-платформа · управление документами",
      "SaaS platform · document management",
    ),
    desc: L(
      "Stocare sigură a documentelor, editare colaborativă în browser, căutare full-text și procesare asincronă.",
      "Безопасное хранение документов, совместное редактирование в браузере, полнотекстовый поиск и асинхронная обработка.",
      "Secure document storage, collaborative editing in the browser, full-text search and asynchronous processing.",
    ),
    alt: L(
      "Panoul DocuSafe: lista documentelor încărcate, cu tip, dată și acțiuni, plus coloana cu documentele recente",
      "Панель DocuSafe: список загруженных документов с типом, датой и действиями, а также колонка недавних документов",
      "The DocuSafe dashboard: the list of uploaded documents with type, date and actions, plus the recent-documents column",
    ),
    img: `${WORKS}/docusafe.jpg`,
    w: 1098,
    h: 567,
    bg: "#fbf6ee",
    fg: "#1a1409",
    accent: "#e8730c",
    dark: false,
    phone: false,
    cats: ["aplicatii", "interne"],
  },
  "crowe-portal": {
    type: L("CRM privat", "Приватная CRM", "Private CRM"),
    desc: L(
      "Portal intern de lucru pentru un client: panouri de sarcini, tichete, clienți, ședințe și rapoarte.",
      "Внутренний рабочий портал для клиента: доски задач, тикеты, клиенты, встречи и отчёты.",
      "An internal work portal for a client: task boards, tickets, clients, meetings and reports.",
    ),
    alt: L(
      "Crowe Portal: panoul „Sarcinile mele” cu coloane de status și meniul lateral al portalului",
      "Crowe Portal: панель «Мои задачи» с колонками статусов и боковым меню портала",
      "Crowe Portal: the “My tasks” board with status columns and the portal's side menu",
    ),
    img: `${WORKS}/crowe-portal.jpg`,
    w: 1098,
    h: 603,
    bg: "#14223d",
    fg: "#f2f4f8",
    accent: "#f0b429",
    dark: true,
    phone: false,
    cats: ["interne"],
  },
  cgam: {
    type: L("Platformă web", "Веб-платформа", "Web platform"),
    desc: L(
      "Platformă pentru o academie de guvernanță corporativă: ateliere, ligă gamificată, calendar și comunitate.",
      "Платформа для академии корпоративного управления: воркшопы, игровая лига, календарь и сообщество.",
      "A platform for a corporate-governance academy: workshops, a gamified league, a calendar and a community.",
    ),
    alt: L(
      "Platforma CGAM: prima secțiune întunecată, cu titlul „Corporate Governance Academy from Moldova” și logo-ul CGAM luminos",
      "Платформа CGAM: тёмный первый экран с заголовком «Corporate Governance Academy from Moldova» и светящимся логотипом CGAM",
      "The CGAM platform: the dark first section with the title “Corporate Governance Academy from Moldova” and the glowing CGAM logo",
    ),
    img: `${WORKS}/cgam.jpg`,
    w: 1098,
    h: 685,
    bg: "#0c0d14",
    fg: "#f3f1ea",
    accent: "#f5a524",
    dark: true,
    phone: false,
    cats: ["aplicatii", "site"],
  },
  "iq-arena": {
    type: L("Aplicație mobilă", "Мобильное приложение", "Mobile app"),
    desc: L(
      "Companion pentru evenimentele de dezbatere CGAM: intri la masă prin cod sau QR, rolurile se atribuie automat, runda e cronometrată, iar notele juriului se agregă în timp real.",
      "Компаньон для дебатов CGAM: вход за стол по коду или QR, роли назначаются автоматически, раунд идёт по таймеру, а оценки жюри сводятся в реальном времени.",
      "A companion for CGAM debate events: join a table by code or QR, roles are assigned automatically, the round is timed and the jury's scores are tallied in real time.",
    ),
    alt: L(
      "Ecranul de autentificare IQ Arena pe telefon: email, parolă, butonul Autentificare și alegerea limbii RO, RU sau EN",
      "Экран входа IQ Arena на телефоне: email, пароль, кнопка входа и выбор языка RO, RU или EN",
      "The IQ Arena sign-in screen on a phone: email, password, the sign-in button and the RO, RU or EN language choice",
    ),
    img: `${WORKS}/iq-arena.jpg`,
    w: 1098,
    h: 685,
    bg: "#101014",
    fg: "#f5f1e6",
    accent: "#fbbf24",
    dark: true,
    phone: true,
    cats: ["aplicatii"],
  },
  "balloons-breeze": {
    type: L("Web & brand de eveniment", "Веб и бренд события", "Web & event brand"),
    desc: L(
      "Site imersiv pentru un studio de aerodesign: scenă interactivă cu baloane, servicii și cerere rapidă de ofertă.",
      "Иммерсивный сайт студии аэродизайна: интерактивная сцена с шарами, услуги и быстрый запрос сметы.",
      "An immersive site for a balloon-design studio: an interactive balloon scene, services and a fast quote request.",
    ),
    alt: L(
      "Site-ul Balloons Breeze: scenă de noapte cu baloane aprinse și titlul „Hundreds of details. One goal.”",
      "Сайт Balloons Breeze: ночная сцена со светящимися шарами и заголовком «Hundreds of details. One goal.»",
      "The Balloons Breeze site: a night scene with glowing balloons and the headline “Hundreds of details. One goal.”",
    ),
    img: `${WORKS}/balloons-breeze.jpg`,
    w: 1098,
    h: 457,
    bg: "#2a0d16",
    fg: "#f7ece4",
    accent: "#d9a441",
    dark: true,
    phone: false,
    cats: ["site", "boti"],
  },
  statistic: {
    type: L("SaaS privat", "Приватный SaaS", "Private SaaS"),
    desc: L(
      "Instrument propriu de web-analytics: vizualizări, sesiuni, click-uri și evoluție în timp, cu accent pe SEO.",
      "Собственный инструмент веб-аналитики: просмотры, сессии, клики и динамика во времени с упором на SEO.",
      "Our own web-analytics tool: views, sessions, clicks and trends over time, with a focus on SEO.",
    ),
    alt: L(
      "Panoul Statistic: vizualizări, sesiuni, click-uri și durata medie a vizitei pentru un site, cu codul de urmărire",
      "Панель Statistic: просмотры, сессии, клики и средняя длительность визита для сайта, с кодом отслеживания",
      "The Statistic dashboard: views, sessions, clicks and average visit length for a site, with the tracking code",
    ),
    img: `${WORKS}/statistic.jpg`,
    w: 1098,
    h: 489,
    bg: "#ffffff",
    fg: "#111318",
    accent: "#2f6bef",
    dark: false,
    phone: false,
    cats: ["aplicatii", "interne"],
  },
  flirt: {
    type: L("Aplicație mobilă", "Мобильное приложение", "Mobile app"),
    desc: L(
      "Aplicație de dating cu profiluri, potriviri și chat, cu toleranță zero pentru conținut abuziv.",
      "Приложение для знакомств с профилями, совпадениями и чатом и нулевой терпимостью к оскорбительному контенту.",
      "A dating app with profiles, matches and chat, with zero tolerance for abusive content.",
    ),
    alt: L(
      "Ecranul de creare a contului în FLIRT: email, parolă, confirmarea parolei și acordul cu termenii, pe fond întunecat",
      "Экран создания аккаунта во FLIRT: email, пароль, подтверждение пароля и согласие с условиями на тёмном фоне",
      "The FLIRT sign-up screen: email, password, password confirmation and the terms consent, on a dark background",
    ),
    img: `${WORKS}/flirt.jpg`,
    w: 1034,
    h: 423,
    bg: "#0b0b0e",
    fg: "#f6eef2",
    accent: "#ff2d78",
    dark: true,
    phone: false,
    cats: ["aplicatii"],
    soon: true,
  },
};
