"""
SQLModel table definitions — the relational schema behind the DB store.

Each editable content list (services, stats, team, partners, contacts, socials, QR
codes) is its own table with a `position` column so the assembled `SiteContent`
preserves the admin's ordering. Contact-form submissions, public reviews and admin users
get their own tables too. These
tables are an implementation detail of `storage/db_store.py`; the API contract lives
in `schemas.py` and never exposes these rows directly.
"""

from typing import Optional

from sqlmodel import Field, SQLModel

from .schemas import PRICE_PLACEHOLDER


class ServiceRow(SQLModel, table=True):
    __tablename__ = "services"

    id: str = Field(primary_key=True)
    name: str = ""
    description: str = ""  # maps to schema field `desc` (a SQL keyword)
    price: str = PRICE_PLACEHOLDER
    estimator_only: bool = False  # maps to schema field `estimatorOnly`
    position: int = 0


class StatRow(SQLModel, table=True):
    __tablename__ = "stats"

    id: str = Field(primary_key=True)
    value: str = ""
    label: str = ""
    position: int = 0


class TeamRow(SQLModel, table=True):
    """A team member, their photo and their own social profiles.

    The photo and the five link columns were added after the table already existed in
    production — ``db.py`` ALTERs them in on boot (``_add_missing_columns``), because
    ``create_all`` never touches a table it did not just create.
    """

    __tablename__ = "team"

    id: str = Field(primary_key=True)
    name: str = ""
    role: str = ""
    bio: str = ""
    photo: str = ""  # bundled asset path or an uploaded /api/uploads/… path
    website: str = ""
    linkedin: str = ""
    instagram: str = ""
    facebook: str = ""
    github: str = ""
    position: int = 0


class SocialRow(SQLModel, table=True):
    """One of the company's social links, rendered as an icon in the footer.

    ``type`` is one of the ``SocialType`` network names (schemas.py); ``url`` starts
    empty and the footer only shows the icon once the admin sets it.
    """

    __tablename__ = "socials"

    id: str = Field(primary_key=True)
    type: str = "website"
    url: str = ""
    position: int = 0


class QrCodeRow(SQLModel, table=True):
    """A QR code from the admin's contact tab: a localized label, a target link and the
    QR image's path. ``label`` holds the JSON ``{"ro","ru","en"}`` like every localized
    column. A table added after launch — ``create_all`` creates it on the first boot of
    an existing database, and it starts empty (we ship no QR codes).
    """

    __tablename__ = "qr_codes"

    id: str = Field(primary_key=True)
    label: str = ""
    url: str = ""
    image: str = ""  # an uploaded /api/uploads/… path or a bundled asset path
    position: int = 0


class ContactRow(SQLModel, table=True):
    __tablename__ = "contacts"

    id: str = Field(primary_key=True)
    type: str = "email"
    value: str = ""
    position: int = 0


class ProjectRow(SQLModel, table=True):
    __tablename__ = "projects"

    id: str = Field(primary_key=True)
    name: str = ""
    tag: str = ""
    description: str = ""  # maps to schema field `desc` (a SQL keyword)
    url: str = ""
    app_store: str = ""  # maps to schema field `appStore`
    play_store: str = ""  # maps to schema field `playStore`
    full_page: str = ""  # maps to schema field `fullPage` (ALTERed in by db.py on boot)
    demo: str = ""  # the demo manifest's path, schema field `demo` (ALTERed in on boot too)
    position: int = 0


class ProjectImageRow(SQLModel, table=True):
    """One screenshot in a project's rotating gallery.

    Images carry no identity of their own (they are just an ordered list of paths), so
    a save replaces a project's images wholesale rather than upserting by id.
    """

    __tablename__ = "project_images"

    id: Optional[int] = Field(default=None, primary_key=True)
    project_id: str = Field(index=True)
    url: str = ""
    position: int = 0


class PartnerRow(SQLModel, table=True):
    """A partner: display name, logo reference and a link to their own site.

    Partners used to be a plain ``list[str]`` (an INTEGER id and a single ``value``
    column). ``db.py`` drops that legacy table on boot so this shape can be created —
    see ``_drop_legacy_partners_table``.
    """

    __tablename__ = "partners"

    id: str = Field(primary_key=True)
    name: str = ""
    logo: str = ""  # bundled asset path or an uploaded /api/uploads/… path
    url: str = ""
    preview: str = ""  # screenshot of the partner's site, revealed on hover
    position: int = 0


class SubmissionRow(SQLModel, table=True):
    __tablename__ = "submissions"

    id: str = Field(primary_key=True)
    name: str = ""
    email: str = ""
    phone: str = ""
    message: str = ""
    project: str = ""
    estimate: str = ""
    created_at: str = ""  # ISO 8601 timestamp
    # Lead classification, driven by the Telegram inline buttons (see app/telegram).
    # One of the STATUSES keys: nou / contactat / oferta / castigat / pierdut.
    status: str = "nou"
    # When the visitor ticked the personal-data consent box (ISO 8601, = created_at). ""
    # on the leads that predate it. ALTERed in by db.py on boot (CONSENT_COLUMNS).
    consent_at: str = ""
    # CRM delivery outbox (see app/crm). ALTERed in by db.py on boot (CRM_COLUMNS).
    # crm_status: "" (never queued — CRM off at submit time, or a pre-CRM row),
    # "pending" (awaiting its first/next attempt), "sent", or "failed" (permanent).
    crm_status: str = ""
    crm_attempts: int = 0
    crm_next_attempt_at: int = 0  # unix seconds; also the claim lease while in flight
    crm_last_error: str = ""  # <= 300 chars, never contains the secret


class FeedbackRow(SQLModel, table=True):
    """A public review from the /feedback page. No IP or other visitor data is kept.

    A table added after launch — ``create_all`` creates it on the first boot of an
    existing database, and it starts empty.
    """

    __tablename__ = "feedback"

    id: str = Field(primary_key=True)
    rating: int
    comment: str = ""
    name: str = ""
    created_at: str = Field(default="", index=True)  # ISO 8601 timestamp


class TelegramTopic(SQLModel, table=True):
    """Maps a service (by its content.ts key) to its Telegram forum topic.

    ``thread_id`` is the ``message_thread_id`` returned by ``createForumTopic`` and is
    reused so all leads for a service land in the same topic.
    """

    __tablename__ = "telegram_topics"

    id: Optional[int] = Field(default=None, primary_key=True)
    service_key: str = Field(index=True, unique=True)
    title: str = ""
    thread_id: Optional[int] = None


class TelegramSetting(SQLModel, table=True):
    """Single-row store for the group chat captured at runtime via ``/register``.

    Only used when ``TELEGRAM_GROUP_CHAT_ID`` is not set in the environment.
    """

    __tablename__ = "telegram_settings"

    id: Optional[int] = Field(default=1, primary_key=True)
    group_chat_id: Optional[str] = None
    is_forum: bool = False


class UserRow(SQLModel, table=True):
    """An admin account with a bcrypt-hashed password."""

    __tablename__ = "users"

    id: Optional[int] = Field(default=None, primary_key=True)
    username: str = Field(index=True, unique=True)
    hashed_password: str = ""
