/**
 * Copy for the five service pages (/servicii/<slug>) in the redesign.
 *
 * Romanian is verbatim from the approved prototype pages (servicii/*.html); ru and en are
 * translations of the same lines. Everything a visitor reads on these pages lives here as a
 * `{ ro, ru, en }` field (docs/16-i18n-seo.md): the page template
 * (components/redesign/services/ServicePage.tsx) and the animated stages
 * (components/redesign/services/stages/*) only lay it out.
 *
 * What does NOT live here, on purpose:
 *   - prices: they come from the admin-editable services (`useSiteContent().services`) through
 *     `priceServiceId`, so a price changed in the admin changes these pages too;
 *   - project names and links: they come from the admin-editable projects, matched by id. What
 *     is kept here per project is only the redesign's presentation of it (card colours, the
 *     cropped screenshot in public/redesign/works/, the short card text, the status chip).
 */
import type { LocalizedText } from "@/lib/i18n/content";

const L = (ro: string, ru: string, en: string): LocalizedText => ({ ro, ru, en });

export type ServicePageSlug =
  | "produs-digital"
  | "e-commerce"
  | "automatizare-api"
  | "asistenti-ia"
  | "brand-ui";

export type ServiceTone = "ink" | "orange" | "green" | "blue" | "gold";

/** Decorative glyph of an offer card — drawn in components/redesign/services/glyphs.tsx. */
export type OfferGlyph =
  | "idea"
  | "target"
  | "next"
  | "card"
  | "box"
  | "chart"
  | "search"
  | "plug"
  | "flow"
  | "chat"
  | "filter"
  | "send"
  | "compass"
  | "grid"
  | "spark";

export type ServiceStageKind = "mvp" | "shop" | "flow" | "chat" | "board";

/** A card in the "relevant projects" section: a real project (by id) or our own bot. */
export type ServiceProjectRef =
  | { kind: "project"; id: string; span: number; desc?: LocalizedText }
  | { kind: "tbs-bot"; span: number };

export type ServiceCopy = {
  slug: ServicePageSlug;
  tone: ServiceTone;
  stage: ServiceStageKind;
  /** Id of the admin service whose price this page shows; null = no price (Brand & UI). */
  priceServiceId: string | null;
  /** Short name used in "Alte direcții". */
  name: LocalizedText;
  /** What "Alte direcții" shows instead of a price, when the page has none. */
  othersMeta?: LocalizedText;
  /** H1. A `{…}` segment is kept on one line (`.nobr`). */
  title: LocalizedText;
  lede: LocalizedText;
  stageLabel: LocalizedText;
  offersTitle: LocalizedText;
  offers: { glyph: OfferGlyph; title: LocalizedText; text: LocalizedText }[];
  projectsTitle: LocalizedText;
  projectsLede?: LocalizedText;
  projects: ServiceProjectRef[];
  steps: { title: LocalizedText; text: LocalizedText }[];
  ctaTitle: LocalizedText;
  ctaLede: LocalizedText;
};

/* ---------- Shared UI strings ---------- */
export const SERVICE_UI = {
  back: L("Toate serviciile", "Все услуги", "All services"),
  requestQuote: L("Cere ofertă", "Оставить заявку", "Get a quote"),
  seeProjects: L("Vezi proiectele relevante", "Смотреть похожие проекты", "See relevant projects"),
  stepsTitle: L("Cum lucrăm.", "Как мы работаем.", "How we work."),
  othersTitle: L("Alte direcții", "Другие направления", "Other directions"),
  /** `{n}` = number of projects in the portfolio. */
  allProjects: L("Toate cele {n} proiecte", "Все проекты ({n})", "All {n} projects"),
  newTab: L("(se deschide într-o filă nouă)", "(откроется в новой вкладке)", "(opens in a new tab)"),
  status: {
    public: L("Public", "Публичный", "Public"),
    private: L("Privat", "Приватный", "Private"),
    soon: L("În curând", "Скоро", "Coming soon"),
    internal: L("Intern", "Внутренний", "Internal"),
  },
  privateAccess: L("acces privat", "приватный доступ", "private access"),
  comingSoon: L("în curând", "скоро", "coming soon"),
} as const;

export type ProjectStatus = keyof typeof SERVICE_UI.status;

/* ---------- Presentation of each real project on these pages ----------
   Keyed by the project id in lib/content.ts / the admin. Screenshots are the prototype's
   crops (public/redesign/works/). A project the admin adds later has no entry here: its card
   falls back to the project's own tag, description and first screenshot. */
export type ProjectMeta = {
  /** Prototype name and public link: used only when the admin data has no such project and
   *  the page falls back to the prototype's selection. */
  name: string;
  href: string | null;
  type: LocalizedText;
  status: Exclude<ProjectStatus, "internal">;
  desc: LocalizedText;
  alt: LocalizedText;
  img: string;
  w: number;
  h: number;
  bg: string;
  fg: string;
  accent: string;
  dark?: boolean;
  phone?: boolean;
};

const TYPE_WEB = L("Platformă web", "Веб-платформа", "Web platform");
const TYPE_MOBILE = L("Aplicație mobilă", "Мобильное приложение", "Mobile app");

export const PROJECT_META: Record<string, ProjectMeta> = {
  bizcheck: {
    name: "BizCheck",
    href: "https://bizcheck.md",
    type: TYPE_WEB,
    status: "public",
    desc: L(
      "Platformă de autoevaluare a riscurilor pentru IMM-uri, pe metodologia Crowe: teste interactive, șabloane juridice și un raport PDF detaliat.",
      "Платформа самооценки рисков для МСП по методологии Crowe: интерактивные тесты, юридические шаблоны и подробный PDF-отчёт.",
      "A risk self-assessment platform for SMEs, built on the Crowe methodology: interactive tests, legal templates and a detailed PDF report.",
    ),
    alt: L(
      "Pagina principală BizCheck: titlul „Bizcheck.md — чек-ап бизнеса”, butonul care pornește testul și un laptop cu raportul de evaluare",
      "Главная страница BizCheck: заголовок «Bizcheck.md — чек-ап бизнеса», кнопка запуска теста и ноутбук с отчётом оценки",
      "BizCheck home page: the heading “Bizcheck.md — чек-ап бизнеса”, the button that starts the test and a laptop with the assessment report",
    ),
    img: "/redesign/works/bizcheck.jpg",
    w: 1098,
    h: 685,
    bg: "#eef1ff",
    fg: "#111318",
    accent: "#3b5bdb",
  },
  "itara-global": {
    name: "Itara Global",
    href: "https://itara-global.md",
    type: L("Site corporativ", "Корпоративный сайт", "Corporate site"),
    status: "public",
    desc: L(
      "Site pentru o companie de software, cu accent pe viteză și conversie.",
      "Сайт для софтверной компании с упором на скорость и конверсию.",
      "A site for a software company, built for speed and conversion.",
    ),
    alt: L(
      "Site-ul Itara Global: prima secțiune pe verde închis, cu titlul „Turning Ideas into Technology” și butoanele pentru servicii și ofertă",
      "Сайт Itara Global: первый экран на тёмно-зелёном фоне с заголовком «Turning Ideas into Technology» и кнопками услуг и заявки",
      "The Itara Global site: the first section on dark green, with the heading “Turning Ideas into Technology” and the services and quote buttons",
    ),
    img: "/redesign/works/itara.jpg",
    w: 1098,
    h: 685,
    bg: "#0b3d2c",
    fg: "#eef5f1",
    accent: "#4fd69c",
    dark: true,
  },
  docusafe: {
    name: "DocuSafe",
    href: null,
    type: L(
      "Platformă SaaS · gestiune documente",
      "SaaS-платформа · документооборот",
      "SaaS platform · document management",
    ),
    status: "private",
    desc: L(
      "Stocare sigură a documentelor, editare colaborativă în browser, căutare full-text și procesare asincronă.",
      "Защищённое хранение документов, совместное редактирование в браузере, полнотекстовый поиск и асинхронная обработка.",
      "Secure document storage, collaborative editing in the browser, full-text search and asynchronous processing.",
    ),
    alt: L(
      "Panoul DocuSafe: lista documentelor încărcate, cu tip, dată și acțiuni, plus coloana cu documentele recente",
      "Панель DocuSafe: список загруженных документов с типом, датой и действиями, плюс колонка недавних документов",
      "The DocuSafe panel: the list of uploaded documents with type, date and actions, plus the recent-documents column",
    ),
    img: "/redesign/works/docusafe.jpg",
    w: 1098,
    h: 567,
    bg: "#fbf6ee",
    fg: "#1a1409",
    accent: "#e8730c",
  },
  "crowe-portal": {
    name: "Crowe Portal",
    href: null,
    type: L("CRM privat", "Приватная CRM", "Private CRM"),
    status: "private",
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
    img: "/redesign/works/crowe-portal.jpg",
    w: 1098,
    h: 603,
    bg: "#14223d",
    fg: "#f2f4f8",
    accent: "#f0b429",
    dark: true,
  },
  cgam: {
    name: "CGAM",
    href: "https://cgam.md",
    type: TYPE_WEB,
    status: "public",
    desc: L(
      "Platformă pentru o academie de guvernanță corporativă: ateliere, ligă gamificată, calendar și comunitate.",
      "Платформа академии корпоративного управления: воркшопы, геймифицированная лига, календарь и сообщество.",
      "A platform for a corporate-governance academy: workshops, a gamified league, a calendar and a community.",
    ),
    alt: L(
      "Platforma CGAM: prima secțiune întunecată, cu titlul „Corporate Governance Academy from Moldova” și logo-ul CGAM luminos",
      "Платформа CGAM: тёмный первый экран с заголовком «Corporate Governance Academy from Moldova» и светящимся логотипом CGAM",
      "The CGAM platform: a dark first section with the heading “Corporate Governance Academy from Moldova” and the glowing CGAM logo",
    ),
    img: "/redesign/works/cgam.jpg",
    w: 1098,
    h: 685,
    bg: "#0c0d14",
    fg: "#f3f1ea",
    accent: "#f5a524",
    dark: true,
  },
  "iq-arena": {
    name: "IQ Arena",
    href: null,
    type: TYPE_MOBILE,
    status: "private",
    desc: L(
      "Companion pentru evenimentele de dezbatere CGAM: intri la masă prin cod sau QR, rolurile se atribuie automat, runda e cronometrată, iar notele juriului se agregă în timp real.",
      "Компаньон для дебатов CGAM: вход за стол по коду или QR, роли назначаются автоматически, раунд идёт по таймеру, а оценки жюри сводятся в реальном времени.",
      "A companion for CGAM debate events: join a table by code or QR, roles are assigned automatically, the round is timed and the jury's scores add up in real time.",
    ),
    alt: L(
      "Ecranul de autentificare IQ Arena pe telefon: email, parolă, butonul Autentificare și alegerea limbii RO, RU sau EN",
      "Экран входа IQ Arena на телефоне: email, пароль, кнопка входа и выбор языка RO, RU или EN",
      "The IQ Arena sign-in screen on a phone: email, password, the sign-in button and the RO, RU or EN language choice",
    ),
    img: "/redesign/works/iq-arena.jpg",
    w: 1098,
    h: 685,
    bg: "#101014",
    fg: "#f5f1e6",
    accent: "#fbbf24",
    dark: true,
    phone: true,
  },
  "balloons-breeze": {
    name: "Balloons Breeze",
    href: "https://balloonsbreeze.md",
    type: L("Web & brand de eveniment", "Веб и бренд события", "Web & event brand"),
    status: "public",
    desc: L(
      "Site imersiv pentru un studio de aerodesign: scenă interactivă cu baloane, servicii și cerere rapidă de ofertă.",
      "Иммерсивный сайт студии аэродизайна: интерактивная сцена с шарами, услуги и быстрый запрос сметы.",
      "An immersive site for a balloon-design studio: an interactive balloon scene, services and a fast quote request.",
    ),
    alt: L(
      "Site-ul Balloons Breeze: scenă de noapte cu baloane aprinse și titlul „Hundreds of details. One goal.”",
      "Сайт Balloons Breeze: ночная сцена со светящимися шарами и заголовком «Hundreds of details. One goal.»",
      "The Balloons Breeze site: a night scene with glowing balloons and the heading “Hundreds of details. One goal.”",
    ),
    img: "/redesign/works/balloons-breeze.jpg",
    w: 1098,
    h: 457,
    bg: "#2a0d16",
    fg: "#f7ece4",
    accent: "#d9a441",
    dark: true,
  },
  statistic: {
    name: "Statistic",
    href: null,
    type: L("SaaS privat", "Приватный SaaS", "Private SaaS"),
    status: "private",
    desc: L(
      "Instrument propriu de web-analytics: vizualizări, sesiuni, click-uri și evoluție în timp, cu accent pe SEO.",
      "Собственный инструмент веб-аналитики: просмотры, сессии, клики и динамика во времени, с упором на SEO.",
      "Our own web-analytics tool: views, sessions, clicks and trends over time, with a focus on SEO.",
    ),
    alt: L(
      "Panoul Statistic: vizualizări, sesiuni, click-uri și durata medie a vizitei pentru un site, cu codul de urmărire",
      "Панель Statistic: просмотры, сессии, клики и средняя длительность визита для сайта, с кодом отслеживания",
      "The Statistic panel: views, sessions, clicks and average visit length for a site, with the tracking code",
    ),
    img: "/redesign/works/statistic.jpg",
    w: 1098,
    h: 489,
    bg: "#ffffff",
    fg: "#111318",
    accent: "#2f6bef",
  },
  flirt: {
    name: "FLIRT",
    href: null,
    type: TYPE_MOBILE,
    status: "soon",
    desc: L(
      "Aplicație de dating cu profiluri, potriviri și chat, cu toleranță zero pentru conținut abuziv.",
      "Приложение для знакомств с профилями, мэтчами и чатом и нулевой терпимостью к оскорбительному контенту.",
      "A dating app with profiles, matches and chat, with zero tolerance for abusive content.",
    ),
    alt: L(
      "Ecranul de creare a contului în FLIRT: email, parolă, confirmarea parolei și acordul cu termenii, pe fond întunecat",
      "Экран создания аккаунта во FLIRT: email, пароль, подтверждение пароля и согласие с условиями, на тёмном фоне",
      "The FLIRT sign-up screen: email, password, password confirmation and terms agreement, on a dark background",
    ),
    img: "/redesign/works/flirt.jpg",
    w: 1034,
    h: 423,
    bg: "#0b0b0e",
    fg: "#f6eef2",
    accent: "#ff2d78",
    dark: true,
  },
};

/** Our own Telegram bot, shown as a case on the Asistenți IA page (not a portfolio project). */
export const TBS_BOT_CASE = {
  name: "TBS Digital",
  type: L("Bot Telegram intern", "Внутренний Telegram-бот", "Internal Telegram bot"),
  desc: L(
    "Botul nostru primește cererile din formularul de pe site și le sortează pe servicii, ca echipa să le califice cu un buton.",
    "Наш бот получает заявки из формы на сайте и сортирует их по услугам, чтобы команда квалифицировала их одной кнопкой.",
    "Our bot receives requests from the site form and sorts them by service, so the team qualifies them with one button.",
  ),
  rows: [
    {
      c1: "#ffad5c",
      c2: "#d4600a",
      title: L("Cerere din formular", "Заявка из формы", "Request from the form"),
      text: L("Magazin online", "Интернет-магазин", "Online store"),
      tag: L("E-commerce", "E-commerce", "E-commerce"),
    },
    {
      c1: "#3fbf8a",
      c2: "#0b5e40",
      title: L("Cerere din formular", "Заявка из формы", "Request from the form"),
      text: L("Date copiate manual", "Данные копируются вручную", "Data copied by hand"),
      tag: L("Automatizare", "Автоматизация", "Automation"),
    },
    {
      c1: "#3a3f4b",
      c2: "#0d0f13",
      title: L("Cerere din formular", "Заявка из формы", "Request from the form"),
      text: L("Idee de aplicație", "Идея приложения", "App idea"),
      tag: L("Produs digital", "Цифровой продукт", "Digital product"),
    },
  ],
};

/* ---------- The five pages ---------- */
export const SERVICE_PAGES: Record<ServicePageSlug, ServiceCopy> = {
  "produs-digital": {
    slug: "produs-digital",
    tone: "ink",
    stage: "mvp",
    priceServiceId: "site",
    name: L("Produs digital", "Цифровой продукт", "Digital product"),
    title: L(
      "Creare {site-uri}, aplicații și MVP",
      "Создание сайтов, приложений и MVP",
      "Websites, apps and MVPs",
    ),
    lede: L(
      "Testează ideea înainte să construiești tot produsul.",
      "Проверьте идею, прежде чем строить весь продукт.",
      "Test the idea before you build the whole product.",
    ),
    stageLabel: L(
      "Ilustrație: un produs care crește de la schiță la prototip și apoi la prima versiune, gata de test cu primii utilizatori",
      "Иллюстрация: продукт растёт от эскиза к прототипу, а затем к первой версии, готовой к тесту с первыми пользователями",
      "Illustration: a product growing from a sketch to a prototype and then to a first version, ready to test with its first users",
    ),
    offersTitle: L(
      "Doar ce trebuie pentru un test real.",
      "Только то, что нужно для реального теста.",
      "Only what a real test needs.",
    ),
    offers: [
      {
        glyph: "idea",
        title: L("Ideea", "Идея", "The idea"),
        text: L(
          "Clarificăm problema, publicul și la ce trebuie să răspundă prima versiune.",
          "Уточняем задачу, аудиторию и то, на какой вопрос должна ответить первая версия.",
          "We pin down the problem, the audience and the question the first version must answer.",
        ),
      },
      {
        glyph: "target",
        title: L("MVP concentrat", "Сфокусированный MVP", "A focused MVP"),
        text: L(
          "Doar ce e necesar pentru un test real; restul poate aștepta.",
          "Только необходимое для реального теста; остальное подождёт.",
          "Only what a real test needs; the rest can wait.",
        ),
      },
      {
        glyph: "next",
        title: L("Pasul următor", "Следующий шаг", "The next step"),
        text: L(
          "După feedback decidem împreună ce extindem și ce lăsăm.",
          "После обратной связи вместе решаем, что развивать, а что оставить.",
          "After the feedback we decide together what to grow and what to drop.",
        ),
      },
    ],
    projectsTitle: L(
      "Ce am construit pornind de la o primă versiune.",
      "Что мы построили, начав с первой версии.",
      "What we built starting from a first version.",
    ),
    projects: [
      { kind: "project", id: "bizcheck", span: 7 },
      { kind: "project", id: "iq-arena", span: 5 },
      { kind: "project", id: "docusafe", span: 4 },
      { kind: "project", id: "statistic", span: 4 },
      { kind: "project", id: "flirt", span: 4 },
    ],
    steps: [
      {
        title: L("Definim ideea de testat", "Определяем, что проверяем", "We define what to test"),
        text: L(
          "Stabilim ce verificăm întâi și cine e primul utilizator.",
          "Решаем, что проверяем первым и кто первый пользователь.",
          "We settle what to check first and who the first user is.",
        ),
      },
      {
        title: L("Construim MVP-ul", "Строим MVP", "We build the MVP"),
        text: L(
          "Doar funcțiile esențiale, ca testul să fie real și rapid.",
          "Только ключевые функции, чтобы тест был реальным и быстрым.",
          "Only the essential features, so the test is real and fast.",
        ),
      },
      {
        title: L("Lansăm și ascultăm", "Запускаем и слушаем", "We launch and listen"),
        text: L(
          "Urmărim cum îl folosesc oamenii și alegem împreună pasul următor.",
          "Смотрим, как им пользуются люди, и вместе выбираем следующий шаг.",
          "We watch how people use it and choose the next step together.",
        ),
      },
    ],
    ctaTitle: L(
      "Spune-ne ideea pe care vrei s-o testezi.",
      "Расскажите, какую идею хотите проверить.",
      "Tell us the idea you want to test.",
    ),
    ctaLede: L(
      "Primești planul primei versiuni și prețul în cel mult o zi lucrătoare.",
      "План первой версии и цену вы получите не позже чем через один рабочий день.",
      "You get the plan for the first version and the price within one working day.",
    ),
  },

  "e-commerce": {
    slug: "e-commerce",
    tone: "orange",
    stage: "shop",
    priceServiceId: "shop",
    name: L("E-commerce", "E-commerce", "E-commerce"),
    title: L(
      "Magazin online pentru produse, rapoarte și acces digital",
      "Интернет-магазин для товаров, отчётов и цифрового доступа",
      "An online store for products, reports and digital access",
    ),
    lede: L(
      "Vinde online fără un magazin complicat. Trei pași, fără nimic în plus între decizie și livrare.",
      "Продавайте онлайн без сложного магазина. Три шага — и ничего лишнего между решением и доставкой.",
      "Sell online without a complicated store. Three steps, nothing extra between the decision and the delivery.",
    ),
    stageLabel: L(
      "Ilustrație: un telefon cu un checkout în trei pași, Ofertă, Plată și Acces; după plată apare comanda în panoul de admin și crește graficul vânzărilor",
      "Иллюстрация: телефон с оформлением заказа в три шага — Товар, Оплата и Доступ; после оплаты заказ появляется в админ-панели, а график продаж растёт",
      "Illustration: a phone with a three-step checkout, Offer, Payment and Access; after payment the order shows up in the admin panel and the sales chart grows",
    ),
    offersTitle: L(
      "Tot ce e între decizie și livrare.",
      "Всё, что между решением и доставкой.",
      "Everything between the decision and the delivery.",
    ),
    offers: [
      {
        glyph: "card",
        title: L("Checkout și plăți", "Оформление и оплата", "Checkout and payments"),
        text: L(
          "Un pas de plată scurt, cu metodele potrivite pieței tale.",
          "Короткий шаг оплаты со способами, привычными вашему рынку.",
          "A short payment step, with the methods your market uses.",
        ),
      },
      {
        glyph: "box",
        title: L("Livrare și acces digital", "Доставка и цифровой доступ", "Delivery and digital access"),
        text: L(
          "După plată, clientul primește automat produsul, raportul sau accesul.",
          "После оплаты клиент автоматически получает товар, отчёт или доступ.",
          "After payment the customer automatically gets the product, the report or the access.",
        ),
      },
      {
        glyph: "chart",
        title: L(
          "Raportare și gestionare produse",
          "Отчёты и управление товарами",
          "Reporting and product management",
        ),
        text: L(
          "Un panou pentru produse, comenzi și rapoarte de vânzări.",
          "Одна панель для товаров, заказов и отчётов о продажах.",
          "One panel for products, orders and sales reports.",
        ),
      },
    ],
    projectsTitle: L("Un proiect apropiat.", "Близкий проект.", "A close project."),
    projectsLede: L(
      "BizCheck livrează automat un raport PDF detaliat la finalul testului: aceeași logică de acces digital pe care o construim într-un magazin.",
      "BizCheck автоматически выдаёт подробный PDF-отчёт в конце теста — та же логика цифрового доступа, которую мы строим в магазине.",
      "BizCheck automatically delivers a detailed PDF report at the end of the test: the same digital-access logic we build into a store.",
    ),
    projects: [{ kind: "project", id: "bizcheck", span: 12 }],
    steps: [
      {
        title: L("Ne spui ce vinzi", "Вы рассказываете, что продаёте", "You tell us what you sell"),
        text: L(
          "Prin formular, la office@tbs.md sau la telefon. Câteva rânduri sunt de ajuns.",
          "Через форму, на office@tbs.md или по телефону. Достаточно пары строк.",
          "Through the form, at office@tbs.md or by phone. A few lines are enough.",
        ),
      },
      {
        title: L("Primești planul și prețul", "Вы получаете план и цену", "You get the plan and the price"),
        text: L(
          "În cel mult o zi lucrătoare: ce construim întâi și cât costă.",
          "Не позже чем через рабочий день: что строим первым и сколько это стоит.",
          "Within one working day: what we build first and what it costs.",
        ),
      },
      {
        title: L("Lansezi și crești", "Запускаетесь и растёте", "You launch and grow"),
        text: L(
          "Începi cu un magazin mic și extinzi doar ce vinde, cu aceeași echipă.",
          "Начинаете с небольшого магазина и расширяете только то, что продаётся, с той же командой.",
          "You start with a small store and grow only what sells, with the same team.",
        ),
      },
    ],
    ctaTitle: L(
      "Spune-ne ce vrei să vinzi online.",
      "Расскажите, что хотите продавать онлайн.",
      "Tell us what you want to sell online.",
    ),
    ctaLede: L(
      "Primești planul magazinului și prețul în cel mult o zi lucrătoare.",
      "План магазина и цену вы получите не позже чем через один рабочий день.",
      "You get the store plan and the price within one working day.",
    ),
  },

  "automatizare-api": {
    slug: "automatizare-api",
    tone: "green",
    stage: "flow",
    priceServiceId: "automation",
    name: L("Automatizare & API", "Автоматизация и API", "Automation & API"),
    title: L(
      "Automatizare procese, CRM și integrări API",
      "Автоматизация процессов, CRM и API-интеграции",
      "Process automation, CRM and API integrations",
    ),
    lede: L(
      "Pentru afaceri care pierd timp cu date copiate manual dintr-un sistem în altul.",
      "Для бизнеса, который теряет время, вручную перенося данные из одной системы в другую.",
      "For businesses that lose time copying data by hand from one system to another.",
    ),
    stageLabel: L(
      "Ilustrație: impulsuri de date circulă între formularul de pe site, CRM, ERP, plăți și un panou de flux, prin reguli și integrări",
      "Иллюстрация: импульсы данных проходят между формой на сайте, CRM, ERP, платежами и панелью потока через правила и интеграции",
      "Illustration: data pulses travel between the site form, the CRM, the ERP, payments and a flow panel, through rules and integrations",
    ),
    offersTitle: L(
      "Conectăm sistemele pe care le folosești deja.",
      "Соединяем системы, которыми вы уже пользуетесь.",
      "We connect the systems you already use.",
    ),
    offers: [
      {
        glyph: "search",
        title: L("Audit de proces", "Аудит процесса", "Process audit"),
        text: L(
          "Găsim unde se pierd timpul și informația.",
          "Находим, где теряются время и информация.",
          "We find where time and information get lost.",
        ),
      },
      {
        glyph: "plug",
        title: L("Integrări sigure", "Надёжные интеграции", "Secure integrations"),
        text: L(
          "CRM, ERP, plăți și date, conectate corect.",
          "CRM, ERP, платежи и данные, связанные правильно.",
          "CRM, ERP, payments and data, connected properly.",
        ),
      },
      {
        glyph: "flow",
        title: L("Fluxuri vizibile", "Прозрачные потоки", "Visible flows"),
        text: L(
          "Automatizări și panouri ușor de urmărit de toată echipa.",
          "Автоматизации и панели, за которыми легко следить всей команде.",
          "Automations and dashboards the whole team can follow.",
        ),
      },
    ],
    projectsTitle: L(
      "Sisteme interne pe care le-am construit.",
      "Внутренние системы, которые мы построили.",
      "Internal systems we have built.",
    ),
    projects: [
      { kind: "project", id: "crowe-portal", span: 12 },
      { kind: "project", id: "docusafe", span: 6 },
      { kind: "project", id: "statistic", span: 6 },
    ],
    steps: [
      {
        title: L("Cartografiem procesul actual", "Описываем текущий процесс", "We map the current process"),
        text: L(
          "Vedem pas cu pas unde se copiază date și unde se pierd cereri.",
          "Шаг за шагом смотрим, где данные копируются вручную и где теряются заявки.",
          "Step by step we see where data is copied and where requests get lost.",
        ),
      },
      {
        title: L(
          "Construim integrarea și regulile",
          "Строим интеграцию и правила",
          "We build the integration and the rules",
        ),
        text: L(
          "Conectăm sistemele și scriem regulile după care circulă datele.",
          "Соединяем системы и пишем правила, по которым движутся данные.",
          "We connect the systems and write the rules the data follows.",
        ),
      },
      {
        title: L("Testăm, măsurăm, ajustăm", "Тестируем, измеряем, настраиваем", "We test, measure, adjust"),
        text: L(
          "Pornim pe date reale, urmărim fluxul și corectăm ce încetinește.",
          "Запускаем на реальных данных, следим за потоком и исправляем то, что тормозит.",
          "We go live on real data, watch the flow and fix what slows it down.",
        ),
      },
    ],
    ctaTitle: L(
      "Descrie procesul care îți ia cel mai mult timp.",
      "Опишите процесс, который отнимает у вас больше всего времени.",
      "Describe the process that takes up most of your time.",
    ),
    ctaLede: L(
      "Primești planul integrării și prețul în cel mult o zi lucrătoare.",
      "План интеграции и цену вы получите не позже чем через один рабочий день.",
      "You get the integration plan and the price within one working day.",
    ),
  },

  "asistenti-ia": {
    slug: "asistenti-ia",
    tone: "blue",
    stage: "chat",
    priceServiceId: "ai",
    name: L("Asistenți IA", "ИИ-ассистенты", "AI assistants"),
    title: L(
      "Chat, asistenți și boți Telegram pentru cereri",
      "Чат, ассистенты и Telegram-боты для заявок",
      "Chat, assistants and Telegram bots for requests",
    ),
    lede: L(
      "Nu mai pierde cereri în mesaje. Fiecare cerere ajunge la echipă, structurată și gata de răspuns.",
      "Больше не теряйте заявки в переписке. Каждая заявка попадает к команде — структурированной и готовой к ответу.",
      "Stop losing requests in messages. Every request reaches the team, structured and ready for a reply.",
    ),
    stageLabel: L(
      "Ilustrație: un chat de tip Telegram în care botul primește o cerere din formular, propune serviciul și o califică prin butoane",
      "Иллюстрация: чат в стиле Telegram, где бот получает заявку из формы, предлагает услугу и квалифицирует её кнопками",
      "Illustration: a Telegram-style chat where the bot receives a request from the form, suggests the service and qualifies it with buttons",
    ),
    offersTitle: L(
      "Fiecare cerere ajunge unde trebuie.",
      "Каждая заявка попадает куда нужно.",
      "Every request lands where it should.",
    ),
    offers: [
      {
        glyph: "chat",
        title: L("Chat pentru clienți", "Чат для клиентов", "Chat for customers"),
        text: L(
          "Echipa răspunde live, direct din panoul de admin.",
          "Команда отвечает вживую, прямо из админ-панели.",
          "The team replies live, straight from the admin panel.",
        ),
      },
      {
        glyph: "filter",
        title: L(
          "Asistent care califică cererea",
          "Ассистент, который квалифицирует заявку",
          "An assistant that qualifies the request",
        ),
        text: L(
          "Pune întrebările, structurează cererea și o trimite echipei.",
          "Задаёт вопросы, структурирует заявку и передаёт её команде.",
          "It asks the questions, structures the request and sends it to the team.",
        ),
      },
      {
        glyph: "send",
        title: L(
          "Bot Telegram conectat la echipă",
          "Telegram-бот, связанный с командой",
          "A Telegram bot wired to the team",
        ),
        text: L(
          "Fiecare cerere în chat, sortată pe servicii, gata de calificat cu butoane.",
          "Каждая заявка в чате, рассортирована по услугам и готова к квалификации кнопками.",
          "Every request in the chat, sorted by service, ready to qualify with buttons.",
        ),
      },
    ],
    projectsTitle: L("Cazuri reale.", "Реальные кейсы.", "Real cases."),
    projects: [
      {
        kind: "project",
        id: "bizcheck",
        span: 4,
        desc: L(
          "Rezultatele testelor ajung prin bot Telegram, alături de un chestionar GDPR gratuit.",
          "Результаты тестов приходят через Telegram-бот, вместе с бесплатной GDPR-анкетой.",
          "Test results arrive through a Telegram bot, alongside a free GDPR questionnaire.",
        ),
      },
      {
        kind: "project",
        id: "balloons-breeze",
        span: 4,
        desc: L(
          "Chat live pe site, la care răspunde echipa, nu un robot.",
          "Живой чат на сайте, где отвечает команда, а не робот.",
          "Live chat on the site, answered by the team, not a robot.",
        ),
      },
      { kind: "tbs-bot", span: 4 },
    ],
    steps: [
      {
        title: L(
          "Definim întrebările și limitele",
          "Определяем вопросы и границы",
          "We define the questions and the limits",
        ),
        text: L(
          "Ce întreabă asistentul, ce răspunde singur și când predă discuția unui om.",
          "Что спрашивает ассистент, на что отвечает сам и когда передаёт разговор человеку.",
          "What the assistant asks, what it answers alone and when it hands the conversation to a person.",
        ),
      },
      {
        title: L("Conectăm canalele", "Подключаем каналы", "We connect the channels"),
        text: L(
          "Site, Telegram și sistemele interne, într-un singur flux.",
          "Сайт, Telegram и внутренние системы — в одном потоке.",
          "The site, Telegram and internal systems, in a single flow.",
        ),
      },
      {
        title: L("Testăm conversații reale", "Тестируем реальные диалоги", "We test real conversations"),
        text: L(
          "Citim discuțiile, rafinăm întrebările și fluxul.",
          "Читаем переписки, уточняем вопросы и поток.",
          "We read the chats and refine the questions and the flow.",
        ),
      },
    ],
    ctaTitle: L(
      "Spune-ne de unde îți vin cererile azi.",
      "Расскажите, откуда к вам сегодня приходят заявки.",
      "Tell us where your requests come from today.",
    ),
    ctaLede: L(
      "Primești planul asistentului și prețul în cel mult o zi lucrătoare.",
      "План ассистента и цену вы получите не позже чем через один рабочий день.",
      "You get the assistant plan and the price within one working day.",
    ),
  },

  "brand-ui": {
    slug: "brand-ui",
    tone: "gold",
    stage: "board",
    priceServiceId: null,
    name: L("Brand & UI", "Бренд и UI", "Brand & UI"),
    othersMeta: L("Poziționare și design UI", "Позиционирование и UI-дизайн", "Positioning and UI design"),
    title: L(
      "Brand și design UI pentru {site-uri} și aplicații",
      "Бренд и UI-дизайн для сайтов и приложений",
      "Brand and UI design for websites and apps",
    ),
    lede: L(
      "Clienții trebuie să înțeleagă din prima ce oferi.",
      "Клиенты должны с первого взгляда понять, что вы предлагаете.",
      "Customers should get what you offer at first glance.",
    ),
    stageLabel: L(
      "Ilustrație: o planșă de design system care se asamblează din tipografie, culori, componente, raze și un ecran de exemplu",
      "Иллюстрация: доска дизайн-системы, которая собирается из типографики, цветов, компонентов, радиусов и примера экрана",
      "Illustration: a design-system board assembling itself from typography, colours, components, radii and a sample screen",
    ),
    offersTitle: L("Clar din prima privire.", "Понятно с первого взгляда.", "Clear at first glance."),
    offers: [
      {
        glyph: "compass",
        title: L("Poziționare", "Позиционирование", "Positioning"),
        text: L(
          "Un mesaj și un diferențiator clare.",
          "Чёткое сообщение и понятное отличие.",
          "A clear message and a clear differentiator.",
        ),
      },
      {
        glyph: "grid",
        title: L("Design system", "Дизайн-система", "Design system"),
        text: L(
          "Componente consecvente, care cresc odată cu produsul.",
          "Последовательные компоненты, которые растут вместе с продуктом.",
          "Consistent components that grow with the product.",
        ),
      },
      {
        glyph: "spark",
        title: L("UI premium", "Премиальный UI", "Premium UI"),
        text: L(
          "Interfețe clare, rapide și ușor de ținut minte.",
          "Понятные, быстрые и запоминающиеся интерфейсы.",
          "Interfaces that are clear, fast and easy to remember.",
        ),
      },
    ],
    projectsTitle: L(
      "Identități și interfețe pe care le-am desenat.",
      "Айдентика и интерфейсы, которые мы нарисовали.",
      "Identities and interfaces we have designed.",
    ),
    projects: [
      { kind: "project", id: "balloons-breeze", span: 12 },
      { kind: "project", id: "itara-global", span: 6 },
      { kind: "project", id: "cgam", span: 6 },
    ],
    steps: [
      {
        title: L("Stabilim direcția vizuală", "Задаём визуальное направление", "We set the visual direction"),
        text: L(
          "Pornim de la mesaj și public, apoi alegem tonul, tipografia și culorile.",
          "Начинаем с сообщения и аудитории, затем выбираем тон, шрифты и цвета.",
          "We start from the message and the audience, then choose the tone, type and colours.",
        ),
      },
      {
        title: L("Construim sistemul de design", "Строим дизайн-систему", "We build the design system"),
        text: L(
          "Componente, culori și reguli care țin interfața consecventă.",
          "Компоненты, цвета и правила, которые держат интерфейс последовательным.",
          "Components, colours and rules that keep the interface consistent.",
        ),
      },
      {
        title: L("Aplicăm și documentăm", "Применяем и документируем", "We apply and document"),
        text: L(
          "Desenăm ecranele și lăsăm echipei un ghid ușor de urmat.",
          "Рисуем экраны и оставляем команде понятное руководство.",
          "We draw the screens and leave the team an easy-to-follow guide.",
        ),
      },
    ],
    ctaTitle: L(
      "Arată-ne ce ai acum: site, logo sau doar ideea.",
      "Покажите, что у вас есть сейчас: сайт, логотип или только идея.",
      "Show us what you have now: a site, a logo or just the idea.",
    ),
    ctaLede: L(
      "Primești direcția vizuală propusă și pașii următori în cel mult o zi lucrătoare.",
      "Предложенное визуальное направление и следующие шаги вы получите не позже чем через один рабочий день.",
      "You get the proposed visual direction and the next steps within one working day.",
    ),
  },
};

/** Page order, as in the prototype's "Alte direcții" list. */
export const SERVICE_ORDER: ServicePageSlug[] = [
  "produs-digital",
  "e-commerce",
  "automatizare-api",
  "asistenti-ia",
  "brand-ui",
];

export function isServicePageSlug(value: string): value is ServicePageSlug {
  return (SERVICE_ORDER as string[]).includes(value);
}

/* ---------- Words inside the animated stages ---------- */
export const STAGE_COPY = {
  mvp: {
    url: L("produsul-tau.md", "vash-produkt.md", "your-product.md"),
    noteButton: L("butonul principal", "главная кнопка", "main button"),
    noteMenu: L("meniu", "меню", "menu"),
    noteImage: L("imagine?", "картинка?", "image?"),
    logo: L("Produs", "Продукт", "Product"),
    nav: [
      L("Comenzi", "Заказы", "Orders"),
      L("Clienți", "Клиенты", "Clients"),
      L("Rapoarte", "Отчёты", "Reports"),
      L("Setări", "Настройки", "Settings"),
    ],
    head: L("Comenzi", "Заказы", "Orders"),
    add: L("+ Adaugă", "+ Добавить", "+ Add"),
    tiles: [L("Noi", "Новые", "New"), L("În lucru", "В работе", "In progress"), L("Livrate", "Доставлены", "Delivered")],
    rows: [
      { text: L("Comanda de azi", "Заказ на сегодня", "Today's order"), tag: L("nouă", "новый", "new") },
      { text: L("Cerere de la site", "Заявка с сайта", "Request from the site"), tag: L("în lucru", "в работе", "in progress") },
      { text: L("Livrare confirmată", "Доставка подтверждена", "Delivery confirmed"), tag: L("gata", "готово", "done") },
    ],
    feedback: L("Primii utilizatori testează", "Первые пользователи тестируют", "First users are testing"),
    track: [
      { title: L("Schiță", "Эскиз", "Sketch"), sub: L("ce testăm", "что проверяем", "what we test") },
      { title: L("Prototip", "Прототип", "Prototype"), sub: L("cum arată", "как выглядит", "how it looks") },
      { title: L("Prima versiune", "Первая версия", "First version"), sub: L("gata de test", "готова к тесту", "ready to test") },
    ],
  },
  shop: {
    products: L("Produse", "Товары", "Products"),
    productList: [
      L("Raport complet", "Полный отчёт", "Full report"),
      L("Acces în cont", "Доступ в аккаунте", "Account access"),
      L("Șablon PDF", "PDF-шаблон", "PDF template"),
    ],
    sales: L("Vânzări, 7 zile", "Продажи, 7 дней", "Sales, 7 days"),
    steps: [L("Ofertă", "Товар", "Offer"), L("Plată", "Оплата", "Payment"), L("Acces", "Доступ", "Access")],
    productName: L("Raport complet", "Полный отчёт", "Full report"),
    productMeta: L("Acces digital, imediat după plată", "Цифровой доступ сразу после оплаты", "Digital access, right after payment"),
    features: [
      L("Descărcare PDF", "Скачивание PDF", "PDF download"),
      L("Acces în contul tău", "Доступ в вашем аккаунте", "Access in your account"),
      L("Factură pe email", "Счёт на email", "Invoice by email"),
    ],
    buy: L("Cumpără", "Купить", "Buy"),
    payTitle: L("Plată", "Оплата", "Payment"),
    methods: [
      L("Card bancar", "Банковская карта", "Bank card"),
      L("Transfer", "Перевод", "Transfer"),
      L("Portofel mobil", "Мобильный кошелёк", "Mobile wallet"),
    ],
    pay: L("Plătește", "Оплатить", "Pay"),
    paidTitle: L("Plata e confirmată", "Оплата подтверждена", "Payment confirmed"),
    paidMeta: L(
      "Raportul e în contul tău și pe email.",
      "Отчёт в вашем аккаунте и на email.",
      "The report is in your account and in your inbox.",
    ),
    download: L("Descarcă PDF", "Скачать PDF", "Download PDF"),
    openAccount: L("Deschide contul", "Открыть аккаунт", "Open account"),
    admin: L("Panou admin", "Админ-панель", "Admin panel"),
    newOrder: L("Comandă nouă", "Новый заказ", "New order"),
    orderMeta: L("Raport complet · plătită · acum", "Полный отчёт · оплачен · сейчас", "Full report · paid · now"),
  },
  flow: {
    nodes: {
      form: L("Formular site", "Форма на сайте", "Site form"),
      erp: L("ERP", "ERP", "ERP"),
      crm: L("CRM", "CRM", "CRM"),
      pay: L("Plăți", "Платежи", "Payments"),
    },
    idle: L("în așteptare", "ожидание", "waiting"),
    hits: {
      form: L("Cerere primită", "Заявка получена", "Request received"),
      crm: L("Client adăugat", "Клиент добавлен", "Client added"),
      erp: L("Factură generată", "Счёт создан", "Invoice issued"),
      pay: L("Plată confirmată", "Платёж принят", "Payment received"),
    },
    hub: L("Reguli și integrări", "Правила и интеграции", "Rules and integrations"),
    panel: L("Panou de flux", "Панель потока", "Flow panel"),
    waiting: L("În așteptare", "Ожидание", "Waiting"),
    synced: L("Totul sincronizat", "Всё синхронизировано", "All in sync"),
  },
  chat: {
    channels: L("Canale", "Каналы", "Channels"),
    channelList: [
      L("Formular site", "Форма на сайте", "Site form"),
      L("Chat pe site", "Чат на сайте", "Site chat"),
      L("Telegram", "Telegram", "Telegram"),
    ],
    botName: L("TBS Cereri", "TBS Заявки", "TBS Requests"),
    bot: L("bot", "бот", "bot"),
    newRequest: L("Cerere nouă din formular", "Новая заявка из формы", "New request from the form"),
    quote: L(
      "„Vreau un magazin online pentru produsele mele.”",
      "«Хочу интернет-магазин для своих товаров.»",
      "“I want an online store for my products.”",
    ),
    when: L("Site · acum", "Сайт · сейчас", "Site · now"),
    proposedBefore: L("Serviciu propus: ", "Предлагаемая услуга: ", "Suggested service: "),
    proposedService: L("E-commerce", "E-commerce", "E-commerce"),
    proposedAfter: L(". Confirmi?", ". Подтверждаете?", ". Confirm?"),
    otherService: L("Alt serviciu", "Другая услуга", "Another service"),
    replyWhen: L("Când răspundem?", "Когда ответить?", "When do we reply?"),
    today: L("Azi", "Сегодня", "Today"),
    tomorrow: L("Mâine", "Завтра", "Tomorrow"),
    qualified: L("Cerere calificată", "Заявка квалифицирована", "Qualified request"),
    service: L("Serviciu", "Услуга", "Service"),
    reply: L("Răspuns", "Ответ", "Reply"),
    status: L("Status", "Статус", "Status"),
    sent: L("Trimisă echipei", "Отправлена команде", "Sent to the team"),
    input: L("Mesaj", "Сообщение", "Message"),
    byService: L("Pe servicii", "По услугам", "By service"),
    services: [
      L("Produs digital", "Цифровой продукт", "Digital product"),
      L("E-commerce", "E-commerce", "E-commerce"),
      L("Automatizare", "Автоматизация", "Automation"),
      L("Asistenți IA", "ИИ-ассистенты", "AI assistants"),
    ],
  },
  board: {
    type: L("Tipografie", "Типографика", "Typography"),
    heading: L("Titlu", "Заголовок", "Heading"),
    body: L("Text de bază", "Основной текст", "Body text"),
    colors: L("Culori", "Цвета", "Colours"),
    components: L("Componente", "Компоненты", "Components"),
    primary: L("Cere ofertă", "Заявка", "Get a quote"),
    secondary: L("Detalii", "Детали", "Details"),
    active: L("Activ", "Активно", "Active"),
    fresh: L("Nou", "Новое", "New"),
    radius: L("Raze și spațiu", "Радиусы и отступы", "Radii and spacing"),
    brand: L("Brand", "Бренд", "Brand"),
    hero: L("Clar din prima privire", "Понятно с первого взгляда", "Clear at first glance"),
    start: L("Începe", "Начать", "Start"),
  },
};
