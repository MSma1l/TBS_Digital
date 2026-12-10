/**
 * Copy of the redesigned home page (components/redesign/home/*), in the three languages.
 *
 * Romanian is verbatim from the approved prototype; ru/en are its translations. Everything that
 * the admin owns — service prices, projects, team, partners, contacts, stats — is NOT here: it
 * comes from `useSiteContent()`. What is here is the page's own marketing copy, plus the
 * prototype's short project captions (type / status / one-line description), which the
 * helix preview needs to stay one paragraph long; a project the admin adds later falls back
 * to its own tag and description.
 */
import type { LocalizedText } from "@/lib/i18n/content";

const L = (ro: string, ru: string, en: string): LocalizedText => ({ ro, ru, en });

/* ---------- Hero + marquee ---------- */
export const HERO = {
  title: L(
    "Site-uri, aplicații și MVP cu buget mic",
    "Сайты, приложения и MVP с небольшим бюджетом",
    "Websites, apps and MVPs on a small budget",
  ),
  lede: L(
    "Pornim de la o versiune mică, o testezi cu clienți reali și crești pe rezultate. Studio din Chișinău.",
    "Начинаем с небольшой версии: вы тестируете её на реальных клиентах и растёте по результатам. Студия из Кишинёва.",
    "We start with a small version, you test it with real customers and grow on results. A studio in Chișinău.",
  ),
  ctaQuote: L("Cere ofertă", "Запросить предложение", "Get a quote"),
  ctaServices: L("Vezi serviciile", "Смотреть услуги", "See the services"),
  chipLabel: L(
    "Ilustrație: un cip pe o placă de circuit, cu impulsuri care circulă pe trasee",
    "Иллюстрация: чип на печатной плате, по дорожкам которой бегут импульсы",
    "Illustration: a chip on a circuit board, with pulses running along the traces",
  ),
  /* Shown when the admin has not set the first two stats. */
  stat1: { value: L("9 ani", "9 лет", "9 years"), label: L("de experiență aplicată", "практического опыта", "of hands-on experience") },
  stat2: {
    value: L("1 zi", "1 день", "1 day"),
    label: L(
      "plan și preț în cel mult o zi lucrătoare",
      "план и цена — не позже чем через рабочий день",
      "plan and price within one working day",
    ),
  },
};

export const MARQUEE = {
  label: L("Ce facem", "Что мы делаем", "What we do"),
  items: [
    L("Site-uri și magazine online", "Сайты и интернет-магазины", "Websites and online stores"),
    L("Aplicații mobile și web", "Мобильные и веб-приложения", "Mobile and web apps"),
    L("MVP cu buget mic", "MVP с небольшим бюджетом", "MVPs on a small budget"),
    L("CRM și automatizări", "CRM и автоматизация", "CRM and automation"),
    L("Asistenți IA și boți", "ИИ-ассистенты и боты", "AI assistants and bots"),
    L("Începe mic, crește pe rezultate", "Начни с малого, расти на результатах", "Start small, grow on results"),
  ],
  pause: L("Oprește banda", "Остановить ленту", "Pause the ticker"),
  play: L("Pornește banda", "Запустить ленту", "Play the ticker"),
};

/* ---------- Problems ---------- */
export const PROBLEMS = {
  title: L(
    "Ce pierzi când online-ul nu lucrează pentru tine.",
    "Что вы теряете, когда онлайн не работает на вас.",
    "What you lose when online isn't working for you.",
  ),
  search: {
    query: L("mobilier la comandă chișinău", "мебель на заказ кишинёв", "custom furniture chisinau"),
    other: L("Alt furnizor", "Другой поставщик", "Another supplier"),
    callNow: L("sună acum", "звонят сейчас", "calling now"),
    you: L("Afacerea ta", "Ваш бизнес", "Your business"),
  },
  budget: {
    design: L("Design", "Дизайн", "Design"),
    dev: L("Dezvoltare", "Разработка", "Development"),
    validation: L("Validare", "Проверка", "Validation"),
    note: L("Primul feedback abia aici", "Первый отзыв — только здесь", "First feedback only here"),
  },
  chat: {
    question: L("Cât costă livrarea?", "Сколько стоит доставка?", "How much is delivery?"),
    me: L("Copiez același răspuns, din nou", "Копирую тот же ответ, снова", "Copying the same answer, again"),
  },
  cards: [
    {
      title: L("Clienți care ajung la alții", "Клиенты уходят к другим", "Customers who end up elsewhere"),
      text: L(
        "Te caută online și nu te găsesc, sau site-ul nu spune clar ce oferi. Cererea ajunge la concurență.",
        "Вас ищут онлайн и не находят, или сайт не говорит ясно, что вы предлагаете. Заявка уходит конкурентам.",
        "They look for you online and don't find you, or the site doesn't say clearly what you offer. The enquiry goes to a competitor.",
      ),
    },
    {
      title: L("Buget pus pe o idee netestată", "Бюджет в непроверенную идею", "Budget sunk into an untested idea"),
      text: L(
        "Construiești tot produsul înainte să afli dacă cineva îl vrea; validarea vine abia la final.",
        "Вы строите весь продукт, прежде чем узнать, нужен ли он кому-то; проверка приходит только в конце.",
        "You build the whole product before learning whether anyone wants it; validation only comes at the end.",
      ),
    },
    {
      title: L("Ore pierdute pe muncă manuală", "Часы на ручную работу", "Hours lost to manual work"),
      text: L(
        "Tabele, date copiate dintr-un sistem în altul, aceleași răspunsuri date de zeci de ori.",
        "Таблицы, данные, перенесённые из одной системы в другую, одни и те же ответы десятки раз.",
        "Spreadsheets, data copied from one system to another, the same answers given dozens of times.",
      ),
    },
  ],
};

/* ---------- Services shelf ---------- */
export const SHELF = {
  title: L(
    "Alege ce îți trebuie: site, magazin online, aplicație sau automatizare.",
    "Выберите, что вам нужно: сайт, интернет-магазин, приложение или автоматизация.",
    "Pick what you need: a website, an online store, an app or automation.",
  ),
  head: L("Serviciile noastre", "Наши услуги", "Our services"),
  count: L("5 direcții", "5 направлений", "5 directions"),
  seeDirection: L("vezi direcția →", "смотреть →", "see the direction →"),
  /** Direction slug → the service whose admin price the card shows (none for brand-ui). */
  items: [
    {
      slug: "produs-digital",
      service: "site",
      name: L("Produs digital", "Цифровой продукт", "Digital product"),
      meta: L("Site-uri, aplicații și MVP", "Сайты, приложения и MVP", "Websites, apps and MVPs"),
    },
    {
      slug: "e-commerce",
      service: "shop",
      name: L("E-commerce", "E-commerce", "E-commerce"),
      meta: L(
        "Magazin online, plăți și acces digital",
        "Интернет-магазин, оплата и цифровой доступ",
        "Online store, payments and digital access",
      ),
    },
    {
      slug: "automatizare-api",
      service: "automation",
      name: L("Automatizare & API", "Автоматизация и API", "Automation & API"),
      meta: L("Procese, CRM și integrări", "Процессы, CRM и интеграции", "Processes, CRM and integrations"),
    },
    {
      slug: "asistenti-ia",
      service: "ai",
      name: L("Asistenți IA", "ИИ-ассистенты", "AI assistants"),
      meta: L(
        "Chat, asistenți și boți Telegram",
        "Чат, ассистенты и Telegram-боты",
        "Chat, assistants and Telegram bots",
      ),
    },
    {
      slug: "brand-ui",
      service: null,
      name: L("Brand & UI", "Бренд и UI", "Brand & UI"),
      meta: L("Poziționare și design UI", "Позиционирование и UI-дизайн", "Positioning and UI design"),
    },
  ] as const,
};

/* ---------- MVP band ---------- */
export const MVP = {
  title: L(
    "Testează ideea înainte să construiești tot produsul.",
    "Проверьте идею, прежде чем строить весь продукт.",
    "Test the idea before you build the whole product.",
  ),
  priceNote: L("pentru prima versiune", "за первую версию", "for the first version"),
  ctaQuote: L("Cere ofertă", "Запросить предложение", "Get a quote"),
  ctaDetails: L("Detalii despre MVP", "Подробнее об MVP", "More about the MVP"),
  steps: [
    {
      t: L("Ideea și publicul", "Идея и аудитория", "The idea and the audience"),
      d: L(
        "Clarificăm problema și cui îi răspunde prima versiune.",
        "Уточняем проблему и для кого первая версия.",
        "We pin down the problem and who the first version is for.",
      ),
    },
    {
      t: L("Prima versiune, gata de test", "Первая версия, готовая к тесту", "A first version, ready to test"),
      d: L("Doar ce e necesar pentru un test real.", "Только то, что нужно для реального теста.", "Only what a real test needs."),
    },
    {
      t: L("Feedback și pasul următor", "Отзывы и следующий шаг", "Feedback and the next step"),
      d: L(
        "Decidem împreună ce extindem și ce lăsăm.",
        "Вместе решаем, что расширяем, а что оставляем.",
        "We decide together what to expand and what to drop.",
      ),
    },
  ],
};

/* ---------- Works ---------- */
export const WORKS = {
  title: L("Ce am construit deja.", "Что мы уже построили.", "What we've already built."),
  prev: L("Proiectul anterior", "Предыдущий проект", "Previous project"),
  next: L("Proiectul următor", "Следующий проект", "Next project"),
  list: L("Proiecte", "Проекты", "Projects"),
  ctaSimilar: L("Vreau un proiect similar", "Хочу похожий проект", "I want a similar project"),
  ctaAll: L("Vezi toate proiectele", "Смотреть все проекты", "See all projects"),
  shotAlt: L("Captură de ecran {name}", "Скриншот {name}", "Screenshot of {name}"),
  urlPrivate: L("acces privat", "закрытый доступ", "private access"),
  urlSoon: L("în curând", "скоро", "coming soon"),
  statusPublic: L("Public", "Публичный", "Public"),
  statusPrivate: L("Privat", "Закрытый", "Private"),
};

type WorkCaption = { type: LocalizedText; status: LocalizedText; desc: LocalizedText; soon?: boolean };

/** The prototype's captions, per project id (lib/content.ts). */
export const WORK_CAPTIONS: Record<string, WorkCaption> = {
  bizcheck: {
    type: L("Platformă web", "Веб-платформа", "Web platform"),
    status: L("Public", "Публичный", "Public"),
    desc: L(
      "Platformă de autoevaluare a riscurilor pentru IMM-uri, pe metodologia Crowe: teste interactive, șabloane juridice și un raport PDF detaliat.",
      "Платформа самооценки рисков для МСБ по методологии Crowe: интерактивные тесты, юридические шаблоны и подробный PDF-отчёт.",
      "A risk self-assessment platform for SMEs on the Crowe methodology: interactive tests, legal templates and a detailed PDF report.",
    ),
  },
  "itara-global": {
    type: L("Site corporativ", "Корпоративный сайт", "Corporate website"),
    status: L("Public", "Публичный", "Public"),
    desc: L(
      "Site pentru o companie de software, cu accent pe viteză și conversie.",
      "Сайт для софтверной компании с упором на скорость и конверсию.",
      "A website for a software company, built for speed and conversion.",
    ),
  },
  docusafe: {
    type: L("Platformă SaaS · gestiune documente", "SaaS-платформа · документооборот", "SaaS platform · document management"),
    status: L("Privat", "Закрытый", "Private"),
    desc: L(
      "Stocare sigură a documentelor, editare colaborativă în browser, căutare full-text și procesare asincronă.",
      "Надёжное хранение документов, совместное редактирование в браузере, полнотекстовый поиск и асинхронная обработка.",
      "Secure document storage, collaborative editing in the browser, full-text search and asynchronous processing.",
    ),
  },
  "crowe-portal": {
    type: L("CRM privat", "Закрытая CRM", "Private CRM"),
    status: L("Privat, fără link public", "Закрытый, без публичной ссылки", "Private, no public link"),
    desc: L(
      "Portal intern de lucru pentru un client: panouri de sarcini, tichete, clienți, ședințe și rapoarte.",
      "Внутренний рабочий портал для клиента: доски задач, тикеты, клиенты, встречи и отчёты.",
      "An internal work portal for a client: task boards, tickets, clients, meetings and reports.",
    ),
  },
  cgam: {
    type: L("Platformă web", "Веб-платформа", "Web platform"),
    status: L("Public", "Публичный", "Public"),
    desc: L(
      "Platformă pentru o academie de guvernanță corporativă: ateliere, ligă gamificată, calendar și comunitate.",
      "Платформа для академии корпоративного управления: мастер-классы, игровая лига, календарь и сообщество.",
      "A platform for a corporate-governance academy: workshops, a gamified league, a calendar and a community.",
    ),
  },
  "iq-arena": {
    type: L("Aplicație mobilă", "Мобильное приложение", "Mobile app"),
    status: L("Privat", "Закрытый", "Private"),
    desc: L(
      "Companion pentru evenimentele de dezbatere CGAM: intri la masă prin cod sau QR, rolurile se atribuie automat, runda e cronometrată, iar notele juriului se agregă în timp real.",
      "Компаньон для дебатов CGAM: вход за стол по коду или QR, роли назначаются автоматически, раунд идёт по таймеру, а оценки жюри сводятся в реальном времени.",
      "A companion for CGAM debate events: join a table by code or QR, roles are assigned automatically, the round is timed and the jury's scores add up in real time.",
    ),
  },
  "balloons-breeze": {
    type: L("Web & brand de eveniment", "Веб и бренд событий", "Web & event brand"),
    status: L("Public", "Публичный", "Public"),
    desc: L(
      "Site imersiv pentru un studio de aerodesign: scenă interactivă cu baloane, servicii și cerere rapidă de ofertă.",
      "Иммерсивный сайт студии аэродизайна: интерактивная сцена с шарами, услуги и быстрый запрос сметы.",
      "An immersive site for a balloon-design studio: an interactive balloon scene, services and a fast quote request.",
    ),
  },
  statistic: {
    type: L("SaaS privat", "Закрытый SaaS", "Private SaaS"),
    status: L("Privat", "Закрытый", "Private"),
    desc: L(
      "Instrument propriu de web-analytics: vizualizări, sesiuni, click-uri și evoluție în timp, cu accent pe SEO.",
      "Собственный инструмент веб-аналитики: просмотры, сессии, клики и динамика во времени с упором на SEO.",
      "Our own web-analytics tool: views, sessions, clicks and trends over time, with a focus on SEO.",
    ),
  },
  flirt: {
    type: L("Aplicație mobilă", "Мобильное приложение", "Mobile app"),
    status: L("În curând", "Скоро", "Coming soon"),
    desc: L(
      "Aplicație de dating cu profiluri, potriviri și chat, cu toleranță zero pentru conținut abuziv.",
      "Приложение для знакомств с профилями, совпадениями и чатом и нулевой терпимостью к оскорбительному контенту.",
      "A dating app with profiles, matches and chat, with zero tolerance for abusive content.",
    ),
    soon: true,
  },
};

/* ---------- Approach bento ---------- */
export const APPROACH = {
  title: L(
    "Înțelegem ce riști când pornești ceva nou.",
    "Мы понимаем, чем вы рискуете, начиная что-то новое.",
    "We understand what you risk when you start something new.",
  ),
  idea: {
    label: L("Ideea", "Идея", "The idea"),
    title: L(
      "Pornim de la problema ta, nu de la o listă de funcții.",
      "Начинаем с вашей проблемы, а не со списка функций.",
      "We start from your problem, not from a feature list.",
    ),
  },
  /** Shared with the calculator's "Ce vrei să verifici întâi?" choices. */
  questions: [
    L("Unde pierdem clienți", "Где мы теряем клиентов", "Where we lose customers"),
    L("Ce proces merită automatizat", "Какой процесс стоит автоматизировать", "Which process is worth automating"),
    L("Dacă există cerere", "Есть ли спрос", "Whether there is demand"),
  ],
  budget: {
    label: L("Buget", "Бюджет", "Budget"),
    title: L("Buget de pornire mic și clar.", "Небольшой и понятный стартовый бюджет.", "A small, clear starting budget."),
    cta: L("Calculează prima versiune", "Рассчитать первую версию", "Price the first version"),
  },
  results: {
    label: L("Rezultate", "Результаты", "Results"),
    title: L("Dezvoltăm doar ce funcționează.", "Развиваем только то, что работает.", "We only grow what works."),
    track: [
      L("Strategie", "Стратегия", "Strategy"),
      L("Design", "Дизайн", "Design"),
      L("Dezvoltare", "Разработка", "Development"),
      L("Lansare", "Запуск", "Launch"),
    ],
  },
  continuity: {
    label: L("Continuitate", "Преемственность", "Continuity"),
    title: L(
      "Aceeași echipă, de la MVP la produs.",
      "Одна команда — от MVP до продукта.",
      "The same team, from MVP to product.",
    ),
    stages: [L("MVP", "MVP", "MVP"), L("Feedback", "Отзывы", "Feedback"), L("Produs", "Продукт", "Product")],
  },
};

/* ---------- Calculator project types (shared with the approach price list) ----------
   `service` is the admin service whose price the option shows; `fallback` is the prototype's
   price, used only when that service has no numeric price yet. */
export const PROJECT_TYPES = [
  { value: "site", service: "site", fallback: 150, label: L("Site / prezentare", "Сайт / презентация", "Website / presentation") },
  { value: "crm", service: "crm", fallback: 450, label: L("CRM la comandă", "CRM на заказ", "Custom CRM") },
  { value: "ai", service: "ai", fallback: 150, label: L("Automatizare cu AI", "Автоматизация с ИИ", "AI automation") },
  { value: "shop", service: "shop", fallback: 550, label: L("E-commerce", "E-commerce", "E-commerce") },
  { value: "app", service: "mobile", fallback: 500, label: L("Aplicație mobilă", "Мобильное приложение", "Mobile app") },
] as const;

export type ProjectTypeValue = (typeof PROJECT_TYPES)[number]["value"];

/** Order of the approach card's price list (prototype: cheapest first). */
export const PRICE_LIST_ORDER: ProjectTypeValue[] = ["site", "ai", "crm", "app", "shop"];

/* ---------- Team ---------- */
export const TEAM = {
  title: L(
    "Echipa care îți construiește produsul.",
    "Команда, которая строит ваш продукт.",
    "The team that builds your product.",
  ),
  list: L("Echipa TBS", "Команда TBS", "The TBS team"),
  prev: L("Înapoi", "Назад", "Back"),
  next: L("Înainte", "Вперёд", "Forward"),
};

/* ---------- Process ---------- */
export const PROCESS = {
  title: L("Un plan simplu, în trei pași.", "Простой план из трёх шагов.", "A simple plan, in three steps."),
  steps: [
    {
      title: L("Ne spui ideea", "Вы рассказываете идею", "You tell us the idea"),
      text: L(
        "Prin formular, la office@tbs.md sau la telefon. Câteva rânduri sunt de ajuns.",
        "Через форму, на office@tbs.md или по телефону. Достаточно нескольких строк.",
        "Through the form, at office@tbs.md or by phone. A few lines are enough.",
      ),
    },
    {
      title: L("Primești planul și prețul", "Получаете план и цену", "You get the plan and the price"),
      text: L(
        "În cel mult o zi lucrătoare: ce construim întâi și cât costă.",
        "Не позже чем через рабочий день: что строим сначала и сколько это стоит.",
        "Within one working day: what we build first and what it costs.",
      ),
    },
    {
      title: L("Lansezi și crești", "Запускаетесь и растёте", "You launch and grow"),
      text: L(
        "Începi mic și extinzi doar ce funcționează, cu aceeași echipă.",
        "Начинаете с малого и расширяете только то, что работает, с той же командой.",
        "You start small and expand only what works, with the same team.",
      ),
    },
  ],
};

/* ---------- SEO text ---------- */
export const SEO = {
  title: L(
    "Site-uri, aplicații și MVP în Chișinău, construite pas cu pas.",
    "Сайты, приложения и MVP в Кишинёве, шаг за шагом.",
    "Websites, apps and MVPs in Chișinău, built step by step.",
  ),
  p1: L(
    "Ai o afacere sau o idee și știi că online se poate mai mult: mai mulți clienți, mai puțină muncă manuală, un proces nou.",
    "У вас есть бизнес или идея, и вы знаете, что онлайн можно больше: больше клиентов, меньше ручной работы, новый процесс.",
    "You have a business or an idea and you know online can do more: more customers, less manual work, a new process.",
  ),
  p2: L(
    "Testezi prima versiune cu clienți reali și vezi ce funcționează înainte să investești mult — de la un site de prezentare la un magazin online sau un sistem intern. Planul și bugetul rămân sub control, pe baza datelor.",
    "Вы тестируете первую версию на реальных клиентах и видите, что работает, прежде чем много вкладывать, — от сайта-визитки до интернет-магазина или внутренней системы. План и бюджет остаются под контролем, на основе данных.",
    "You test the first version with real customers and see what works before investing much — from a presentation site to an online store or an internal system. The plan and the budget stay under control, driven by data.",
  ),
};

/* ---------- Calculator ---------- */
export const CALC = {
  title: L(
    "Spune ce vrei să testezi. Stabilim primul pas.",
    "Расскажите, что хотите проверить. Определим первый шаг.",
    "Tell us what you want to test. We'll set the first step.",
  ),
  legendType: L("Tip proiect", "Тип проекта", "Project type"),
  legendOptions: L("Opțiuni care contează", "Важные опции", "Options that matter"),
  legendVerify: L("Ce vrei să verifici întâi?", "Что хотите проверить сначала?", "What do you want to check first?"),
  options: [
    L("Design premium", "Премиум-дизайн", "Premium design"),
    L("Integrări & API", "Интеграции и API", "Integrations & API"),
    L("Multilingv", "Мультиязычность", "Multilingual"),
    L("SEO", "SEO", "SEO"),
  ],
  name: L("Nume și companie", "Имя и компания", "Name and company"),
  email: L("Email", "Email", "Email"),
  phone: L("Telefon", "Телефон", "Phone"),
  optional: L("(opțional)", "(необязательно)", "(optional)"),
  details: L("Adaugă orice detaliu important", "Добавьте любую важную деталь", "Add any important detail"),
  consentBefore: L("Sunt de acord cu ", "Я согласен(на) с ", "I agree to the "),
  privacy: L("Politica de confidențialitate", "Политикой конфиденциальности", "Privacy Policy"),
  and: L(" și ", " и ", " and the "),
  cookies: L("Politica de cookie-uri", "Политикой cookie", "Cookie Policy"),
  newTab: L(" (se deschide într-o filă nouă)", " (откроется в новой вкладке)", " (opens in a new tab)"),
  from: L("de la", "от", "from"),
  submit: L("Trimite cererea", "Отправить заявку", "Send the request"),
  sending: L("Se trimite…", "Отправляем…", "Sending…"),
  summaryLabel: L("Estimare", "Оценка", "Estimate"),
  summaryTitle: L("Estimare de pornire", "Стартовая оценка", "Starting estimate"),
  sumType: L("Tip proiect", "Тип проекта", "Project type"),
  sumOptions: L("Opțiuni", "Опции", "Options"),
  sumVerify: L("Verificăm întâi", "Проверяем сначала", "We check first"),
  note: L(
    "Prețul exact îl primești în plan, în cel mult o zi lucrătoare.",
    "Точную цену вы получите в плане, не позже чем через рабочий день.",
    "You get the exact price in the plan, within one working day.",
  ),
  address: {
    ro: "str. {v}, Chișinău",
    ru: "ул. {v}, Кишинёв",
    en: "{v}, Chișinău",
  } as LocalizedText,
  errName: L("Scrie numele tău și al companiei.", "Напишите своё имя и название компании.", "Write your name and your company's."),
  errEmail: L(
    "Scrie un email valid, ca să-ți putem trimite planul.",
    "Укажите корректный email, чтобы мы могли прислать план.",
    "Write a valid email so we can send you the plan.",
  ),
  errConsent: L("Bifează acordul ca să putem răspunde.", "Отметьте согласие, чтобы мы могли ответить.", "Tick the consent so we can reply."),
  fieldName: L("Numele", "Имя", "The name"),
  fieldEmail: L("Emailul", "Email", "The email"),
  fieldPhone: L("Telefonul", "Телефон", "The phone"),
  fieldDetails: L("Mesajul", "Сообщение", "The message"),
  errNetwork: L(
    "Nu am putut contacta serverul. Verifică conexiunea și încearcă din nou, sau scrie-ne la office@tbs.md.",
    "Не удалось связаться с сервером. Проверьте соединение и попробуйте снова или напишите на office@tbs.md.",
    "We couldn't reach the server. Check your connection and try again, or email office@tbs.md.",
  ),
  errRate: L(
    "Prea multe cereri într-un timp scurt. Așteaptă un minut și încearcă din nou.",
    "Слишком много заявок за короткое время. Подождите минуту и попробуйте снова.",
    "Too many requests in a short time. Wait a minute and try again.",
  ),
  errGeneric: L(
    "Cererea nu a putut fi trimisă. Încearcă din nou sau scrie-ne pe email.",
    "Заявку не удалось отправить. Попробуйте снова или напишите нам на почту.",
    "The request couldn't be sent. Try again or email us.",
  ),
  successTitle: L(
    "Mulțumim, {name}. Cererea a fost trimisă.",
    "Спасибо, {name}. Заявка отправлена.",
    "Thank you, {name}. Your request has been sent.",
  ),
  successTitlePlain: L("Mulțumim. Cererea a fost trimisă.", "Спасибо. Заявка отправлена.", "Thank you. Your request has been sent."),
  successText: L(
    "Ți-am rezumat alegerile în dreapta. Revenim cu planul și prețul în cel mult o zi lucrătoare.",
    "Ваш выбор сведён справа. Мы вернёмся с планом и ценой не позже чем через рабочий день.",
    "Your choices are summed up on the right. We'll come back with the plan and the price within one working day.",
  ),
  reset: L("Completează din nou", "Заполнить заново", "Fill in again"),
  /* Lines of the message that travels with the lead. */
  msgOptions: L("Opțiuni", "Опции", "Options"),
  msgVerify: L("Verificăm întâi", "Проверяем сначала", "Check first"),
};

/* ---------- Partners ---------- */
export const PARTNERS = {
  title: L("Parteneri de afaceri.", "Деловые партнёры.", "Business partners."),
  /** The prototype's wordmark style and caption per partner id; others show their name. */
  marks: {
    crowe: { variant: "", text: "Crowe Turcan Mikhailenko", role: L("BizCheck · Crowe Portal", "BizCheck · Crowe Portal", "BizCheck · Crowe Portal") },
    cgam: {
      variant: "wide",
      text: "CGAM",
      role: L("Business Academy · cgam.md, IQ Arena", "Business Academy · cgam.md, IQ Arena", "Business Academy · cgam.md, IQ Arena"),
    },
    "ivan-turcan": { variant: "serif", text: "Ivan Turcan", role: L("Managing Partner", "Managing Partner", "Managing Partner") },
  } as Record<string, { variant: "" | "wide" | "serif"; text: string; role: LocalizedText }>,
};
