import type { LocalizedText } from "@/lib/i18n/content";

/** A string that is the same in every language (file names, commands, model names). */
const same = (text: string): LocalizedText => ({ ro: text, ru: text, en: text });

/**
 * Copy of the /intern/atelier landing (components/intern/products/AtelierLanding.tsx).
 * Romanian is the design's text, verbatim; ru/en are its translations (docs/16-i18n-seo.md).
 * The app-window mockup keeps the design's sample data (the "spicul-auriu" project, its files,
 * the commands); only its readable text follows the language.
 */
export const ATELIER_COPY = {
  nav: {
    label: { ro: "Secțiunile paginii", ru: "Разделы страницы", en: "Page sections" },
    models: { ro: "Modele", ru: "Модели", en: "Models" },
    agent: { ro: "Mod agent", ru: "Режим агента", en: "Agent mode" },
    studio: { ro: "← Studio", ru: "← Студия", en: "← Studio" },
  },
  download: { ro: "Descarcă pentru Mac", ru: "Скачать для Mac", en: "Download for Mac" },
  /** Subject of the e-mail the download buttons open until a public build exists. */
  downloadSubject: { ro: "Atelier pentru Mac", ru: "Atelier для Mac", en: "Atelier for Mac" },
  hero: {
    line1: {
      ro: "Conturile tale. Modelele tale.",
      ru: "Твои аккаунты. Твои модели.",
      en: "Your accounts. Your models.",
    },
    line2: { ro: "Pe Mac-ul tău.", ru: "На твоём Mac.", en: "On your Mac." },
    howItWorks: { ro: "Vezi cum lucrează", ru: "Посмотреть, как работает", en: "See how it works" },
  },
  window: {
    label: {
      ro: "Fereastra aplicației Atelier, cu un proiect deschis",
      ru: "Окно приложения Atelier с открытым проектом",
      en: "The Atelier app window with a project open",
    },
    local: { ro: "LOCAL", ru: "ЛОКАЛЬНО", en: "LOCAL" },
    openProject: { ro: "Deschide proiect", ru: "Открыть проект", en: "Open project" },
    projects: { ro: "Proiecte", ru: "Проекты", en: "Projects" },
    projectNames: ["spicul-auriu", "raport-lunar", "bot-programari"],
    conversations: { ro: "Conversații", ru: "Беседы", en: "Conversations" },
    conversationNames: [
      { ro: "Pagina brutăriei", ru: "Страница пекарни", en: "Bakery page" },
      { ro: "Curăță datele din CSV", ru: "Очистить данные из CSV", en: "Clean up the CSV data" },
      { ro: "Script de backup", ru: "Скрипт резервного копирования", en: "Backup script" },
    ],
    footer: {
      ro: "Pe Mac-ul tău · control total",
      ru: "На твоём Mac · полный контроль",
      en: "On your Mac · full control",
    },
    permissions: { ro: "Permisiuni", ru: "Разрешения", en: "Permissions" },
    pcAccess: { ro: "Acces PC", ru: "Доступ к ПК", en: "PC access" },
    browser: { ro: "Browser", ru: "Браузер", en: "Browser" },
    userMessage: {
      ro: "Fă-mi o pagină de prezentare pentru brutăria „Spicul Auriu”, cu meniu și formular de comandă.",
      ru: "Сделай мне страницу-визитку для пекарни «Spicul Auriu» с меню и формой заказа.",
      en: "Make me a showcase page for the “Spicul Auriu” bakery, with a menu and an order form.",
    },
    agentName: same("Atelier"),
    agentMeta: { ro: "agent · model implicit", ru: "агент · модель по умолчанию", en: "agent · default model" },
    /** First agent turn, split around the inline file names. */
    msg1: {
      before: { ro: "Creez structura: ", ru: "Создаю структуру: ", en: "Creating the structure: " },
      and: { ro: " și ", ru: " и ", en: " and " },
      after: { ro: ". Încep cu meniul.", ru: ". Начинаю с меню.", en: ". Starting with the menu." },
    },
    result1: {
      ro: "› 3 fișiere create · 214 linii",
      ru: "› создано 3 файла · 214 строк",
      en: "› 3 files created · 214 lines",
    },
    msg2: {
      ro: "Pornesc serverul local și deschid pagina în browserul integrat.",
      ru: "Запускаю локальный сервер и открываю страницу во встроенном браузере.",
      en: "Starting the local server and opening the page in the built-in browser.",
    },
    result2: {
      ro: "› Server pornit · răspunde cu 200 la localhost:5173",
      ru: "› Сервер запущен · отвечает 200 на localhost:5173",
      en: "› Server running · answers 200 on localhost:5173",
    },
    msg3: {
      ro: "Pagina e gata: meniu pe categorii, coș și formular de comandă. Vrei să adaug și o hartă cu adresa?",
      ru: "Страница готова: меню по категориям, корзина и форма заказа. Добавить ещё карту с адресом?",
      en: "The page is ready: a menu by category, a cart and an order form. Shall I add a map with the address too?",
    },
    composer: {
      ro: "Ce construim în continuare?",
      ru: "Что строим дальше?",
      en: "What do we build next?",
    },
    account: { ro: "Contul tău", ru: "Твой аккаунт", en: "Your account" },
    defaultModel: { ro: "model implicit", ru: "модель по умолчанию", en: "default model" },
    agentMode: { ro: "Mod agent", ru: "Режим агента", en: "Agent mode" },
    send: { ro: "Trimite", ru: "Отправить", en: "Send" },
    project: { ro: "Proiect", ru: "Проект", en: "Project" },
    files: { ro: "Fișiere", ru: "Файлы", en: "Files" },
    preview: { ro: "Previzualizare", ru: "Предпросмотр", en: "Preview" },
    fileNames: ["index.html", "style.css", "menu.json", "assets/"],
    git: same("Git"),
    gitStatus: {
      ro: "main · 3 fișiere modificate",
      ru: "main · изменено 3 файла",
      en: "main · 3 files changed",
    },
    skills: { ro: "Skill-uri", ru: "Навыки", en: "Skills" },
    skillsText: {
      ro: "SKILL.md din proiect se citesc la cererea agentului.",
      ru: "SKILL.md из проекта читаются по запросу агента.",
      en: "The project's SKILL.md files are read when the agent asks for them.",
    },
  },
  models: {
    title: {
      ro: "Folosește asistenții pe care îi plătești deja.",
      ru: "Используй ассистентов, за которых уже платишь.",
      en: "Use the assistants you already pay for.",
    },
    text: {
      ro: "Login prin clientul oficial, cheie API sau modele care rulează direct pe Mac. Schimbi modelul din aceeași casetă de mesaj.",
      ru: "Вход через официальный клиент, API-ключ или модели, которые работают прямо на Mac. Модель меняется в том же поле сообщения.",
      en: "Sign in through the official client, an API key, or models that run right on your Mac. You switch models from the same message box.",
    },
    active: { ro: "Activ", ru: "Активно", en: "Active" },
    connections: [
      {
        title: { ro: "Contul de lucru", ru: "Рабочий аккаунт", en: "Work account" },
        text: {
          ro: "Login oficial · client instalat pe Mac",
          ru: "Официальный вход · клиент установлен на Mac",
          en: "Official login · client installed on the Mac",
        },
      },
      {
        title: { ro: "Model local", ru: "Локальная модель", en: "Local model" },
        text: {
          ro: "Rulează pe Mac · fără internet",
          ru: "Работает на Mac · без интернета",
          en: "Runs on the Mac · no internet",
        },
      },
    ],
    chips: [
      { icon: "chat", name: same("ChatGPT"), selected: true },
      { icon: "spark", name: same("Claude"), selected: false },
      { icon: "spark", name: same("Gemini"), selected: false },
      { icon: "spark", name: same("Grok"), selected: false },
      { icon: "chat", name: same("Qwen"), selected: false },
      { icon: "chip", name: { ro: "Modele locale", ru: "Локальные модели", en: "Local models" }, selected: false },
      { icon: "key", name: { ro: "API / altele", ru: "API / другие", en: "API / others" }, selected: false },
    ],
  },
  agent: {
    title: {
      ro: "Îi spui ce vrei. Agentul face pașii.",
      ru: "Ты говоришь, что нужно. Агент делает шаги.",
      en: "You say what you want. The agent takes the steps.",
    },
    modeTitle: { ro: "Mod agent", ru: "Режим агента", en: "Agent mode" },
    modeText: {
      ro: "Scrie fișiere, rulează comenzi și deschide rezultatul în browserul integrat.",
      ru: "Пишет файлы, запускает команды и открывает результат во встроенном браузере.",
      en: "Writes files, runs commands and opens the result in the built-in browser.",
    },
    tools: [
      { name: "write_files", detail: { ro: "3 fișiere", ru: "3 файла", en: "3 files" } },
      { name: "run_command", detail: same("npm run dev") },
      { name: "browser_open", detail: same("localhost:5173") },
      {
        name: "git_commit",
        detail: { ro: "„Pagina brutăriei”", ru: "«Страница пекарни»", en: "“Bakery page”" },
      },
    ],
    localTitle: { ro: "Totul rămâne local", ru: "Всё остаётся локально", en: "Everything stays local" },
    localText: {
      ro: "Proiectele și istoricul stau pe Mac-ul tău.",
      ru: "Проекты и история хранятся на твоём Mac.",
      en: "Projects and history stay on your Mac.",
    },
    localPoints: [
      {
        ro: "Istoricul conversațiilor rămâne pe Mac",
        ru: "История бесед остаётся на Mac",
        en: "Conversation history stays on the Mac",
      },
      {
        ro: "Parolele trec doar prin clientul oficial",
        ru: "Пароли проходят только через официальный клиент",
        en: "Passwords only go through the official client",
      },
      { ro: "Fără telemetrie", ru: "Без телеметрии", en: "No telemetry" },
      {
        ro: "Tu decizi în ce foldere are voie agentul",
        ru: "Ты решаешь, в какие папки агенту можно заходить",
        en: "You decide which folders the agent may touch",
      },
    ],
  },
  cta: {
    title: {
      ro: "Ce construim în continuare?",
      ru: "Что строим дальше?",
      en: "What do we build next?",
    },
  },
} as const;
