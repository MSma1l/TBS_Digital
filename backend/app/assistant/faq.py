"""Deterministic FAQ engine — the assistant's answer when the Claude API is off or fails.

A keyword matcher over a fixed set of intents. Matching is case- and diacritics-
insensitive (``ș``/``ş``/``s``, ``ё``/``е`` all compare equal), so a visitor typing
without diacritics is understood. Keywords of 3 characters or fewer must match a whole
word ("ai", "ios", "crm"); longer ones match the start of a word, which doubles as cheap
stemming ("prețuri", "цены", "стоимость" → "pret", "цен", "стоим").

Answers are composed in the request locale from the live ``SiteContent`` wherever the
site has the fact (service prices, project names, contacts), so they never drift from
what the admin published. Only the connective copy lives here.
"""

from __future__ import annotations

import re
import unicodedata
from typing import Dict, List, Optional, Sequence, Tuple

from ..schemas import PRICE_PLACEHOLDER, LocalizedText, SiteContent

Locale = str  # "ro" | "ru" | "en"

# --- matching ------------------------------------------------------------------------


def normalize(value: str) -> str:
    """Lower-case, strip diacritics/accents, collapse whitespace."""
    decomposed = unicodedata.normalize("NFKD", value.lower())
    stripped = "".join(ch for ch in decomposed if not unicodedata.combining(ch))
    return re.sub(r"\s+", " ", stripped).strip()


# Intent -> keywords (any language; normalised at import). Order of the dict is the
# tie-break priority when two intents score the same.
_KEYWORDS: Dict[str, Tuple[str, ...]] = {
    "contacts": (
        "contact", "telefon", "email", "e-mail", "mail", "adresa", "adresă", "sediu",
        "birou", "oficiu", "sunati", "sun", "numar", "unde sunteti", "unde va aflati",
        "unde va gasesc",
        "контакт", "телефон", "почт", "e-mail", "адрес", "офис", "позвон", "номер",
        "где вы", "где наход", "как связ", "связаться",
        "phone", "address", "office", "call", "reach you", "where are you", "get in touch",
    ),
    "prices": (
        "pret", "preturi", "cost", "cat costa", "tarif", "buget", "bani", "euro", "eur",
        "oferta", "ofertă",
        "цен", "стоим", "сколько стоит", "сколько будет", "бюджет", "тариф", "прайс",
        "евро", "расцен",
        "price", "pricing", "how much", "budget", "rate", "rates", "quote", "fee", "fees",
    ),
    "timeline": (
        "termen", "durata", "dureaza", "cat timp", "cand", "saptaman", "deadline",
        "repede", "rapid", "zile",
        "срок", "сколько времени", "долго", "недел", "месяц", "быстро", "когда", "дней",
        "how long", "timeline", "timeframe", "duration", "weeks", "when", "fast",
        "quickly", "days",
    ),
    "mvp": (
        "mvp", "prototip", "startup", "start-up", "produs minim", "versiune minima",
        "прототип", "стартап", "минимальн",
        "prototype", "minimum viable", "proof of concept", "poc",
    ),
    "mobile": (
        "mobil", "ios", "android", "iphone", "app store", "google play", "flutter",
        "react native", "aplicatie mobila", "aplicatii mobile",
        "мобильн", "приложени", "андроид", "айфон",
        "app", "apps", "mobile",
    ),
    "crm": (
        "crm", "erp", "saas", "gestiune", "lead", "abonament", "platforma", "dashboard",
        "срм", "црм", "саас", "учет", "платформ", "дашборд", "подписк",
        "platform", "subscription", "back-office", "backoffice",
    ),
    "ai": (
        "ai", "ia", "inteligenta artificiala", "chatbot", "chat-bot", "bot", "boti",
        "gpt", "asistent", "automatiz", "llm",
        "ии", "искусствен", "нейросет", "чат-бот", "чатбот", "бот", "боты", "ассистент",
        "автоматиз",
        "artificial intelligence", "assistant", "automation", "automate", "bots",
    ),
    "ecommerce": (
        "magazin", "ecommerce", "e-commerce", "comenzi online", "plati online",
        "vanzari online", "cos de cumparaturi",
        "магазин", "интернет-магазин", "онлайн-магазин", "корзин", "оплат",
        "shop", "webshop", "online store", "checkout", "cart", "payments",
    ),
    "web": (
        "site", "website", "landing", "pagina web", "seo", "web",
        "сайт", "лендинг", "веб", "сео",
        "web page", "webpage",
    ),
    "portfolio": (
        "portofoliu", "proiecte", "proiectele", "lucrari", "lucrarile", "exemple",
        "clienti", "cazuri",
        "портфолио", "проекты", "работы", "примеры", "кейс", "клиент",
        "portfolio", "projects", "examples", "case stud", "clients", "your work",
    ),
    "support": (
        "suport", "mentenanta", "intretinere", "garantie", "hosting", "gazduire",
        "actualizar", "update",
        "поддержк", "сопровожд", "гарант", "хостинг", "обновлен",
        "support", "maintenance", "warranty", "updates",
    ),
    "services": (
        "servicii", "serviciile", "ce faceti", "ce oferiti", "cu ce va ocupati",
        "ce puteti",
        "услуг", "что вы делаете", "чем занимаетесь", "что умеете",
        "services", "what do you do", "what do you offer", "what can you",
    ),
    "greeting": (
        "salut", "buna", "buna ziua", "hello", "hi", "hey", "noroc", "servus",
        "привет", "здравств", "добрый день", "добрый вечер", "доброе утро",
        "good morning", "good afternoon", "good evening",
    ),
}


def _compile(keyword: str) -> "re.Pattern[str]":
    kw = re.escape(normalize(keyword))
    tail = r"(?!\w)" if len(normalize(keyword)) <= 3 else ""
    return re.compile(r"(?<!\w)" + kw + tail)


_PATTERNS: Dict[str, List["re.Pattern[str]"]] = {
    intent: [_compile(k) for k in dict.fromkeys(words)]
    for intent, words in _KEYWORDS.items()
}

# Topic intents whose price question can be narrowed to specific services (by id).
_TOPIC_SERVICES: Dict[str, Tuple[str, ...]] = {
    "mobile": ("mobile",),
    "crm": ("crm", "saas", "dashboard"),
    "ai": ("ai", "bot", "automation"),
    "ecommerce": ("shop",),
    "web": ("landing", "site"),
    "mvp": ("custom", "saas"),
}


def score(text: str) -> Dict[str, int]:
    """How many keywords of each intent appear in ``text`` (only intents with hits)."""
    norm = normalize(text)
    hits: Dict[str, int] = {}
    for intent, patterns in _PATTERNS.items():
        n = sum(1 for p in patterns if p.search(norm))
        if n:
            hits[intent] = n
    return hits


def classify(text: str) -> Tuple[Optional[str], Dict[str, int]]:
    """The winning intent (or None) plus the full score table."""
    hits = score(text)
    # A greeting only wins when nothing else was asked ("Salut, cât costă un site?").
    candidates = {k: v for k, v in hits.items() if k != "greeting"} or hits
    if not candidates:
        return None, hits
    order = list(_KEYWORDS)
    best = max(candidates.items(), key=lambda kv: (kv[1], -order.index(kv[0])))
    return best[0], hits


# --- localized copy ------------------------------------------------------------------

OFFER_FORM = {"ro": "„Cere ofertă”", "ru": "«Оставить заявку»", "en": "“Get a quote”"}

TEXTS: Dict[str, Dict[Locale, str]] = {
    "offer_cta": {
        "ro": "Pentru o estimare exactă, completați formularul {form} de pe site",
        "ru": "Для точной оценки заполните форму {form} на сайте",
        "en": "For an exact estimate, fill in the {form} form on the site",
    },
    "offer_cta_email": {
        "ro": " sau scrieți-ne la {email}.",
        "ru": " или напишите нам на {email}.",
        "en": " or write to us at {email}.",
    },
    "prices_intro": {
        "ro": "Prețurile noastre de pornire: {list}.",
        "ru": "Наши стартовые цены: {list}.",
        "en": "Our starting prices: {list}.",
    },
    "prices_focus": {
        "ro": "Preț de pornire: {list}.",
        "ru": "Стартовая цена: {list}.",
        "en": "Starting price: {list}.",
    },
    "prices_note": {
        "ro": "Costul final depinde de funcționalități, design și integrări.",
        "ru": "Итоговая стоимость зависит от функционала, дизайна и интеграций.",
        "en": "The final cost depends on features, design and integrations.",
    },
    "prices_none": {
        "ro": "Costul depinde de funcționalități, design și integrări, așa că îl calculăm pentru fiecare proiect.",
        "ru": "Стоимость зависит от функционала, дизайна и интеграций, поэтому мы рассчитываем её для каждого проекта.",
        "en": "The cost depends on features, design and integrations, so we price each project individually.",
    },
    "timeline": {
        "ro": "Termenul depinde de complexitate: un landing page sau un site de prezentare se face, de obicei, mult mai repede decât o aplicație mobilă, un CRM sau o platformă SaaS. Stabilim etapele și termenul concret după o scurtă discuție despre proiect.",
        "ru": "Срок зависит от сложности: лендинг или сайт-визитка обычно делаются значительно быстрее, чем мобильное приложение, CRM или SaaS-платформа. Этапы и конкретный срок мы согласуем после короткого обсуждения проекта.",
        "en": "The timeline depends on complexity: a landing page or a presentation site is usually much quicker than a mobile app, a CRM or a SaaS platform. We agree on the stages and a concrete deadline after a short conversation about the project.",
    },
    "mvp": {
        "ro": "Da, construim MVP-uri: pornim de la funcțiile esențiale, lansăm rapid și extindem produsul pe baza feedback-ului real al utilizatorilor.",
        "ru": "Да, мы делаем MVP: начинаем с ключевых функций, быстро запускаемся и развиваем продукт на основе реальной обратной связи пользователей.",
        "en": "Yes, we build MVPs: we start with the core features, launch quickly and grow the product based on real user feedback.",
    },
    "mobile": {
        "ro": "Dezvoltăm aplicații mobile pentru iOS și Android — native sau cross-platform — de la design și dezvoltare până la publicarea în App Store și Google Play.",
        "ru": "Мы разрабатываем мобильные приложения для iOS и Android — нативные или кроссплатформенные — от дизайна и разработки до публикации в App Store и Google Play.",
        "en": "We build mobile apps for iOS and Android — native or cross-platform — from design and development through to publishing on the App Store and Google Play.",
    },
    "crm": {
        "ro": "Creăm CRM-uri personalizate și platforme SaaS: gestiunea clienților, lead-urilor și vânzărilor, rapoarte, roluri și integrări cu sistemele pe care le folosiți deja.",
        "ru": "Мы создаём CRM под ваш бизнес и SaaS-платформы: учёт клиентов, лидов и продаж, отчёты, роли и интеграции с системами, которыми вы уже пользуетесь.",
        "en": "We build custom CRMs and SaaS platforms: managing clients, leads and sales, reports, roles and integrations with the tools you already use.",
    },
    "ai": {
        "ro": "Automatizăm procesele repetitive și construim asistenți AI și chatboți care răspund clienților, procesează cereri și se integrează cu site-ul, CRM-ul sau messengerele voastre.",
        "ru": "Мы автоматизируем рутинные процессы и создаём AI-ассистентов и чат-ботов, которые отвечают клиентам, обрабатывают заявки и интегрируются с вашим сайтом, CRM или мессенджерами.",
        "en": "We automate repetitive processes and build AI assistants and chatbots that answer customers, handle requests and integrate with your website, CRM or messengers.",
    },
    "ecommerce": {
        "ro": "Facem magazine online complete: catalog, coș, plăți online, gestiunea stocurilor și un panou de administrare ușor de folosit.",
        "ru": "Мы делаем интернет-магазины под ключ: каталог, корзина, онлайн-оплата, учёт остатков и удобная панель администратора.",
        "en": "We build complete online shops: catalogue, cart, online payments, stock management and an easy-to-use admin panel.",
    },
    "web": {
        "ro": "Facem landing page-uri și site-uri de prezentare rapide, adaptate pentru mobil și optimizate SEO, cu un panou din care vă actualizați singuri conținutul.",
        "ru": "Мы делаем быстрые лендинги и сайты-визитки, адаптированные под мобильные устройства и оптимизированные для SEO, с панелью, где вы сами обновляете контент.",
        "en": "We build fast landing pages and presentation websites, mobile-friendly and SEO-optimised, with a panel where you can update the content yourself.",
    },
    "services_list": {
        "ro": "TBS Digital oferă: {list}.",
        "ru": "TBS Digital предлагает: {list}.",
        "en": "TBS Digital offers: {list}.",
    },
    "services_generic": {
        "ro": "TBS Digital dezvoltă site-uri și landing page-uri, magazine online, aplicații mobile, CRM-uri și platforme SaaS, automatizări și asistenți AI, plus design de brand și UI.",
        "ru": "TBS Digital разрабатывает сайты и лендинги, интернет-магазины, мобильные приложения, CRM и SaaS-платформы, автоматизацию и AI-ассистентов, а также дизайн бренда и интерфейсов.",
        "en": "TBS Digital builds websites and landing pages, online shops, mobile apps, CRMs and SaaS platforms, automation and AI assistants, plus brand and UI design.",
    },
    "contacts": {
        "ro": "Ne puteți contacta: {list}. Suntem în Chișinău, Moldova.",
        "ru": "Связаться с нами: {list}. Мы находимся в Кишинёве, Молдова.",
        "en": "You can reach us: {list}. We are based in Chișinău, Moldova.",
    },
    "contacts_none": {
        "ro": "Suntem în Chișinău, Moldova.",
        "ru": "Мы находимся в Кишинёве, Молдова.",
        "en": "We are based in Chișinău, Moldova.",
    },
    "contact_labels": {
        "ro": "email {v}|telefon {v}|adresă {v}",
        "ru": "email {v}|телефон {v}|адрес {v}",
        "en": "email {v}|phone {v}|address {v}",
    },
    "portfolio": {
        "ro": "Câteva proiecte livrate: {list}. Le găsiți pe toate în secțiunea Portofoliu a site-ului.",
        "ru": "Несколько реализованных проектов: {list}. Все они есть в разделе «Портфолио» на сайте.",
        "en": "A few delivered projects: {list}. You can find them all in the Portfolio section of the site.",
    },
    "portfolio_none": {
        "ro": "Proiectele noastre le găsiți în secțiunea Portofoliu a site-ului.",
        "ru": "Наши проекты можно посмотреть в разделе «Портфолио» на сайте.",
        "en": "You can see our projects in the Portfolio section of the site.",
    },
    "support": {
        "ro": "Da, după lansare oferim suport și mentenanță: remediem erori, facem actualizări, ne ocupăm de hosting și dezvoltăm funcții noi.",
        "ru": "Да, после запуска мы обеспечиваем поддержку и сопровождение: исправляем ошибки, делаем обновления, берём на себя хостинг и развиваем новые функции.",
        "en": "Yes, after launch we provide support and maintenance: fixing bugs, updates, hosting and new features.",
    },
    "greeting": {
        "ro": "Bună! Sunt asistentul TBS Digital. Vă pot spune despre serviciile, prețurile, termenele și proiectele noastre — ce vă interesează?",
        "ru": "Здравствуйте! Я ассистент TBS Digital. Могу рассказать о наших услугах, ценах, сроках и проектах — что вас интересует?",
        "en": "Hi! I'm the TBS Digital assistant. I can tell you about our services, prices, timelines and projects — what are you interested in?",
    },
    "unknown": {
        "ro": "Mulțumim pentru întrebare! Nu am un răspuns precis aici, dar echipa noastră vă va ajuta cu plăcere.",
        "ru": "Спасибо за вопрос! У меня нет точного ответа, но наша команда с радостью поможет.",
        "en": "Thanks for your question! I don't have a precise answer here, but our team will gladly help.",
    },
}

# Intents whose answer is a fixed paragraph plus the offer call-to-action.
_STATIC_WITH_CTA = ("timeline", "mvp", "support")
_TOPICS = ("mobile", "crm", "ai", "ecommerce", "web")


# --- composing from live content ------------------------------------------------------


def loc(value: LocalizedText, locale: Locale) -> str:
    """A localized field in ``locale``, falling back to Romanian (the source language)."""
    return (getattr(value, locale, "") or value.ro or "").strip()


def _t(key: str, locale: Locale) -> str:
    table = TEXTS[key]
    return table.get(locale) or table["ro"]


def _has_price(price: str) -> bool:
    return bool(price) and price != PRICE_PLACEHOLDER


def price_entries(
    content: SiteContent, locale: Locale, ids: Optional[Sequence[str]] = None
) -> List[str]:
    """``"Name — de la 150€"`` for each priced service (all public ones, or ``ids``)."""
    out: List[str] = []
    services = content.services
    if ids is not None:
        by_id = {s.id: s for s in services}
        services = [by_id[i] for i in ids if i in by_id]
    else:
        services = [s for s in services if not s.estimatorOnly]
    for s in services:
        name, price = loc(s.name, locale), loc(s.price, locale)
        if name and _has_price(price):
            out.append(f"{name} — {price}")
    return out


def office_email(content: SiteContent) -> str:
    for c in content.contacts:
        if c.type == "email" and c.value.strip():
            return c.value.strip()
    return ""


def offer_cta(content: SiteContent, locale: Locale) -> str:
    cta = _t("offer_cta", locale).format(form=OFFER_FORM.get(locale, OFFER_FORM["ro"]))
    email = office_email(content)
    if email:
        return cta + _t("offer_cta_email", locale).format(email=email)
    return cta + "."


def contact_entries(content: SiteContent, locale: Locale) -> List[str]:
    email_l, phone_l, other_l = _t("contact_labels", locale).split("|")
    label = {"email": email_l, "phone": phone_l, "other": other_l}
    out: List[str] = []
    for c in content.contacts:
        value = c.value.strip()
        if not value:
            continue
        # An "other" contact may be a link rather than an address: show it bare.
        is_link = c.type == "other" and value.lower().startswith(("http://", "https://"))
        out.append(value if is_link else label[c.type].format(v=value))
    return out


def _join(parts: Sequence[str]) -> str:
    return " ".join(p.strip() for p in parts if p and p.strip())


def _prices_answer(content: SiteContent, locale: Locale, hits: Dict[str, int]) -> str:
    focus: List[str] = []
    for topic, ids in _TOPIC_SERVICES.items():
        if topic in hits:
            focus.extend(i for i in ids if i not in focus)
    if focus:
        entries = price_entries(content, locale, focus)
        if entries:
            return _join([
                _t("prices_focus", locale).format(list="; ".join(entries)),
                _t("prices_note", locale),
                offer_cta(content, locale),
            ])
    entries = price_entries(content, locale)
    if not entries:
        return _join([_t("prices_none", locale), offer_cta(content, locale)])
    return _join([
        _t("prices_intro", locale).format(list="; ".join(entries)),
        _t("prices_note", locale),
        offer_cta(content, locale),
    ])


def answer(text: str, locale: Locale, content: SiteContent) -> str:
    """The FAQ reply to the visitor's question ``text``, in ``locale``."""
    if locale not in OFFER_FORM:
        locale = "ro"
    intent, hits = classify(text)

    if intent == "prices":
        return _prices_answer(content, locale, hits)

    if intent in _TOPICS:
        entries = price_entries(content, locale, _TOPIC_SERVICES[intent])
        price = _t("prices_focus", locale).format(list="; ".join(entries)) if entries else ""
        return _join([_t(intent, locale), price, offer_cta(content, locale)])

    if intent in _STATIC_WITH_CTA:
        return _join([_t(intent, locale), offer_cta(content, locale)])

    if intent == "services":
        names = [loc(s.name, locale) for s in content.services if not s.estimatorOnly]
        names = [n for n in names if n]
        first = (
            _t("services_list", locale).format(list=", ".join(names))
            if names
            else _t("services_generic", locale)
        )
        return _join([first, offer_cta(content, locale)])

    if intent == "contacts":
        entries = contact_entries(content, locale)
        first = (
            _t("contacts", locale).format(list="; ".join(entries))
            if entries
            else _t("contacts_none", locale)
        )
        return _join([first, offer_cta(content, locale)])

    if intent == "portfolio":
        names = [p.name.strip() for p in content.projects if p.name.strip()][:8]
        first = (
            _t("portfolio", locale).format(list=", ".join(names))
            if names
            else _t("portfolio_none", locale)
        )
        return _join([first, offer_cta(content, locale)])

    if intent == "greeting":
        return _t("greeting", locale)

    return _join([_t("unknown", locale), offer_cta(content, locale)])
