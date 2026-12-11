"""POST /api/assistant — FAQ engine, validation, AI path (SDK mocked), fallbacks, rate limit."""

import os
import tempfile
from types import SimpleNamespace
from unittest.mock import AsyncMock

_DB_FILE = os.path.join(tempfile.mkdtemp(prefix="tbs-test-"), "test.db")
os.environ.setdefault("DATABASE_URL", f"sqlite:///{_DB_FILE}")
os.environ.setdefault("ADMIN_USERNAME", "admin")
os.environ.setdefault("ADMIN_PASSWORD", "test-pass")
os.environ.setdefault("JWT_SECRET", "test-secret")

import anthropic  # noqa: E402
import httpx  # noqa: E402
import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.assistant import faq, service  # noqa: E402
from app.config import get_settings  # noqa: E402
from app.defaults import default_content  # noqa: E402
from app.main import app, limiter  # noqa: E402

URL = "/api/assistant"


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture
def content():
    return default_content()


def _ask(client, text, locale="ro", history=None, headers=None):
    messages = list(history or []) + [{"role": "user", "content": text}]
    return client.post(URL, json={"locale": locale, "messages": messages}, headers=headers)


def _live_prices(client, locale):
    """The live services' localized prices, straight from GET /api/content."""
    data = client.get("/api/content").json()
    out = []
    for s in data["services"]:
        price = s["price"].get(locale) or s["price"]["ro"]
        if price and price != "..." and not s.get("estimatorOnly"):
            out.append(price)
    return out


# --- FAQ engine --------------------------------------------------------------------


@pytest.mark.parametrize(
    "locale,question,marker",
    [
        ("ro", "Cât costă un site?", "de la"),
        ("ru", "Сколько стоит разработка?", "от"),
        ("en", "How much does it cost?", "from"),
    ],
)
def test_faq_answers_prices_from_live_content(client, locale, question, marker):
    r = _ask(client, question, locale)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["source"] == "faq"
    prices = _live_prices(client, locale)
    assert prices, "seeded content should have priced services"
    assert any(p in body["reply"] for p in prices)
    assert marker in body["reply"]


def test_faq_prices_without_diacritics_and_focus_on_topic(content):
    reply = faq.answer("cat costa o aplicatie mobila?", "ro", content)
    mobile = next(s for s in content.services if s.id == "mobile")
    assert mobile.price.ro in reply
    # Focused on the asked-about service, not the whole list.
    shop = next(s for s in content.services if s.id == "shop")
    assert faq.loc(shop.name, "ro") not in reply


def test_faq_price_comes_from_content_not_hardcoded(content):
    content.services[0].price.en = "from 999€"
    reply = faq.answer("What are your prices?", "en", content)
    assert "from 999€" in reply


@pytest.mark.parametrize(
    "text,intent",
    [
        ("Salut!", "greeting"),
        ("Здравствуйте", "greeting"),
        ("Salut, cât costă?", "prices"),
        ("Cât durează dezvoltarea?", "timeline"),
        ("How long does it take?", "timeline"),
        ("Faceți MVP pentru startup?", "mvp"),
        ("Do you build iOS apps?", "mobile"),
        ("Нужно мобильное приложение", "mobile"),
        ("Aveti nevoie de un CRM?", "crm"),
        ("Можете сделать чат-бот с ИИ?", "ai"),
        ("I need an online store with checkout", "ecommerce"),
        ("Care este adresa voastră?", "contacts"),
        ("Какой у вас телефон?", "contacts"),
        ("Show me your portfolio", "portfolio"),
        ("Oferiti mentenanta dupa lansare?", "support"),
        ("Ce servicii aveți?", "services"),
    ],
)
def test_faq_intents(text, intent):
    assert faq.classify(text)[0] == intent


def test_faq_contacts_use_live_content(content):
    reply = faq.answer("Какой у вас телефон?", "ru", content)
    assert "+373 60417671" in reply
    assert "office@tbs.md" in reply


def test_faq_unknown_suggests_form_and_email(content):
    for locale, form in faq.OFFER_FORM.items():
        reply = faq.answer("qwerty zxcv", locale, content)
        assert form in reply
        assert "office@tbs.md" in reply


# --- validation --------------------------------------------------------------------


def test_rejects_empty_message(client):
    assert _ask(client, "   ").status_code == 422
    assert client.post(URL, json={"locale": "ro", "messages": []}).status_code == 422


def test_rejects_too_long_message(client):
    assert _ask(client, "a" * 1001).status_code == 422
    assert _ask(client, "a" * 1000).status_code == 200


def test_rejects_last_message_not_from_user(client):
    r = client.post(
        URL,
        json={
            "locale": "en",
            "messages": [
                {"role": "user", "content": "hi"},
                {"role": "assistant", "content": "hello"},
            ],
        },
    )
    assert r.status_code == 422


def test_rejects_bad_locale_and_role(client):
    assert _ask(client, "hi", locale="de").status_code == 422
    r = client.post(URL, json={"locale": "en", "messages": [{"role": "system", "content": "x"}]})
    assert r.status_code == 422


def test_rejects_markup_from_visitor(client):
    assert _ask(client, "<script>alert(1)</script>").status_code == 422
    assert _ask(client, "click javascript:alert(1)").status_code == 422
    # A bare "<" or a Romanian "data:" is ordinary text.
    assert _ask(client, "buget < 500€, data: 12 mai").status_code == 200


def test_history_over_ten_is_trimmed(client, monkeypatch):
    seen = {}

    async def fake_answer(messages, locale, content):
        seen["messages"] = messages
        return "ok", "faq"

    monkeypatch.setattr(service, "answer", fake_answer)
    history = [
        {"role": "user" if i % 2 == 0 else "assistant", "content": f"m{i}"}
        for i in range(14)
    ]
    r = _ask(client, "last", history=history)
    assert r.status_code == 200
    assert len(seen["messages"]) == 10
    assert seen["messages"][-1].content == "last"
    assert seen["messages"][0].content == "m5"


def test_body_size_cap(client):
    r = client.post(URL, content=b"x" * 70_000, headers={"content-type": "application/json"})
    assert r.status_code == 413


# --- AI engine (SDK mocked) --------------------------------------------------------


def _response(text="AI says hi", stop_reason="end_turn"):
    blocks = [SimpleNamespace(type="thinking", thinking="")]
    if text:
        blocks.append(SimpleNamespace(type="text", text=text))
    return SimpleNamespace(stop_reason=stop_reason, content=blocks)


@pytest.fixture
def ai(monkeypatch):
    """Turn the AI engine on with a mocked AsyncAnthropic client."""
    settings = get_settings()
    monkeypatch.setattr(settings, "anthropic_api_key", "sk-test")
    monkeypatch.setattr(settings, "assistant_model", "claude-test-model")
    create = AsyncMock(return_value=_response())
    fake = SimpleNamespace(beta=SimpleNamespace(messages=SimpleNamespace(create=create)))
    monkeypatch.setattr(service, "get_client", lambda: fake)
    return create


def test_ai_path_builds_cached_prompt_with_prices(client, ai):
    r = client.post(
        URL,
        json={
            "locale": "en",
            "messages": [
                {"role": "assistant", "content": "Hi! How can I help?"},
                {"role": "user", "content": "What does a shop cost?"},
            ],
        },
    )
    assert r.status_code == 200, r.text
    assert r.json() == {"reply": "AI says hi", "source": "ai"}

    kwargs = ai.await_args.kwargs
    assert kwargs["model"] == "claude-test-model"
    assert kwargs["output_config"] == {"effort": "low"}
    assert "thinking" not in kwargs and "temperature" not in kwargs
    assert kwargs["betas"] == ["server-side-fallback-2026-07-01"]
    assert kwargs["fallbacks"] == "default"
    (system,) = kwargs["system"]
    assert system["cache_control"] == {"type": "ephemeral"}
    for price in _live_prices(client, "en"):
        assert price in system["text"]
    assert "office@tbs.md" in system["text"]
    assert "Visitor's language: English" in system["text"]
    # The widget's opening assistant greeting is dropped: the API turns start with the user.
    assert kwargs["messages"] == [{"role": "user", "content": "What does a shop cost?"}]


def test_system_prompt_is_deterministic(content):
    a = service.build_request([], "ro", content)["system"][0]["text"]
    b = service.build_request([], "ro", content)["system"][0]["text"]
    assert a == b


@pytest.mark.parametrize(
    "error",
    [
        anthropic.APIConnectionError(request=httpx.Request("POST", "https://x")),
        anthropic.APITimeoutError(request=httpx.Request("POST", "https://x")),
        anthropic.RateLimitError(
            "slow down",
            response=httpx.Response(429, request=httpx.Request("POST", "https://x")),
            body=None,
        ),
        anthropic.InternalServerError(
            "boom",
            response=httpx.Response(500, request=httpx.Request("POST", "https://x")),
            body=None,
        ),
    ],
)
def test_ai_error_falls_back_to_faq(client, ai, error):
    ai.side_effect = error
    r = _ask(client, "Cât costă un site?")
    assert r.status_code == 200
    body = r.json()
    assert body["source"] == "faq"
    assert any(p in body["reply"] for p in _live_prices(client, "ro"))


def test_ai_refusal_falls_back_to_faq(client, ai):
    ai.return_value = _response(text="", stop_reason="refusal")
    r = _ask(client, "How much?", locale="en")
    assert r.json()["source"] == "faq"


def test_ai_empty_reply_falls_back_to_faq(client, ai):
    ai.return_value = _response(text="", stop_reason="max_tokens")
    assert _ask(client, "hello", locale="en").json()["source"] == "faq"


def test_no_key_means_faq_without_calling_the_api(client, monkeypatch):
    called = AsyncMock()
    monkeypatch.setattr(
        service,
        "get_client",
        lambda: SimpleNamespace(beta=SimpleNamespace(messages=SimpleNamespace(create=called))),
    )
    assert get_settings().anthropic_api_key == ""
    assert _ask(client, "hello", locale="en").json()["source"] == "faq"
    called.assert_not_called()


# --- rate limit --------------------------------------------------------------------


def test_assistant_rate_limit(client):
    limiter.enabled = True
    headers = {"X-Forwarded-For": "203.0.113.42"}
    try:
        statuses = [_ask(client, "salut", headers=headers).status_code for _ in range(21)]
        assert statuses[:20] == [200] * 20
        assert statuses[20] == 429
    finally:
        limiter.enabled = False
        limiter.reset()
