import type { LocalizedText } from "@/lib/i18n/content";

/**
 * Copy of the Crowe Portal landing (/intern/crowe-portal) — Romanian verbatim from the design,
 * with Russian and English. Sample data inside the UI mock-ups (company names, people, amounts,
 * project codes) is deliberately NOT here: it stays as drawn in the design, in the components.
 *
 * `INTERN_FOOTER_COPY` is the contact block + footer the product landings share.
 */
const L = (ro: string, ru: string, en: string): LocalizedText => ({ ro, ru, en });

export const CROWE_COPY = {
  nav: {
    label: L("Navigație Crowe Portal", "Навигация Crowe Portal", "Crowe Portal navigation"),
    modules: L("Module", "Модули", "Modules"),
    tools: L("Unelte", "Инструменты", "Tools"),
    studio: L("Studio", "Студия", "Studio"),
  },
  cta: {
    demo: L("Cere un demo", "Запросить демо", "Request a demo"),
    seeModules: L("Vezi modulele", "Смотреть модули", "See the modules"),
  },
  hero: {
    title: L(
      "Firma ta lucrează aici. Nu în zece tabele.",
      "Ваша компания работает здесь. А не в десяти таблицах.",
      "Your firm works here. Not in ten spreadsheets.",
    ),
  },
  board: {
    label: L(
      "Exemplu: panoul de sarcini Crowe Portal",
      "Пример: доска задач Crowe Portal",
      "Example: the Crowe Portal task board",
    ),
    taskManager: L("Task Manager", "Task Manager", "Task Manager"),
    title: L("Sarcini · GDPR", "Задачи · GDPR", "Tasks · GDPR"),
    tabs: {
      legal: L("Juridic general", "Общее право", "General legal"),
      consulting: L("Consulting", "Консалтинг", "Consulting"),
      gdpr: L("GDPR", "GDPR", "GDPR"),
      accounting: L("Contabilitate", "Бухгалтерия", "Accounting"),
    },
    newProject: L("+ Proiect nou", "+ Новый проект", "+ New project"),
    columns: {
      backlog: L("Backlog", "Бэклог", "Backlog"),
      inProgress: L("În lucru", "В работе", "In progress"),
      review: L("La verificare", "На проверке", "In review"),
      sent: L("Trimis clientului", "Отправлено клиенту", "Sent to client"),
    },
    project: L("Proiect", "Проект", "Project"),
    priority: L("Medie", "Средний", "Medium"),
    canClose: L("Se poate cere închiderea", "Можно запросить закрытие", "Ready to request closing"),
  },
  tools: {
    mail: L("Poștă", "Почта", "Mail"),
    meetings: L("Ședințe", "Встречи", "Meetings"),
    word: L("Word", "Word", "Word"),
    excel: L("Excel", "Excel", "Excel"),
    powerpoint: L("PowerPoint", "PowerPoint", "PowerPoint"),
    forms: L("Formulare", "Формы", "Forms"),
    transcription: L("Transcriere", "Транскрипция", "Transcription"),
    mailbox: L("Cutia poștală", "Почтовый ящик", "Mailbox"),
    messaging: L("Comunicare", "Общение", "Messaging"),
  },
  modules: {
    title: L("Un portal. Toată firma.", "Один портал. Вся компания.", "One portal. The whole firm."),
    lead: L(
      "Fiecare modul arată ca un instrument pe care echipa îl folosește deja doar că toate vorbesc între ele.",
      "Каждый модуль выглядит как инструмент, которым команда уже пользуется, только все они связаны между собой.",
      "Every module looks like a tool your team already uses, except they all talk to each other.",
    ),
    clients: {
      title: L("Clienți", "Клиенты", "Clients"),
      text: L(
        "Fiecare client cu orele consumate din pachet — roșu când trece de 70%.",
        "Каждый клиент с часами, израсходованными из пакета, — красным, когда больше 70%.",
        "Every client with the hours used from their package — red once it passes 70%.",
      ),
      company: L("Companie", "Компания", "Company"),
      hours: L("Ore (luna)", "Часы (месяц)", "Hours (month)"),
      contract: L("Contract", "Договор", "Contract"),
      subscription: L("Abonament", "Абонемент", "Subscription"),
      project: L("Proiect", "Проект", "Project"),
      hourly: L("Pe ore", "Почасово", "Hourly"),
    },
    finModel: {
      title: L("Fin Model", "Fin Model", "Fin Model"),
      text: L(
        "Tabel ca în Excel, cu formule pe care le editezi tu.",
        "Таблица как в Excel, с формулами, которые редактируете вы.",
        "A spreadsheet like Excel, with formulas you edit yourself.",
      ),
      client: L("Client", "Клиент", "Client"),
      rate: L("fx tarif", "fx тариф", "fx rate"),
      hours: L("ore abon.", "часы абон.", "sub. hours"),
      diff: L("fx diferență", "fx разница", "fx difference"),
      total: L("TOTAL", "ИТОГО", "TOTAL"),
    },
    sales: {
      title: L("Rapoarte de vânzări", "Отчёты о продажах", "Sales reports"),
      text: L(
        "Ore normă, ore reale și cost, grupate pe companii.",
        "Нормативные часы, фактические часы и стоимость, сгруппированные по компаниям.",
        "Standard hours, actual hours and cost, grouped by company.",
      ),
      client: L("Client / companie", "Клиент / компания", "Client / company"),
      price: L("Preț", "Цена", "Price"),
      realHours: L("Ore reale", "Факт. часы", "Actual hours"),
      contractHours: L("Ore contract", "Часы по договору", "Contract hours"),
    },
    myReport: {
      title: L("Raportul meu", "Мой отчёт", "My report"),
      text: L(
        "Fiecare angajat își notează timpul pe zile, clienți și categorii.",
        "Каждый сотрудник записывает своё время по дням, клиентам и категориям.",
        "Every employee logs their time by day, client and category.",
      ),
      days: [
        L("LU", "ПН", "MO"),
        L("MA", "ВТ", "TU"),
        L("MI", "СР", "WE"),
        L("JO", "ЧТ", "TH"),
        L("VI", "ПТ", "FR"),
      ],
      client: L("Client", "Клиент", "Client"),
      category: L("Categorie", "Категория", "Category"),
      start: L("Început", "Начало", "Start"),
      end: L("Sfârșit", "Конец", "End"),
      time: L("Timp", "Время", "Time"),
      internal: L("Intern", "Внутреннее", "Internal"),
      consulting: L("Consultanță", "Консультация", "Consulting"),
      gdprReport: L("Raport GDPR", "Отчёт GDPR", "GDPR report"),
      teamMeeting: L("Ședință echipă", "Встреча команды", "Team meeting"),
      min: L("min", "мин", "min"),
    },
    library: {
      title: L("Bibliotecă", "Библиотека", "Library"),
      root: L("Bibliotecă", "Библиотека", "Library"),
      timesheets: L("Arhivă pontaj", "Архив табеля", "Timesheet archive"),
      lawyers: L("Juriști", "Юристы", "Lawyers"),
      meetings: L("Arhivă ședințe", "Архив встреч", "Meeting archive"),
      mine: L("Documentele mele", "Мои документы", "My documents"),
      contracts: L("Contracte 2026", "Договоры 2026", "Contracts 2026"),
      gdprReports: L("Rapoarte GDPR", "Отчёты GDPR", "GDPR reports"),
      minutes: L("Procese-verbale", "Протоколы", "Minutes"),
      templates: L("Șabloane", "Шаблоны", "Templates"),
    },
    ai: {
      title: L("Asistent AI (RAG)", "AI-ассистент (RAG)", "AI assistant (RAG)"),
      text: L(
        "Un sistem inteligent care citește datele interne ale firmei și îți dă rapoarte și analize în câteva secunde. Datele rămân pe serverele voastre.",
        "Умная система, которая читает внутренние данные компании и выдаёт отчёты и аналитику за несколько секунд. Данные остаются на ваших серверах.",
        "A smart system that reads the firm's internal data and gives you reports and analysis in seconds. The data stays on your servers.",
      ),
      question: L(
        "Care clienți au depășit 100% din pachet luna asta?",
        "Какие клиенты превысили 100% пакета в этом месяце?",
        "Which clients went over 100% of their package this month?",
      ),
      answer: L(
        "Unul singur: Medilux Clinic, cu 11,2 din 12 h (93%). Restul sunt sub 65%.",
        "Только один: Medilux Clinic, 11,2 из 12 ч (93%). Остальные ниже 65%.",
        "Just one: Medilux Clinic, at 11.2 of 12 h (93%). The rest are under 65%.",
      ),
    },
  },
  toolsSection: {
    title: L("Uneltele zilnice, la un click.", "Повседневные инструменты — в один клик.", "Everyday tools, one click away."),
  },
  roles: {
    title: L("Fiecare vede doar ce îi trebuie.", "Каждый видит только то, что ему нужно.", "Everyone sees only what they need."),
    text: L(
      "Roluri pentru admin, juriști, contabili și angajați. Adminul poate vedea portalul exact cum îl vede un jurist, înainte să dea acces.",
      "Роли для администратора, юристов, бухгалтеров и сотрудников. Администратор может увидеть портал точно так, как его видит юрист, прежде чем дать доступ.",
      "Roles for admins, lawyers, accountants and employees. An admin can see the portal exactly as a lawyer sees it before granting access.",
    ),
    previewBefore: L("Previzualizare ca", "Предпросмотр как", "Previewing as"),
    previewAfter: L("— vezi interfața acestui rol.", "— интерфейс этой роли.", "— see this role's interface."),
    groupLabel: L("Alege rolul de previzualizat", "Выберите роль для предпросмотра", "Pick a role to preview"),
    admin: L("Admin", "Админ", "Admin"),
    lawyer: L("Jurist", "Юрист", "Lawyer"),
    accountant: L("Contabil", "Бухгалтер", "Accountant"),
    employee: L("Angajat", "Сотрудник", "Employee"),
    client: L("Client (doar vizualizare)", "Клиент (только просмотр)", "Client (view only)"),
  },
  final: {
    title: L("Mută firma într-un singur loc.", "Соберите компанию в одном месте.", "Move your firm into one place."),
  },
} as const;

/** The "Contactează-ne" block and the footer shared by the product landings. */
export const INTERN_FOOTER_COPY = {
  contactTitle: L("Contactează-ne", "Свяжитесь с нами", "Contact us"),
  follow: L("Urmărește →", "Подписаться →", "Follow →"),
  phone: L("Telefon", "Телефон", "Phone"),
  email: L("Email", "Email", "Email"),
  telegram: L("Telegram", "Telegram", "Telegram"),
  productsLabel: L("Produsele studioului", "Продукты студии", "Studio products"),
  studio: L("STUDIO", "STUDIO", "STUDIO"),
  rights: L("Think & Build Studio · tbs.md", "Think & Build Studio · tbs.md", "Think & Build Studio · tbs.md"),
} as const;
