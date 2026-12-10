import type { LocalizedText } from "@/lib/i18n/content";

/**
 * Copy of the Imobiliar landing (/intern/imobiliar) — Romanian verbatim from the design, with
 * Russian and English. Sample listing prices stay as drawn; their labels are translated.
 */
const L = (ro: string, ru: string, en: string): LocalizedText => ({ ro, ru, en });

export const IMOBILIAR_COPY = {
  nav: {
    label: L("Navigație Imobiliar", "Навигация Imobiliar", "Imobiliar navigation"),
    search: L("Caută", "Поиск", "Search"),
    why: L("De ce noi", "Почему мы", "Why us"),
    publish: L("Publică anunț", "Разместить объявление", "List a property"),
    studio: L("Studio", "Студия", "Studio"),
  },
  cta: {
    publishFree: L("Publică gratuit", "Разместить бесплатно", "List for free"),
    publish: L("Publică anunț", "Разместить объявление", "List a property"),
  },
  hero: {
    title: L(
      "Casa potrivită nu se pierde într-un grup.",
      "Подходящий дом не теряется в группе.",
      "The right home doesn't get lost in a group chat.",
    ),
  },
  search: {
    label: L("Caută o locuință", "Поиск жилья", "Search for a home"),
    transaction: L("Tranzacție", "Сделка", "Transaction"),
    sale: L("Vânzare", "Продажа", "Sale"),
    rent: L("Chirie", "Аренда", "Rent"),
    region: L("Regiune", "Регион", "Region"),
    regionDefault: L("Chișinău", "Кишинёв", "Chișinău"),
    maxPrice: L("Preț maxim", "Макс. цена", "Max price"),
    area: L("Suprafață", "Площадь", "Area"),
    submit: L("Caută", "Найти", "Search"),
    results: L("Anunțuri", "Объявления", "Listings"),
    empty: L(
      "Niciun anunț nu se potrivește filtrelor.",
      "Ни одно объявление не подходит под фильтры.",
      "No listing matches these filters.",
    ),
  },
  listings: {
    photoApartment: L("Foto apartament", "Фото квартиры", "Apartment photo"),
    photoHouse: L("Foto casă", "Фото дома", "House photo"),
    tour3d: L("Tur 3D", "3D-тур", "3D tour"),
    video: L("Video", "Видео", "Video"),
    rent: L("Chirie", "Аренда", "For rent"),
    perMonth: L("/ lună", "/ мес.", "/ month"),
    apartment2: L(
      "Apartament · 2 camere · 64 m² · Botanica",
      "Квартира · 2 комнаты · 64 м² · Ботаника",
      "Apartment · 2 rooms · 64 m² · Botanica",
    ),
    house4: L(
      "Casă · 4 camere · 120 m² · Stăuceni",
      "Дом · 4 комнаты · 120 м² · Ставчены",
      "House · 4 rooms · 120 m² · Stăuceni",
    ),
    apartment1: L(
      "Apartament · 1 cameră · 42 m² · Centru",
      "Квартира · 1 комната · 42 м² · Центр",
      "Apartment · 1 room · 42 m² · Centru",
    ),
  },
  why: {
    title: L(
      "Ai căutat vreodată o casă printre mesaje?",
      "Вы когда-нибудь искали дом среди сообщений?",
      "Ever searched for a home among chat messages?",
    ),
    groupsTitle: L("În grupuri", "В группах", "In groups"),
    groups: [
      L("Anunțuri amestecate cu discuții", "Объявления вперемешку с обсуждениями", "Listings mixed in with chatter"),
      L("Fără filtre de preț sau suprafață", "Без фильтров по цене и площади", "No price or area filters"),
      L("Poze puține, fără plan, fără tur", "Мало фото, без планировки, без тура", "Few photos, no floor plan, no tour"),
      L("Același anunț postat de zece ori", "Одно и то же объявление десять раз", "The same listing posted ten times"),
    ],
    oursTitle: L("Pe Imobiliar", "На Imobiliar", "On Imobiliar"),
    ours: [
      L("Doar anunțuri, ordonate", "Только объявления, по порядку", "Only listings, in order"),
      L(
        "Filtre după zonă, preț, m² și tranzacție",
        "Фильтры по району, цене, м² и типу сделки",
        "Filters by area, price, m² and transaction",
      ),
      L("Tur video și vizualizare 3D", "Видеотур и 3D-просмотр", "Video tour and 3D view"),
      L("Un anunț, o singură dată", "Одно объявление — один раз", "One listing, posted once"),
    ],
  },
  features: [
    {
      fig: "FIG 1.1",
      title: L("Filtre care chiar filtrează", "Фильтры, которые действительно фильтруют", "Filters that actually filter"),
      text: L(
        "Regiune, preț, suprafață, tip de locuință și tip de tranzacție.",
        "Регион, цена, площадь, тип жилья и тип сделки.",
        "Region, price, area, property type and transaction type.",
      ),
    },
    {
      fig: "FIG 1.2",
      title: L("Tur video", "Видеотур", "Video tour"),
      text: L(
        "Plimbă-te prin casă de pe telefon, înainte de vizionare.",
        "Прогуляйтесь по дому с телефона ещё до просмотра.",
        "Walk through the house from your phone before the viewing.",
      ),
    },
    {
      fig: "FIG 1.3",
      title: L("Vizualizare 3D", "3D-просмотр", "3D view"),
      text: L(
        "Vezi cum sunt așezate camerele, nu doar cum arată.",
        "Посмотрите, как расположены комнаты, а не только как они выглядят.",
        "See how the rooms are laid out, not just how they look.",
      ),
    },
  ],
  final: {
    title: L("Vinzi sau dai în chirie?", "Продаёте или сдаёте в аренду?", "Selling or renting out?"),
  },
} as const;
