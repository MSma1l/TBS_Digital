import type { LocalizedText } from "@/lib/i18n/content";

/**
 * Copy of the Soft Security landing (/intern/soft-security). Romanian is verbatim from the
 * approved design; ru/en are translations. The dashboard / table / label sample data (device
 * codes, percentages, "Andrei P.") is mockup data and stays as in the design — only its
 * words are localized.
 */
const L = (ro: string, ru: string, en: string): LocalizedText => ({ ro, ru, en });

export const SOFT_SECURITY_COPY = {
  name: "Soft Security",
  nav: {
    features: L("Funcții", "Функции", "Features"),
    how: L("Cum funcționează", "Как это работает", "How it works"),
    studio: L("Studio", "Studio", "Studio"),
    demo: L("Cere un demo", "Запросить демо", "Request a demo"),
    /** The header button on a phone, where the full label does not fit next to the name. */
    demoShort: L("Cere un demo", "Демо", "Get a demo"),
    homeLabel: L("Soft Security — începutul paginii", "Soft Security — начало страницы", "Soft Security — top of the page"),
    menuLabel: L("Secțiunile paginii", "Разделы страницы", "Page sections"),
  },
  hero: {
    title: L(
      "Fiecare calculator din firmă, pe o singură hartă.",
      "Каждый компьютер компании — на одной карте.",
      "Every computer in the company, on a single map.",
    ),
    seeFeatures: L("Vezi funcțiile", "Посмотреть функции", "See the features"),
  },
  dashboard: {
    label: L(
      "Previzualizare a aplicației: harta dispozitivelor pe etaje și încăperi",
      "Предпросмотр приложения: карта устройств по этажам и помещениям",
      "App preview: the device map by floor and room",
    ),
    nav: [
      L("Hartă", "Карта", "Map"),
      L("Calculatoare", "Компьютеры", "Computers"),
      L("Notificări", "Уведомления", "Notifications"),
      L("Monitorizare", "Мониторинг", "Monitoring"),
      L("Echipamente", "Оборудование", "Equipment"),
      L("Licențe", "Лицензии", "Licences"),
      L("Mentenanță", "Обслуживание", "Maintenance"),
      L("Rapoarte", "Отчёты", "Reports"),
      L("Protecție urgentă", "Экстренная защита", "Emergency protection"),
    ],
    search: L(
      "Caută: cod, hostname, IP, angajat…",
      "Поиск: код, hostname, IP, сотрудник…",
      "Search: code, hostname, IP, employee…",
    ),
    user: L("RO · Andrei P.", "RU · Андрей П.", "EN · Andrei P."),
    status: L("Stare", "Состояние", "Status"),
    stats: {
      devices: L("Dispozitive", "Устройства", "Devices"),
      online: L("Online", "Онлайн", "Online"),
      offline: L("Offline", "Офлайн", "Offline"),
      critical: L("Critice", "Критичные", "Critical"),
      warnings: L("Avertismente", "Предупреждения", "Warnings"),
      rooms: L("Încăperi", "Помещения", "Rooms"),
    },
    filters: [
      L("Toate", "Все", "All"),
      L("Etaj 1", "Этаж 1", "Floor 1"),
      L("Etaj 2", "Этаж 2", "Floor 2"),
    ],
    floor: L("Etaj 1", "Этаж 1", "Floor 1"),
    floorMeta: L("3 încăperi · 7 disp.", "3 помещения · 7 устр.", "3 rooms · 7 devices"),
    reception: L("Recepție", "Ресепшн", "Reception"),
    office: L("Birou 3 · Vânzări", "Офис 3 · Продажи", "Office 3 · Sales"),
    itRoom: L("Sala IT", "IT-зал", "IT room"),
    twoDevices: L("2 disp.", "2 устр.", "2 devices"),
    threeDevices: L("3 disp.", "3 устр.", "3 devices"),
    oneCritical: L("1 critic", "1 критичное", "1 critical"),
    disk: L("Disc", "Диск", "Disk"),
    avOff: L("Antivirus oprit", "Антивирус выключен", "Antivirus off"),
    twoHoursAgo: L("acum 2 ore", "2 часа назад", "2 hours ago"),
  },
  features: {
    title: L(
      "Tot parcul IT, fără tabele în Excel.",
      "Весь IT-парк — без таблиц в Excel.",
      "Your whole IT fleet, no Excel spreadsheets.",
    ),
    monitoring: {
      title: L("Monitorizare la 5 minute", "Мониторинг каждые 5 минут", "Monitoring every 5 minutes"),
      body: L(
        "CPU, RAM, disc, antivirus și actualizări — colorate după praguri.",
        "CPU, RAM, диск, антивирус и обновления — с цветом по порогам.",
        "CPU, RAM, disk, antivirus and updates — colour-coded by threshold.",
      ),
      head: {
        code: L("Cod", "Код", "Code"),
        disk: L("Disc", "Диск", "Disk"),
        update: L("Update", "Обновл.", "Update"),
      },
      days: {
        three: L("3 zile", "3 дня", "3 days"),
        many: L("212 zile", "212 дней", "212 days"),
        one: L("1 zi", "1 день", "1 day"),
        zero: L("0 zile", "0 дней", "0 days"),
      },
      ok: L("da", "да", "yes"),
      off: L("oprit", "выкл.", "off"),
    },
    qr: {
      title: L("Inventar cu etichete QR", "Инвентарь с QR-метками", "Inventory with QR labels"),
      body: L(
        "Lipești eticheta, scanezi cu telefonul și vezi tot despre dispozitiv.",
        "Наклеиваете метку, сканируете телефоном и видите всё об устройстве.",
        "Stick on the label, scan it with your phone and see everything about the device.",
      ),
      place: L("Birou 3 · Vânzări", "Офис 3 · Продажи", "Office 3 · Sales"),
      model: "Lenovo ThinkPad E14",
    },
    alerts: {
      title: L("Alerte înainte de probleme", "Оповещения до проблем", "Alerts before problems"),
      body: L(
        "Afli de un antivirus oprit sau un disc plin înaintea utilizatorului.",
        "Вы узнаёте о выключенном антивирусе или заполненном диске раньше пользователя.",
        "You hear about a disabled antivirus or a full disk before the user does.",
      ),
      items: [
        {
          tone: "critical",
          title: L("Antivirus oprit", "Антивирус выключен", "Antivirus off"),
          where: L("NB-V07 · Birou 3", "NB-V07 · Офис 3", "NB-V07 · Office 3"),
          when: L("acum 4 min", "4 мин назад", "4 min ago"),
        },
        {
          tone: "warning",
          title: L("Disc aproape plin", "Диск почти заполнен", "Disk almost full"),
          where: L("WS-K02 · Recepție", "WS-K02 · Ресепшн", "WS-K02 · Reception"),
          when: L("acum 1 oră", "1 час назад", "1 hour ago"),
        },
        {
          tone: "offline",
          title: L("Dispozitiv offline", "Устройство офлайн", "Device offline"),
          where: L("WS-V04 · Birou 3", "WS-V04 · Офис 3", "WS-V04 · Office 3"),
          when: L("acum 2 ore", "2 часа назад", "2 hours ago"),
        },
      ],
    },
  },
  checks: {
    title: L(
      "Ce verifică agentul pe fiecare calculator.",
      "Что агент проверяет на каждом компьютере.",
      "What the agent checks on every computer.",
    ),
    items: [
      L("CPU și RAM", "CPU и RAM", "CPU and RAM"),
      L("Spațiu pe disc", "Место на диске", "Disk space"),
      L("Temperaturi", "Температуры", "Temperatures"),
      L("Stare SMART", "Состояние SMART", "SMART status"),
      L("Antivirus", "Антивирус", "Antivirus"),
      L("Firewall", "Брандмауэр", "Firewall"),
      L("Actualizări", "Обновления", "Updates"),
      L("Ora sistemului", "Системное время", "System time"),
      L("Uptime", "Время работы", "Uptime"),
      L("Agent online", "Агент онлайн", "Agent online"),
    ],
  },
  steps: {
    title: L("Pornești în trei pași.", "Запуск в три шага.", "Up and running in three steps."),
    items: [
      {
        title: L("Instalezi agentul", "Устанавливаете агент", "Install the agent"),
        body: L(
          "Calculatoarele apar singure pe hartă, cu modelul și hostname-ul.",
          "Компьютеры сами появляются на карте — с моделью и hostname.",
          "Computers appear on the map by themselves, with their model and hostname.",
        ),
      },
      {
        title: L("Le așezi pe etaje", "Расставляете по этажам", "Place them on floors"),
        body: L(
          "Pui fiecare dispozitiv în biroul lui și tipărești etichetele QR.",
          "Размещаете каждое устройство в его кабинете и печатаете QR-метки.",
          "Put each device in its office and print the QR labels.",
        ),
      },
      {
        title: L("Primești alerte", "Получаете оповещения", "Get alerts"),
        body: L(
          "Știi imediat unde e problema, plus raport și jurnal de audit.",
          "Сразу видите, где проблема, плюс отчёт и журнал аудита.",
          "You know right away where the problem is, plus a report and an audit log.",
        ),
      },
    ],
  },
  cta: {
    title: L(
      "Câte calculatoare are firma ta, de fapt?",
      "Сколько компьютеров на самом деле в вашей компании?",
      "How many computers does your company actually have?",
    ),
  },
} as const;

/** The demo request goes to the studio inbox with a subject naming the product. */
export const SOFT_SECURITY_DEMO_HREF = "mailto:office@tbs.md?subject=Demo%20Soft%20Security";

/**
 * Copy of the studio's contact block + footer that closes the Soft Security and IQ-Arena
 * landings (components/intern/products/soft-security/StudioContactFooter.tsx). A social
 * network shows only once the admin fills in its URL (no placeholders in public).
 */
export const STUDIO_CONTACT_COPY = {
  title: L("Contactează-ne", "Свяжитесь с нами", "Contact us"),
  follow: L("Urmărește", "Подписаться", "Follow"),
  phone: L("Telefon", "Телефон", "Phone"),
  email: L("Email", "Email", "Email"),
  telegram: L("Telegram", "Telegram", "Telegram"),
  studio: L("Studio", "Studio", "Studio"),
  productsLabel: L("Produsele studioului", "Продукты студии", "Studio products"),
  copyright: L(
    "© 2026 Think & Build Studio · tbs.md",
    "© 2026 Think & Build Studio · tbs.md",
    "© 2026 Think & Build Studio · tbs.md",
  ),
} as const;
