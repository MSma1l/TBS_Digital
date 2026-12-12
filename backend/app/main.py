import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

from .config import get_settings

settings = get_settings()
logger = logging.getLogger("app.telegram")

# Defence in depth: reject absurdly large request bodies outright (before parsing),
# so a huge JSON payload can't be used to exhaust memory. The per-list caps in
# SiteContent (MAX_LIST_ITEMS) further bound how much a valid PUT can store.
MAX_BODY_BYTES = 1_000_000  # 1 MB

# The image upload is the one endpoint whose body is legitimately large — a screenshot
# straight off a phone easily clears 1 MB. It gets its own, higher ceiling: the route is
# admin-only and rate-limited, and the image is decoded, downscaled and re-encoded on
# arrival (routers/uploads.py), so what actually lands on disk is a few dozen KB.
MAX_UPLOAD_BODY_BYTES = 10_000_000  # 10 MB
UPLOAD_PATH = "/api/admin/uploads"

# The public chat endpoint takes at most a few short messages (schemas.AssistantRequest:
# 1000 chars each, history trimmed to the last 10), so its ceiling is far tighter.
MAX_ASSISTANT_BODY_BYTES = 64_000  # 64 KB
ASSISTANT_PATH = "/api/assistant"

# A public review is a rating, a short comment and a name (schemas.FeedbackIn).
MAX_FEEDBACK_BODY_BYTES = 16_000  # 16 KB
FEEDBACK_PATH = "/api/feedback"


def _body_limit_for(path: str) -> int:
    if path.startswith(UPLOAD_PATH):
        return MAX_UPLOAD_BODY_BYTES
    if path.startswith(ASSISTANT_PATH):
        return MAX_ASSISTANT_BODY_BYTES
    if path.startswith(FEEDBACK_PATH):
        return MAX_FEEDBACK_BODY_BYTES
    return MAX_BODY_BYTES


def _client_ip(request: Request) -> str:
    """Rate-limit key: the real client IP, resistant to X-Forwarded-For spoofing.

    X-Forwarded-For is client-controllable, and the shared nginx uses
    ``$proxy_add_x_forwarded_for`` which *appends* the peer it saw — so the chain is
    ``<whatever the client sent…>, <real client as nginx saw it>``. The trustworthy entry
    is therefore the one the trusted proxy added: the Nth from the **right**, where N is the
    number of proxies in front (``trusted_proxy_count``). Taking the left-most entry (the
    old behaviour) trusted a value the attacker fully controls, letting them mint a fresh
    rate-limit bucket per request and defeat the login/contact/upload limits outright.

    With ``trusted_proxy_count = 0`` we ignore the header entirely and use the socket peer.
    """
    hops = settings.trusted_proxy_count
    if hops > 0:
        forwarded = request.headers.get("x-forwarded-for")
        if forwarded:
            parts = [p.strip() for p in forwarded.split(",") if p.strip()]
            # The proxy the app trusts sits `hops` from the right; that entry is the
            # furthest-left address that trusted infrastructure actually vouched for.
            if len(parts) >= hops:
                return parts[-hops]
    return get_remote_address(request)


# One process-wide limiter. Defined *before* the router imports below so the routers
# can import this instance for their @limiter.limit(...) decorators without a cycle.
limiter = Limiter(key_func=_client_ip, enabled=settings.rate_limit_enabled)
# Explicit: tests set RATE_LIMIT_ENABLED=false so repeated calls never hit 429.
limiter.enabled = settings.rate_limit_enabled

from .db import create_db_and_tables  # noqa: E402
from .routers import assistant, auth, contact, content, feedback, uploads  # noqa: E402
from .seed import seed_database  # noqa: E402
from .telegram.worker import run_worker  # noqa: E402
from .crm.worker import run_worker as run_crm_worker  # noqa: E402


class BodySizeLimitMiddleware:
    """Pure-ASGI guard capping the request body, per route.

    Unlike a Content-Length-only check, this also caps chunked / missing-length
    bodies: it buffers the incoming body with a hard ceiling and returns 413 the
    moment the ceiling is crossed, regardless of what the header claims. The buffered
    body is then replayed to the downstream app so normal parsing is unaffected.

    The ceiling depends on the path (``limit_for``): JSON endpoints get the tight
    default, while the admin image upload — whose body is *supposed* to be an image —
    gets a larger one.
    """

    def __init__(self, app, limit_for=_body_limit_for) -> None:
        self.app = app
        self.limit_for = limit_for

    async def __call__(self, scope, receive, send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        max_body_bytes = self.limit_for(scope.get("path", ""))

        # Fast path: reject on a declared, over-large Content-Length.
        for name, value in scope.get("headers") or []:
            if name == b"content-length":
                try:
                    if int(value) > max_body_bytes:
                        await self._reject(send)
                        return
                except ValueError:
                    pass
                break

        # Buffer the body with a hard ceiling (covers chunked / missing length).
        body = b""
        more_body = True
        while more_body:
            message = await receive()
            if message["type"] != "http.request":
                # e.g. http.disconnect — hand control back to the app unchanged.
                await self._replay(scope, receive, send, body, trailing=message)
                return
            body += message.get("body", b"")
            more_body = message.get("more_body", False)
            if len(body) > max_body_bytes:
                await self._reject(send)
                return

        await self._replay(scope, receive, send, body)

    async def _replay(self, scope, receive, send, body, trailing=None) -> None:
        sent = False

        async def replay_receive():
            nonlocal sent
            if not sent:
                sent = True
                if trailing is not None:
                    return trailing
                return {
                    "type": "http.request",
                    "body": body,
                    "more_body": False,
                }
            return await receive()

        await self.app(scope, replay_receive, send)

    @staticmethod
    async def _reject(send) -> None:
        payload = b'{"detail":"Request body too large"}'
        await send(
            {
                "type": "http.response.start",
                "status": 413,
                "headers": [
                    (b"content-type", b"application/json"),
                    (b"content-length", str(len(payload)).encode()),
                ],
            }
        )
        await send({"type": "http.response.body", "body": payload})


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create tables, seed content/admin, and run the Telegram + CRM workers (if enabled)."""
    create_db_and_tables()
    seed_database()

    tasks = []
    if settings.telegram_is_enabled:
        tasks.append(asyncio.create_task(run_worker()))
        logger.info("Telegram long-poll worker scheduled.")
    if settings.crm_is_enabled:
        tasks.append(asyncio.create_task(run_crm_worker()))
    elif settings.crm_leads_url or settings.crm_leads_secret:
        # Half-configured: say so loudly (WARNING reaches `docker logs`), never which value.
        logging.getLogger("app.crm").warning(
            "CRM integration disabled: CRM_LEADS_URL and CRM_LEADS_SECRET must both be set."
        )

    try:
        yield
    finally:
        for task in tasks:
            task.cancel()
            try:
                await task
            except asyncio.CancelledError:
                pass


# In production the interactive docs and the OpenAPI schema are turned off: they would
# hand an attacker the full endpoint/parameter map, and nginx only proxies `/api/` so they
# add nothing operationally. Left on in development, where they are useful.
_docs_kwargs = (
    {"docs_url": None, "redoc_url": None, "openapi_url": None}
    if settings.is_production
    else {}
)

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description=(
        "Content + contact API for the TBS Digital site. "
        "Persistence is a SQL database (SQLModel); see backend/README.md."
    ),
    lifespan=lifespan,
    **_docs_kwargs,
)

# Rate limiter wiring: expose the limiter on app.state (slowapi's handler reads it)
# and register the 429 handler.
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)


# The API returns JSON, never HTML, so it needs no scripts, styles, images or framing at
# all — the strictest possible CSP. This is the backstop for the admin JWT living in
# localStorage: if reflected content ever slipped through a `/api` response, nothing in it
# could execute or phone home. (The HTML pages are served by Next, which sets its own CSP —
# see next.config.ts.)
_API_CSP = (
    "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
)
_SECURITY_HEADERS = {
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": _API_CSP,
}

# CORS (innermost of our three). Auth is a Bearer token (no cookies), so credentials
# must stay off — that also lets the configured allow-list stay strict.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

# Body-size cap sits above CORS.
app.add_middleware(BodySizeLimitMiddleware)


# Security headers on every response. Registered last => outermost middleware, so it
# also stamps error responses (413 body-limit, 429 rate-limit, CORS preflight).
@app.middleware("http")
async def security_headers(request: Request, call_next) -> Response:
    response = await call_next(request)
    for header, value in _SECURITY_HEADERS.items():
        response.headers.setdefault(header, value)
    # HSTS only in production — never on local http, where it would pin the browser
    # to https and break development.
    if settings.is_production:
        response.headers.setdefault(
            "Strict-Transport-Security",
            "max-age=63072000; includeSubDomains",
        )
    return response

app.include_router(auth.router)
app.include_router(content.router)
app.include_router(contact.router)
app.include_router(uploads.router)
app.include_router(assistant.router)
app.include_router(feedback.router)

# Serve the uploaded partner logos. They live under DATA_DIR (a persistent volume), and
# only ever hold raster images the upload endpoint has already vetted by magic bytes.
# The security-headers middleware above still applies, so they are served `nosniff`.
app.mount(
    "/api/uploads",
    StaticFiles(directory=uploads.uploads_dir()),
    name="uploads",
)


@app.get("/health", tags=["meta"])
def health():
    return {"status": "ok", "service": settings.app_name}
