"""
Pydantic schemas — the API contract.

These mirror the frontend's `SiteData` type in `lib/siteContent.tsx` field-for-field,
so `GET /api/content` and `PUT /api/content` are a drop-in for the current localStorage
store. Keep them in sync if the frontend shape changes.
"""

import html
import re
from typing import Annotated, List, Literal, Optional

from pydantic import AfterValidator, BaseModel, EmailStr, Field, StrictBool, model_validator

from .validators import IdStr, LinkStr, PhoneStr, SitePathStr, text, validate_contact_value

# Stored e-mail from the contact form. ``EmailStr`` first enforces a valid address
# (so the endpoint still 422s on garbage), then — for symmetry with every other
# stored free-text field — we HTML-escape the validated value so it can never carry
# active markup into whatever renders the leads list. A valid address has no HTML
# metacharacters, so this is a no-op in practice; it is defence in depth, applied at
# the same write boundary as ``validators.text()``.
StoredEmail = Annotated[EmailStr, AfterValidator(html.escape)]

ContactType = Literal["email", "phone", "other"]

# The networks one of the company's social links can point at. Anything else is rejected
# (422). WhatsApp and Viber are http(s) links too (https://wa.me/…), like any LinkStr.
SocialType = Literal[
    "website",
    "linkedin",
    "instagram",
    "facebook",
    "github",
    "telegram",
    "tiktok",
    "youtube",
    "whatsapp",
    "viber",
]

# Placeholder price shown before the admin sets a real one (matches content.ts).
PRICE_PLACEHOLDER = "..."

# Defence in depth: cap how many items a single PUT can push into any content list,
# so the write endpoint can't be used to flood the DB.
MAX_LIST_ITEMS = 200

# A project card rotates through a handful of screenshots; this bounds the nested list
# so one project can't smuggle in thousands of images past MAX_LIST_ITEMS.
MAX_PROJECT_IMAGES = 12

# Free-text length caps (see validators.text() — trims, blocks control chars,
# HTML-escapes, and enforces the cap).
Name = text(120)
Role = text(120)
ShortLabel = text(80)
Price = text(40)
Description = text(2000)
Bio = text(2000)
ContactValue = text(254)
Tag = text(40)  # a project's category chip, e.g. "WEB" / "APLICAȚIE MOBILĂ"
ProjectDesc = text(600)

# Each localized sub-value is sanitised (trim / escape / cap) like any stored text. One cap
# (2000) covers every localized field; the frontend enforces the tighter per-field limits.
LocalizedValue = text(2000)


class LocalizedText(BaseModel):
    """A piece of admin content in all three site languages.

    Romanian is the source/fallback: the frontend resolves a field as
    ``value[locale] || value.ro``, so a missing ru/en degrades to Romanian, never to blank.

    Accepts a plain string on input and coerces it to ``{ro: <string>}`` — so content saved
    before localization (and any client that still sends a bare string) keeps working
    without a migration. ``db_store`` does the same coercion when it reads a legacy value.
    """

    ro: LocalizedValue = ""
    ru: LocalizedValue = ""
    en: LocalizedValue = ""

    @model_validator(mode="before")
    @classmethod
    def _coerce_plain_string(cls, value):
        return {"ro": value} if isinstance(value, str) else value


def _loc(ro: str = "") -> LocalizedText:
    """Build a LocalizedText with only Romanian set (ru/en fall back to it)."""
    return LocalizedText(ro=ro)


class Stat(BaseModel):
    id: IdStr
    value: ShortLabel = ""  # a number like "50+"/"98%" — same in every language
    label: LocalizedText = Field(default_factory=LocalizedText)


class Service(BaseModel):
    id: IdStr
    name: LocalizedText = Field(default_factory=LocalizedText)
    desc: LocalizedText = Field(default_factory=LocalizedText)
    price: LocalizedText = Field(default_factory=lambda: _loc(PRICE_PLACEHOLDER))
    estimatorOnly: bool = False  # in the estimator, but not on the /03 grid


class TeamMember(BaseModel):
    """One person on the /05 team grid.

    ``photo`` is either a bundled asset or the path returned by the photo upload
    (``/api/uploads/…``); the rest are that person's own profiles. All optional — a card
    with no photo falls back to its initials, and only the links that are set render as
    icons. Links are validated, never escaped (see validators.LinkStr).
    """

    id: IdStr
    name: Name = ""  # a person's name — a proper noun, not translated
    role: LocalizedText = Field(default_factory=LocalizedText)
    bio: LocalizedText = Field(default_factory=LocalizedText)
    photo: LinkStr = ""
    website: LinkStr = ""
    linkedin: LinkStr = ""
    instagram: LinkStr = ""
    facebook: LinkStr = ""
    github: LinkStr = ""


class Social(BaseModel):
    """One of the company's own social links, shown in the footer.

    The footer renders the icon for ``type`` only once ``url`` is set, so a social with
    an empty url is simply a slot the admin has not filled in yet.
    """

    id: IdStr
    type: SocialType = "website"
    url: LinkStr = ""


class Project(BaseModel):
    """A delivered project shown on the /04 grid and on /portofoliu.

    ``images`` is the project's gallery, and ``images[0]`` is the picture the cards and
    /portofoliu's screen show; each entry is either a bundled asset (``/projects/…``) or
    an uploaded path (``/api/uploads/…``). ``fullPage`` is a capture of the whole site,
    top to bottom (1080px wide — see the capture upload in routers/uploads.py), that
    /portofoliu's screen scrolls through; a project without one leaves it empty and the
    screen shows ``images[0]``. ``demo`` names the project's interactive demo on that
    screen: a static manifest the site serves (``/projects/demo/<id>/demo.json``, made by
    ``tools/site-demo/``, parsed by ``lib/siteDemo.ts``) of a few of its pages with their
    links and buttons; empty means no demo. ``url`` links to the live product;
    ``appStore`` / ``playStore`` are the mobile download links, and a card only shows the
    store button whose link is set (so a web-only project simply has neither).
    """

    id: IdStr
    name: Name = ""  # a product name (BizCheck, IQ Arena…) — a proper noun, not translated
    tag: LocalizedText = Field(default_factory=LocalizedText)
    desc: LocalizedText = Field(default_factory=LocalizedText)
    url: LinkStr = ""
    appStore: LinkStr = ""
    playStore: LinkStr = ""
    images: List[LinkStr] = Field(
        default_factory=list, max_length=MAX_PROJECT_IMAGES
    )
    fullPage: LinkStr = ""
    demo: SitePathStr = ""


class Partner(BaseModel):
    """A business partner shown in the /06 strip and the footer.

    ``logo`` is either a bundled asset (``/partners/crowe.png``) or the path returned
    by the logo upload (``/api/uploads/…``); ``url`` links to the partner's own site.
    ``preview`` is a screenshot of that site, revealed on hover (and shown outright on
    mobile, where there is no hover). All three are optional — a partner with no logo
    falls back to its name as a wordmark, and one with no preview simply doesn't reveal
    anything.
    """

    id: IdStr
    name: Name = ""
    logo: LinkStr = ""
    url: LinkStr = ""
    preview: LinkStr = ""


class QrCode(BaseModel):
    """A QR code the admin adds (contact tab); the site draws it once ``image`` is set.

    ``label`` names it in every language (e.g. "Telegram"); ``url`` is where the code
    points; ``image`` is the picture itself — the path the image upload returns
    (``/api/uploads/…``) or a bundled asset. All optional. ``url`` and ``image`` are
    links, so they are validated, never escaped (see validators.LinkStr) — exactly like a
    partner's ``logo``/``url``: a dangerous scheme, a protocol-relative ``//host`` or an
    attribute breakout is a 422.
    """

    id: IdStr
    label: LocalizedText = Field(default_factory=LocalizedText)
    url: LinkStr = ""
    image: LinkStr = ""


class Contact(BaseModel):
    id: IdStr
    type: ContactType = "email"
    value: ContactValue = ""

    @model_validator(mode="after")
    def _check_value(self) -> "Contact":
        # Reject unsafe URL schemes and enforce email/phone/http(s) shape by type.
        validate_contact_value(self.value, self.type)
        return self


class SiteContent(BaseModel):
    """The whole editable content blob — one document, matches the admin's Save."""

    stats: List[Stat] = Field(default_factory=list, max_length=MAX_LIST_ITEMS)
    services: List[Service] = Field(default_factory=list, max_length=MAX_LIST_ITEMS)
    team: List[TeamMember] = Field(default_factory=list, max_length=MAX_LIST_ITEMS)
    projects: List[Project] = Field(default_factory=list, max_length=MAX_LIST_ITEMS)
    partners: List[Partner] = Field(default_factory=list, max_length=MAX_LIST_ITEMS)
    contacts: List[Contact] = Field(default_factory=list, max_length=MAX_LIST_ITEMS)
    socials: List[Social] = Field(default_factory=list, max_length=MAX_LIST_ITEMS)
    qrCodes: List[QrCode] = Field(default_factory=list, max_length=MAX_LIST_ITEMS)


def _consent_given(value: bool) -> bool:
    if value is not True:
        raise ValueError("Consent to personal-data processing is required")
    return value


# The form's "Sunt de acord cu prelucrarea datelor personale…" checkbox (Legea 133/2011,
# GDPR art. 6/7). StrictBool first, so `1` / `"true"` are not taken as a yes — consent has
# to be an explicit JSON `true`; missing or `false` is a 422, whatever the frontend did.
ConsentFlag = Annotated[StrictBool, AfterValidator(_consent_given)]


class ContactSubmissionBase(BaseModel):
    """The lead fields shared by the incoming payload and the stored record."""

    name: text(120, required=True)  # required + non-empty after trim
    email: StoredEmail = Field(max_length=254)
    phone: PhoneStr = ""
    message: text(5000, required=True)  # required + non-empty after trim
    project: Name = ""  # selected project name from the estimator
    estimate: ShortLabel = ""  # attached price estimate label


class ContactSubmissionIn(ContactSubmissionBase):
    """Incoming payload from the site's contact form (+ estimator context)."""

    consent: ConsentFlag  # required, and only ever `true`


class ContactSubmission(ContactSubmissionBase):
    # Not a subclass of ContactSubmissionIn: a stored record carries *when* consent was
    # given, not the flag, and the leads that predate the checkbox have none.
    id: IdStr
    created_at: str  # ISO 8601 timestamp
    status: str = "nou"  # lead classification (see app/telegram STATUSES)
    # Server time the visitor's consent arrived with the lead ("" = a pre-consent lead).
    consent_at: str = ""


class AdminContactSubmission(ContactSubmission):
    """A submission as the admin panel sees it — adds the CRM delivery state.

    Kept off the public ``POST /api/contact`` response on purpose: a visitor has no use
    for (and should not learn about) the internal CRM integration.
    """

    # "" (not queued) · "pending" · "sent" · "failed" — see app/crm.
    crm_status: str = ""


# --- public reviews (/api/feedback) ---
class FeedbackIn(BaseModel):
    """Incoming payload from the /feedback page. Only the rating is mandatory."""

    # strict: `true`, "5" and 5.0 are a 422, not silently turned into stars.
    rating: int = Field(strict=True, ge=1, le=5)
    comment: text(500) = ""
    name: text(80) = ""


class FeedbackItem(BaseModel):
    id: str
    rating: int
    comment: str
    name: str
    created_at: str  # ISO 8601 timestamp


class FeedbackPage(BaseModel):
    """``average`` and ``count`` cover every review, not just the returned page."""

    average: Optional[float]  # 1 decimal; null while there are no reviews
    count: int
    items: List[FeedbackItem]


# --- auth ---
class LoginRequest(BaseModel):
    # Length caps only — credentials are never stored/rendered, so no escaping.
    username: str = Field(min_length=1, max_length=150)
    password: str = Field(min_length=1, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class AdminInfo(BaseModel):
    username: str


# --- uploads ---
class UploadResponse(BaseModel):
    """Where the stored file is served from, e.g. ``/api/uploads/<uuid>.png``."""

    url: str


# --- site chat assistant (POST /api/assistant) ---
# How much of the conversation the assistant looks at: the last N turns. A longer history
# is accepted (and trimmed) up to ASSISTANT_MAX_INCOMING, so a widget that sends its whole
# transcript keeps working; beyond that it is a 422 (the body-size cap bounds it too).
ASSISTANT_HISTORY = 10
ASSISTANT_MAX_INCOMING = 50
ASSISTANT_MESSAGE_MAX = 1000

AssistantLocale = Literal["ro", "ru", "en"]

# An HTML/XML tag (``<script>``, ``</b>``, ``<!-- ``, ``<img src=x onerror=…>``) or a
# dangerous URL scheme. A visitor's chat question has no business carrying either, so it is
# rejected outright (422) rather than forwarded to the model. A bare "<" ("buget < 500€")
# is still fine — only something shaped like a tag matches.
_MARKUP_RE = re.compile(r"<\s*[/!?]?\s*[A-Za-z][^>]*>|<!--", re.S)
# ``data:`` only in its URL shape (``data:text/html,…``): Romanian "data: 12 mai" is a date.
_SCHEME_RE = re.compile(r"\b(?:javascript|vbscript)\s*:|\bdata:[\w.+-]+/[\w.+-]+", re.I)


class AssistantMessage(BaseModel):
    role: Literal["user", "assistant"]
    # Trimmed, control characters rejected, non-empty, at most 1000 chars.
    content: text(ASSISTANT_MESSAGE_MAX, required=True)

    @model_validator(mode="after")
    def _no_markup_from_visitor(self) -> "AssistantMessage":
        # Only the visitor's own turns are checked: an "assistant" turn is our earlier
        # reply echoed back, and failing the whole chat over it would help nobody.
        if self.role == "user" and (
            _MARKUP_RE.search(self.content) or _SCHEME_RE.search(self.content)
        ):
            raise ValueError("message must not contain markup or script links")
        return self


class AssistantRequest(BaseModel):
    locale: AssistantLocale = "ro"
    messages: List[AssistantMessage] = Field(
        min_length=1, max_length=ASSISTANT_MAX_INCOMING
    )

    @model_validator(mode="after")
    def _last_from_user_and_trim(self) -> "AssistantRequest":
        if self.messages[-1].role != "user":
            raise ValueError("the last message must be from the user")
        self.messages = self.messages[-ASSISTANT_HISTORY:]
        return self


class AssistantReply(BaseModel):
    reply: str
    source: Literal["ai", "faq"]
