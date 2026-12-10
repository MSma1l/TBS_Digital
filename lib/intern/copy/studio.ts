import type { LocalizedText } from "@/lib/i18n/content";
import type { InternSlug } from "@/lib/intern/products";

/**
 * Copy of the /intern studio page (Think & Build Studio). Romanian is verbatim from the
 * approved design; ru/en are translations. Product names are proper nouns and are not here
 * (lib/intern/products.ts).
 */
export const studioCopy = {
  meta: {
    title: {
      ro: "Think & Build Studio — Software care se simte bine în mână",
      ru: "Think & Build Studio — софт, который удобно лежит в руке",
      en: "Think & Build Studio — Software that feels good in the hand",
    },
    description: {
      ro: "Produsele noastre interne: Crowe Portal, Imobiliar, Soft Security, IQ-Arena, Ultimul Loc și Atelier. Aceeași grijă, pentru proiectul tău.",
      ru: "Наши собственные продукты: Crowe Portal, Imobiliar, Soft Security, IQ-Arena, Ultimul Loc и Atelier. Та же забота — для вашего проекта.",
      en: "Our in-house products: Crowe Portal, Imobiliar, Soft Security, IQ-Arena, Ultimul Loc and Atelier. The same care, for your project.",
    },
  },
  header: {
    home: { ro: "Think & Build Studio — acasă", ru: "Think & Build Studio — главная", en: "Think & Build Studio — home" },
    cta: { ro: "Discută un proiect", ru: "Обсудить проект", en: "Discuss a project" },
    chipsLabel: { ro: "Produsele noastre", ru: "Наши продукты", en: "Our products" },
  },
  hero: {
    title: {
      ro: "Software care se simte bine în mână.",
      ru: "Софт, который удобно лежит в руке.",
      en: "Software that feels good in the hand.",
    },
    primary: { ro: "Vezi produsele", ru: "Смотреть продукты", en: "See the products" },
    secondary: { ro: "Servicii pentru clienți", ru: "Услуги для клиентов", en: "Services for clients" },
  },
  shelf: {
    label: { ro: "Raftul nostru", ru: "Наша полка", en: "Our shelf" },
    count: { ro: "6 produse", ru: "6 продуктов", en: "6 products" },
  },
  showcase: {
    title: { ro: "Produse Interne", ru: "Собственные продукты", en: "In-house Products" },
  },
  features: {
    title: {
      ro: "Pentru cei atenți la detalii.",
      ru: "Для тех, кто внимателен к деталям.",
      en: "For those who notice the details.",
    },
    items: [
      {
        id: "languages",
        title: { ro: "Trei limbi", ru: "Три языка", en: "Three languages" },
        text: {
          ro: "Română, rusă și engleză — din prima zi, nu adăugate la final.",
          ru: "Румынский, русский и английский — с первого дня, а не добавлены в конце.",
          en: "Romanian, Russian and English — from day one, not bolted on at the end.",
        },
      },
      {
        id: "platforms",
        title: { ro: "Web, mobil, desktop", ru: "Веб, мобильные, десктоп", en: "Web, mobile, desktop" },
        text: {
          ro: "Același produs pe telefon, laptop de 14″ și monitor de 27″.",
          ru: "Один и тот же продукт на телефоне, 14″ ноутбуке и 27″ мониторе.",
          en: "The same product on a phone, a 14″ laptop and a 27″ monitor.",
        },
      },
      {
        id: "ai",
        title: { ro: "AI pe datele tale", ru: "ИИ на ваших данных", en: "AI on your data" },
        text: {
          ro: "Modele locale (RAG) care nu trimit documentele firmei în afară.",
          ru: "Локальные модели (RAG), которые не отправляют документы компании наружу.",
          en: "Local models (RAG) that never send the company's documents outside.",
        },
      },
      {
        id: "servers",
        title: { ro: "Serverele tale", ru: "Ваши серверы", en: "Your servers" },
        text: {
          ro: "Găzduim pe domeniul și infrastructura clientului, dacă așa vrea.",
          ru: "Размещаем на домене и инфраструктуре клиента, если он так хочет.",
          en: "We host on the client's own domain and infrastructure, if they prefer.",
        },
      },
      {
        id: "gdpr",
        title: { ro: "GDPR din construcție", ru: "GDPR с самого начала", en: "GDPR by design" },
        text: {
          ro: "Lucrăm alături de juriști care fac audit de protecția datelor.",
          ru: "Работаем вместе с юристами, которые проводят аудит защиты данных.",
          en: "We work alongside lawyers who audit data protection.",
        },
      },
      {
        id: "telegram",
        title: { ro: "Boți Telegram", ru: "Telegram-боты", en: "Telegram bots" },
        text: {
          ro: "Rapoarte și notificări acolo unde echipa deja scrie.",
          ru: "Отчёты и уведомления там, где команда уже переписывается.",
          en: "Reports and notifications where the team already talks.",
        },
      },
    ],
  },
  services: {
    title: {
      ro: "Aceeași grijă, pentru proiectul tău.",
      ru: "Та же забота — для вашего проекта.",
      en: "The same care, for your project.",
    },
    items: [
      {
        id: "ai-automation",
        href: "/servicii/automatizare-api",
        title: { ro: "Automatizări cu AI", ru: "Автоматизация с ИИ", en: "AI automations" },
        text: { ro: "Procese care merg singure", ru: "Процессы, которые идут сами", en: "Processes that run themselves" },
      },
      {
        id: "landing",
        href: "/servicii/produs-digital",
        title: { ro: "Landing pages", ru: "Лендинги", en: "Landing pages" },
        text: { ro: "Site-uri rapide și curate", ru: "Быстрые и чистые сайты", en: "Fast, clean websites" },
      },
      {
        id: "crm",
        href: "/servicii/produs-digital",
        title: { ro: "CRM pe măsură", ru: "CRM под вас", en: "Custom CRM" },
        text: { ro: "Clienți, vânzări, evidență", ru: "Клиенты, продажи, учёт", en: "Clients, sales, records" },
      },
      {
        id: "telegram",
        href: "/servicii/automatizare-api",
        title: { ro: "Boți și mini-app Telegram", ru: "Боты и мини-приложения Telegram", en: "Telegram bots & mini-apps" },
        text: { ro: "Acolo unde echipa scrie", ru: "Там, где пишет команда", en: "Where the team already writes" },
      },
      {
        id: "mobile",
        href: "/servicii/produs-digital",
        title: { ro: "Aplicații iOS / Android", ru: "Приложения iOS / Android", en: "iOS / Android apps" },
        text: { ro: "O aplicație, două platforme", ru: "Одно приложение, две платформы", en: "One app, two platforms" },
      },
      {
        id: "ecommerce",
        href: "/servicii/e-commerce",
        title: { ro: "E-commerce", ru: "E-commerce", en: "E-commerce" },
        text: { ro: "Magazine care vând", ru: "Магазины, которые продают", en: "Shops that sell" },
      },
      {
        id: "desktop",
        href: "/servicii/produs-digital",
        title: { ro: "Aplicații desktop", ru: "Десктоп-приложения", en: "Desktop apps" },
        text: { ro: "Windows, macOS, Linux", ru: "Windows, macOS, Linux", en: "Windows, macOS, Linux" },
      },
      {
        id: "rag",
        href: "/servicii/asistenti-ia",
        title: { ro: "AI local (RAG)", ru: "Локальный ИИ (RAG)", en: "Local AI (RAG)" },
        text: { ro: "Pe datele și serverele tale", ru: "На ваших данных и серверах", en: "On your data and servers" },
      },
    ],
  },
  contact: {
    title: { ro: "Contactează-ne", ru: "Свяжитесь с нами", en: "Contact us" },
    follow: { ro: "Urmărește", ru: "Подписаться", en: "Follow" },
    phone: { ro: "Telefon", ru: "Телефон", en: "Phone" },
    email: { ro: "Email", ru: "Email", en: "Email" },
  },
  footer: {
    productsLabel: { ro: "Produse", ru: "Продукты", en: "Products" },
    studio: { ro: "Studio", ru: "Studio", en: "Studio" },
  },
} as const;

/** The six showcase cards: the kicker under the name, the headline and the call to action. */
export const studioShowcase: Record<
  InternSlug,
  { kicker: LocalizedText; headline: LocalizedText; cta: LocalizedText }
> = {
  "crowe-portal": {
    kicker: { ro: "Ecosistemul firmei", ru: "Экосистема компании", en: "The firm's ecosystem" },
    headline: {
      ro: "Toată firma, într-un singur loc.",
      ru: "Вся компания — в одном месте.",
      en: "The whole firm, in one place.",
    },
    cta: { ro: "Descoperă Portal", ru: "Открыть Portal", en: "Discover Portal" },
  },
  imobiliar: {
    kicker: { ro: "Platformă imobiliară", ru: "Платформа недвижимости", en: "Real-estate platform" },
    headline: {
      ro: "Locuința cu 3D vizualizare.",
      ru: "Жильё с 3D-визуализацией.",
      en: "Homes with 3D visualisation.",
    },
    cta: { ro: "Descoperă Imobiliar", ru: "Открыть Imobiliar", en: "Discover Imobiliar" },
  },
  "soft-security": {
    kicker: { ro: "Inventar și monitorizare IT", ru: "Инвентаризация и мониторинг IT", en: "IT inventory and monitoring" },
    headline: {
      ro: "Fiecare calculator, pe o singură hartă.",
      ru: "Каждый компьютер — на одной карте.",
      en: "Every computer, on a single map.",
    },
    cta: { ro: "Descoperă Soft Security", ru: "Открыть Soft Security", en: "Discover Soft Security" },
  },
  atelier: {
    kicker: { ro: "Spațiu de lucru AI · macOS", ru: "Рабочее пространство ИИ · macOS", en: "AI workspace · macOS" },
    headline: {
      ro: "Conturile tale. Modelele tale. Pe Mac\u2011ul tău.",
      ru: "Твои аккаунты. Твои модели. На твоём Mac.",
      en: "Your accounts. Your models. On your Mac.",
    },
    cta: { ro: "Descoperă Atelier", ru: "Открыть Atelier", en: "Discover Atelier" },
  },
  "iq-arena": {
    kicker: { ro: "Joc de cunoștințe · RO / RU", ru: "Игра на знания · RO / RU", en: "Trivia game · RO / RU" },
    headline: {
      ro: "Strânge prietenii la o masă.",
      ru: "Собери друзей за одним столом.",
      en: "Gather your friends around a table.",
    },
    cta: { ro: "Intră în arenă", ru: "Войти на арену", en: "Enter the arena" },
  },
  "ultimul-loc": {
    kicker: { ro: "Joc de petrecere · 3–16 jucători", ru: "Игра для вечеринки · 3–16 игроков", en: "Party game · 3–16 players" },
    headline: {
      ro: "Convinge-i că meriți un loc.",
      ru: "Убеди их, что ты заслуживаешь места.",
      en: "Convince them you deserve a place.",
    },
    cta: { ro: "Intră în buncăr", ru: "Войти в бункер", en: "Enter the bunker" },
  },
};

/** The UI text inside the showcase mock-ups (board, listings, device map, AI chat). */
export const studioMocks = {
  crowe: {
    nav: [
      { ro: "Tablou de bord", ru: "Панель", en: "Dashboard" },
      { ro: "Lucru", ru: "Работа", en: "Work" },
      { ro: "Clienți", ru: "Клиенты", en: "Clients" },
      { ro: "Vânzări", ru: "Продажи", en: "Sales" },
      { ro: "Bibliotecă", ru: "Библиотека", en: "Library" },
      { ro: "Comunicare", ru: "Коммуникация", en: "Communication" },
    ],
    board: { ro: "Sarcini · GDPR", ru: "Задачи · GDPR", en: "Tasks · GDPR" },
    newProject: { ro: "+ Proiect nou", ru: "+ Новый проект", en: "+ New project" },
    inWork: { ro: "În lucru", ru: "В работе", en: "In progress" },
    review: { ro: "La verificare", ru: "На проверке", en: "In review" },
    sent: { ro: "Trimis clientului", ru: "Отправлено клиенту", en: "Sent to client" },
    canClose: { ro: "Se poate cere închiderea", ru: "Можно запросить закрытие", en: "Ready to request closing" },
  },
  imobiliar: {
    sale: { ro: "Vânzare", ru: "Продажа", en: "For sale" },
    city: { ro: "Chișinău", ru: "Кишинёв", en: "Chișinău" },
    tour: { ro: "Tur 3D", ru: "3D-тур", en: "3D tour" },
    video: { ro: "Video", ru: "Видео", en: "Video" },
    flat: { ro: "2 camere · 64 m²", ru: "2 комнаты · 64 м²", en: "2 rooms · 64 m²" },
    house: { ro: "Casă · 120 m²", ru: "Дом · 120 м²", en: "House · 120 m²" },
  },
  security: {
    devices: { ro: "Dispozitive", ru: "Устройства", en: "Devices" },
    online: { ro: "Online", ru: "Онлайн", en: "Online" },
    critical: { ro: "Critice", ru: "Критичные", en: "Critical" },
    office: { ro: "Birou 3 · Vânzări", ru: "Офис 3 · Продажи", en: "Office 3 · Sales" },
    oneCritical: { ro: "1 critic", ru: "1 критичный", en: "1 critical" },
    antivirusOff: { ro: "Antivirus oprit", ru: "Антивирус выключен", en: "Antivirus off" },
    disk: { ro: "Disc 88%", ru: "Диск 88%", en: "Disk 88%" },
  },
  atelier: {
    prompt: {
      ro: "Fă o pagină pentru brutăria „Spicul Auriu”.",
      ru: "Сделай страницу для пекарни «Spicul Auriu».",
      en: "Make a page for the “Spicul Auriu” bakery.",
    },
    before: { ro: "Creez", ru: "Создаю", en: "Creating" },
    and: { ro: "și", ru: "и", en: "and" },
    after: { ro: ", apoi pornesc serverul.", ru: ", затем запускаю сервер.", en: ", then starting the server." },
    done: {
      ro: "Pagina e gata și deschisă în browserul integrat.",
      ru: "Страница готова и открыта во встроенном браузере.",
      en: "The page is ready and open in the built-in browser.",
    },
  },
  iqArenaAlt: {
    ro: "Două ecrane IQ-Arena: autentificare și „Join a table” cu numărătoare până la Crăciun",
    ru: "Два экрана IQ-Arena: вход и «Join a table» с отсчётом до Рождества",
    en: "Two IQ-Arena screens: sign-in and “Join a table” with a Christmas countdown",
  },
  ultimulLocAlt: {
    ro: "Trei ecrane Ultimul Loc: alerta, discuția la masă și simularea în buncăr",
    ru: "Три экрана Ultimul Loc: тревога, обсуждение за столом и симуляция в бункере",
    en: "Three Ultimul Loc screens: the alert, the table discussion and the bunker simulation",
  },
  /** The phone layout shows only the first two screens, upright, as in the 390px design. */
  ultimulLocPairAlt: {
    ro: "Două ecrane Ultimul Loc: alerta și discuția la masă",
    ru: "Два экрана Ultimul Loc: тревога и обсуждение за столом",
    en: "Two Ultimul Loc screens: the alert and the table discussion",
  },
} as const;
