import type { LocalizedText } from "@/lib/i18n/content";

/**
 * Copy of the IQ-Arena landing (/intern/iq-arena). Romanian is verbatim from the approved
 * design; ru/en are translations. The phone screenshots are the app's own (English) UI and
 * the "ARENA-7QF2" / "15 sec" chips are sample data, kept as in the design.
 */
const L = (ro: string, ru: string, en: string): LocalizedText => ({ ro, ru, en });

export const IQ_ARENA_COPY = {
  name: "IQ-Arena",
  nav: {
    how: L("Cum se joacă", "Как играть", "How to play"),
    download: L("Descarcă", "Скачать", "Download"),
    studio: L("Studio", "Studio", "Studio"),
    homeLabel: L("IQ-Arena — începutul paginii", "IQ-Arena — начало страницы", "IQ-Arena — top of the page"),
    menuLabel: L("Secțiunile paginii", "Разделы страницы", "Page sections"),
  },
  hero: {
    title: L(
      "Strânge prietenii la o masă. Câștigă arena.",
      "Собери друзей за одним столом. Выиграй арену.",
      "Gather your friends at one table. Win the arena.",
    ),
    phonesLabel: L(
      "Capturi din aplicație, ediția de Crăciun",
      "Скриншоты приложения, рождественский выпуск",
      "App screenshots, Christmas edition",
    ),
    loginAlt: L(
      "Ecranul de autentificare IQ-Arena, cu decor de Crăciun",
      "Экран входа IQ-Arena в рождественском оформлении",
      "The IQ-Arena sign-in screen, in its Christmas theme",
    ),
    joinAlt: L(
      "Ecranul „Join a table” cu numărătoarea inversă până la Crăciun și codul mesei",
      "Экран «Join a table» с обратным отсчётом до Рождества и кодом стола",
      "The “Join a table” screen with the Christmas countdown and a table code",
    ),
  },
  store: {
    appStore: L("App Store", "App Store", "App Store"),
    googlePlay: L("Google Play", "Google Play", "Google Play"),
  },
  steps: {
    title: L(
      "Trei pași până la prima rundă.",
      "Три шага до первого раунда.",
      "Three steps to the first round.",
    ),
    create: {
      title: L("Creează o masă", "Создай стол", "Create a table"),
      body: L(
        "Nu ai nevoie de organizator — tu pornești jocul.",
        "Организатор не нужен — игру запускаешь ты.",
        "No organiser needed — you start the game.",
      ),
    },
    share: {
      code: "ARENA-7QF2",
      title: L("Împarte codul", "Поделись кодом", "Share the code"),
      body: L(
        "Prietenii intră cu codul mesei sau scanează QR-ul.",
        "Друзья входят по коду стола или сканируют QR-код.",
        "Friends join with the table code or scan the QR.",
      ),
    },
    answer: {
      seconds: "15",
      unit: L("sec", "сек", "sec"),
      title: L("Răspundeți pe rând", "Отвечайте по очереди", "Answer in turns"),
      body: L(
        "Logică și cunoștințe, contra cronometru. Cel mai rapid ia arena.",
        "Логика и знания — на время. Самый быстрый забирает арену.",
        "Logic and knowledge, against the clock. The fastest takes the arena.",
      ),
    },
  },
  features: [
    {
      title: L("RO și RU", "RO и RU", "RO and RU"),
      body: L(
        "Schimbi limba din colțul ecranului.",
        "Язык меняется в углу экрана.",
        "Switch the language from the corner of the screen.",
      ),
    },
    {
      title: L("iOS și Android", "iOS и Android", "iOS and Android"),
      body: L(
        "Același joc pe ambele telefoane.",
        "Одна и та же игра на обоих телефонах.",
        "The same game on both phones.",
      ),
    },
    {
      title: L("Ediții de sezon", "Сезонные выпуски", "Seasonal editions"),
      body: L(
        "Acum: Crăciun, cu numărătoare inversă.",
        "Сейчас: Рождество, с обратным отсчётом.",
        "Now: Christmas, with a countdown.",
      ),
    },
    {
      title: L("Mese private", "Приватные столы", "Private tables"),
      body: L(
        "Intră doar cine are codul.",
        "Входит только тот, у кого есть код.",
        "Only those with the code get in.",
      ),
    },
  ],
  cta: {
    title: L(
      "Cine vine la masa ta diseară?",
      "Кто придёт к твоему столу сегодня вечером?",
      "Who's coming to your table tonight?",
    ),
  },
} as const;

/**
 * Until the store listings exist (lib/content.ts → project "iq-arena" has empty appStore /
 * playStore; an admin can fill them), the store buttons in the download section write to the
 * studio instead of linking to an invented URL.
 */
export const IQ_ARENA_STORE_FALLBACK = {
  appStore: "mailto:office@tbs.md?subject=IQ-Arena%20%E2%80%94%20App%20Store",
  playStore: "mailto:office@tbs.md?subject=IQ-Arena%20%E2%80%94%20Google%20Play",
} as const;
