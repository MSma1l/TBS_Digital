import type { LocalizedText } from "@/lib/i18n/content";

/**
 * Copy of the /intern/ultimul-loc landing (components/intern/products/UltimulLocLanding.tsx).
 * Romanian is the design's text, verbatim; ru/en are its translations (docs/16-i18n-seo.md).
 * "Ultimul Loc" is the game's name — a proper noun, never translated.
 */
export const ULTIMUL_LOC_COPY = {
  nav: {
    label: { ro: "Secțiunile paginii", ru: "Разделы страницы", en: "Page sections" },
    howToPlay: { ro: "Cum se joacă", ru: "Как играть", en: "How to play" },
    cards: { ro: "Cărțile", ru: "Карты", en: "The cards" },
    studio: { ro: "← Studio", ru: "← Студия", en: "← Studio" },
    play: { ro: "Joacă", ru: "Играть", en: "Play" },
  },
  hero: {
    tagline: {
      ro: "Convinge-i că meriți un loc",
      ru: "Убеди их, что заслуживаешь место",
      en: "Convince them you deserve a seat",
    },
    createRoom: { ro: "Creează o cameră →", ru: "Создать комнату →", en: "Create a room →" },
    howToPlay: { ro: "Cum se joacă", ru: "Как играть", en: "How to play" },
    iconAlt: {
      ro: "Pictograma jocului Ultimul Loc: un scaun în spatele unui hublou crăpat",
      ru: "Иконка игры Ultimul Loc: стул за треснувшим иллюминатором",
      en: "The Ultimul Loc game icon: a chair behind a cracked porthole",
    },
    phoneAlt: {
      ro: "Ecranul principal al jocului pe telefon: Creează cameră, Intră cu cod, Upgrade-uri",
      ru: "Главный экран игры на телефоне: создать комнату, войти по коду, улучшения",
      en: "The game's home screen on a phone: create a room, join with a code, upgrades",
    },
  } satisfies Record<string, LocalizedText>,
  stats: [
    {
      value: { ro: "3–16", ru: "3–16", en: "3–16" },
      label: { ro: "jucători la o masă", ru: "игроков за одним столом", en: "players at one table" },
    },
    {
      value: { ro: "4 litere", ru: "4 буквы", en: "4 letters" },
      label: { ro: "cod de cameră sau QR", ru: "код комнаты или QR", en: "room code or QR" },
    },
    {
      value: { ro: "5 runde", ru: "5 раундов", en: "5 rounds" },
      label: { ro: "de la alertă la rezultat", ru: "от тревоги до итога", en: "from alert to outcome" },
    },
    {
      value: { ro: "1 loc", ru: "1 место", en: "1 seat" },
      label: { ro: "pentru jumătate dintre voi", ru: "на половину из вас", en: "for half of you" },
    },
  ] satisfies { value: LocalizedText; label: LocalizedText }[],
  steps: {
    title: {
      ro: "O seară. O catastrofă. Prea puține locuri.",
      ru: "Один вечер. Одна катастрофа. Слишком мало мест.",
      en: "One evening. One catastrophe. Too few seats.",
    },
    items: [
      {
        image: "/intern/ultimul-loc/step-1.webp",
        title: { ro: "Vine alerta", ru: "Приходит тревога", en: "The alert comes in" },
        text: {
          ro: "Catastrofa e anunțată: cât durează, câte locuri sunt în adăpost și unde vă ascundeți.",
          ru: "Объявлена катастрофа: сколько она продлится, сколько мест в убежище и где вы прячетесь.",
          en: "The catastrophe is announced: how long it lasts, how many seats the shelter has and where you hide.",
        },
        alt: {
          ro: "Ecranul Alerta: transmisiune de urgență, iarnă nucleară, 3 locuri din 5",
          ru: "Экран «Тревога»: экстренная передача, ядерная зима, 3 места из 5",
          en: "The Alert screen: emergency broadcast, nuclear winter, 3 seats out of 5",
        },
      },
      {
        image: "/intern/ultimul-loc/step-2.webp",
        title: { ro: "Discutați și votați", ru: "Обсуждайте и голосуйте", en: "Debate and vote" },
        text: {
          ro: "Arătați cărțile pe rând, vă certați și votați cine rămâne afară. Gazda poate închide discuția.",
          ru: "Открываете карты по очереди, спорите и голосуете, кто останется снаружи. Ведущий может закрыть обсуждение.",
          en: "You reveal your cards in turn, argue and vote on who stays outside. The host can close the discussion.",
        },
        alt: {
          ro: "Ecranul Discuție: jucătorii în jurul mesei, cu cărțile lor",
          ru: "Экран «Обсуждение»: игроки вокруг стола со своими картами",
          en: "The Discussion screen: the players around the table with their cards",
        },
      },
      {
        image: "/intern/ultimul-loc/step-3.webp",
        title: { ro: "Vedeți cine a supraviețuit", ru: "Узнайте, кто выжил", en: "See who survived" },
        text: {
          ro: "Un mic desen animat arată an după an cum se descurcă cei din buncăr.",
          ru: "Небольшой мультфильм год за годом показывает, как справляются те, кто в бункере.",
          en: "A short cartoon shows, year after year, how the people in the bunker get by.",
        },
        alt: {
          ro: "Ecranul Simulare: personajele din buncăr, anul 1 din 5",
          ru: "Экран «Симуляция»: персонажи в бункере, год 1 из 5",
          en: "The Simulation screen: the characters in the bunker, year 1 of 5",
        },
      },
    ],
  },
  cards: {
    title: {
      ro: "Un personaj. Șase secrete.",
      ru: "Один персонаж. Шесть секретов.",
      en: "One character. Six secrets.",
    },
    items: [
      {
        tone: "profession",
        label: { ro: "Profesie", ru: "Профессия", en: "Profession" },
        value: { ro: "Chirurg", ru: "Хирург", en: "Surgeon" },
      },
      {
        tone: "health",
        label: { ro: "Sănătate", ru: "Здоровье", en: "Health" },
        value: { ro: "Perfectă", ru: "Идеальное", en: "Perfect" },
      },
      {
        tone: "hobby",
        label: { ro: "Hobby", ru: "Хобби", en: "Hobby" },
        value: { ro: "Chitară", ru: "Гитара", en: "Guitar" },
      },
      {
        tone: "luggage",
        label: { ro: "Bagaj", ru: "Багаж", en: "Luggage" },
        value: { ro: "Trusă de prim ajutor", ru: "Аптечка первой помощи", en: "First-aid kit" },
      },
      {
        tone: "phobia",
        label: { ro: "Fobie", ru: "Фобия", en: "Phobia" },
        value: { ro: "Păianjeni", ru: "Пауки", en: "Spiders" },
      },
      {
        tone: "secret",
        label: { ro: "Secret", ru: "Секрет", en: "Secret" },
        value: { ro: "???", ru: "???", en: "???" },
      },
    ],
  },
  cta: {
    title: {
      ro: "Cine rămâne afară diseară?",
      ru: "Кто останется снаружи сегодня?",
      en: "Who stays outside tonight?",
    },
    appStore: { ro: "App Store", ru: "App Store", en: "App Store" },
    googlePlay: {
      ro: "Google Play · în curând",
      ru: "Google Play · скоро",
      en: "Google Play · coming soon",
    },
  },
} as const;

/**
 * The contact block and studio footer at the end of the product landings (shared by
 * Ultimul Loc and Atelier — components/intern/products/ultimul-loc/StudioContact.tsx).
 * A social network shows only once the admin fills in its URL (no placeholders in public).
 */
export const INTERN_CONTACT_COPY = {
  title: { ro: "Contactează-ne", ru: "Свяжитесь с нами", en: "Contact us" },
  follow: { ro: "Urmărește →", ru: "Подписаться →", en: "Follow →" },
  phone: { ro: "Telefon", ru: "Телефон", en: "Phone" },
  email: { ro: "Email", ru: "Эл. почта", en: "Email" },
  telegram: { ro: "Telegram", ru: "Telegram", en: "Telegram" },
  productsNav: { ro: "Produsele studioului", ru: "Продукты студии", en: "Studio products" },
  studio: { ro: "Studio", ru: "Studio", en: "Studio" },
  copyright: {
    ro: "Think & Build Studio · tbs.md",
    ru: "Think & Build Studio · tbs.md",
    en: "Think & Build Studio · tbs.md",
  },
} satisfies Record<string, LocalizedText>;
