"""/api/feedback — public reviews: validation, live list, admin delete, limits; new socials."""

import os
import tempfile

_DB_FILE = os.path.join(tempfile.mkdtemp(prefix="tbs-test-"), "test.db")
os.environ.setdefault("DATABASE_URL", f"sqlite:///{_DB_FILE}")
os.environ.setdefault("ADMIN_USERNAME", "admin")
os.environ.setdefault("ADMIN_PASSWORD", "test-pass")
os.environ.setdefault("JWT_SECRET", "test-secret")

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlmodel import Session, select  # noqa: E402

from app.db import get_engine  # noqa: E402
from app.main import app, limiter  # noqa: E402
from app.models import FeedbackRow  # noqa: E402
from app.schemas import FeedbackIn  # noqa: E402
from app.storage.json_store import JSONFileStore  # noqa: E402

URL = "/api/feedback"
ADMIN_URL = "/api/admin/feedback"


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture(autouse=True)
def _empty_table(client):
    """The test database is shared by the whole session — start every test with no reviews."""
    with Session(get_engine()) as session:
        for row in session.exec(select(FeedbackRow)).all():
            session.delete(row)
        session.commit()


def _auth(client):
    r = client.post("/api/auth/login", json={"username": "admin", "password": "test-pass"})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def _post(client, rating=5, headers=None, **fields):
    return client.post(URL, json={"rating": rating, **fields}, headers=headers)


def _insert(*rows):
    """Store (id, rating, created_at) rows directly, for exact control of the ordering."""
    with Session(get_engine()) as session:
        for row_id, rating, created_at in rows:
            session.add(FeedbackRow(id=row_id, rating=rating, created_at=created_at))
        session.commit()


# --- submit ------------------------------------------------------------------------


def test_submitted_review_is_public_right_away(client):
    r = _post(client, 4, comment="  Echipă foarte bună.  ", name=" Ana ")
    assert r.status_code == 201, r.text
    item = r.json()
    assert set(item) == {"id", "rating", "comment", "name", "created_at"}
    assert item["id"] and item["created_at"]
    assert (item["rating"], item["comment"], item["name"]) == (4, "Echipă foarte bună.", "Ana")

    assert client.get(URL).json() == {"average": 4.0, "count": 1, "items": [item]}


def test_only_the_rating_is_required(client):
    assert client.post(URL, json={}).status_code == 422
    for fields in ({}, {"comment": "", "name": ""}, {"comment": "   ", "name": " "}):
        r = _post(client, **fields)
        assert r.status_code == 201, r.text
        assert r.json()["comment"] == "" and r.json()["name"] == ""


@pytest.mark.parametrize("rating", [1, 2, 3, 4, 5])
def test_ratings_one_to_five_accepted(client, rating):
    r = _post(client, rating)
    assert r.status_code == 201
    assert r.json()["rating"] == rating


@pytest.mark.parametrize("rating", [0, 6, -1, 10**30, True, False, "5", 4.5, 5.0, None, [5]])
def test_bad_ratings_rejected(client, rating):
    assert _post(client, rating).status_code == 422
    assert client.get(URL).json()["count"] == 0


@pytest.mark.parametrize("field,cap", [("comment", 500), ("name", 80)])
def test_text_length_caps(client, field, cap):
    assert _post(client, **{field: "ș" * cap}).status_code == 201
    assert _post(client, **{field: "ș" * (cap + 1)}).status_code == 422


def test_multiline_comment_kept_but_control_characters_rejected(client):
    r = _post(client, comment="prima linie\na doua\r\n\ta treia")
    assert r.status_code == 201
    assert r.json()["comment"] == "prima linie\na doua\r\n\ta treia"
    for bad in ("a\x00b", "a\x1bb", "a\x7fb"):
        assert _post(client, comment=bad).status_code == 422
        assert _post(client, name=bad).status_code == 422


def test_html_is_stored_verbatim_as_text(client):
    # Not escaped here: the site renders it through React, which does (see validators.text).
    payload = "<script>alert(1)</script> & \"ok\" '); DROP TABLE feedback;--"
    r = _post(client, comment=payload, name="<b>Ion</b>")
    assert r.status_code == 201
    item = client.get(URL).json()["items"][0]
    assert item["comment"] == payload
    assert item["name"] == "<b>Ion</b>"


# --- list --------------------------------------------------------------------------


def test_empty_list_has_no_average(client):
    r = client.get(URL)
    assert r.status_code == 200
    assert r.json() == {"average": None, "count": 0, "items": []}


def test_list_is_never_cached(client):
    assert client.get(URL).headers["cache-control"] == "no-store"


def test_newest_first_with_a_stable_tie_break(client):
    _insert(
        ("b", 5, "2026-01-02T00:00:00+00:00"),
        ("a", 5, "2026-01-01T00:00:00+00:00"),
        ("d", 5, "2026-01-02T00:00:00+00:00"),
        ("c", 5, "2026-01-03T00:00:00+00:00"),
    )
    assert [i["id"] for i in client.get(URL).json()["items"]] == ["c", "d", "b", "a"]


def test_pagination_keeps_the_average_over_all_reviews(client):
    ratings = [5, 5, 4, 1, 1]  # newest to oldest; average 3.2
    _insert(*[(f"f{i}", r, f"2026-01-0{9 - i}T00:00:00+00:00") for i, r in enumerate(ratings)])

    seen = []
    for offset, size in ((0, 2), (2, 2), (4, 1), (6, 0)):
        page = client.get(URL, params={"limit": 2, "offset": offset}).json()
        assert page["average"] == 3.2 and page["count"] == 5
        assert len(page["items"]) == size
        seen += [i["id"] for i in page["items"]]
    assert seen == ["f0", "f1", "f2", "f3", "f4"]


def test_average_is_rounded_to_one_decimal(client):
    for rating in (5, 4, 4):
        _post(client, rating)
    assert client.get(URL).json()["average"] == 4.3


def test_default_page_is_twenty(client):
    _insert(*[(f"f{i:02}", 5, "2026-01-01T00:00:00+00:00") for i in range(25)])
    page = client.get(URL).json()
    assert len(page["items"]) == 20 and page["count"] == 25


@pytest.mark.parametrize(
    "params", [{"limit": 0}, {"limit": 51}, {"offset": -1}, {"offset": 2**64}, {"limit": "x"}]
)
def test_out_of_range_paging_rejected(client, params):
    assert client.get(URL, params=params).status_code == 422


# --- admin delete ------------------------------------------------------------------


def test_delete_needs_an_admin(client):
    item = _post(client).json()
    assert client.delete(f"{ADMIN_URL}/{item['id']}").status_code == 401
    bad = {"Authorization": "Bearer nope"}
    assert client.delete(f"{ADMIN_URL}/{item['id']}", headers=bad).status_code == 401
    assert client.get(URL).json()["count"] == 1


def test_delete_removes_only_that_review(client):
    gone, kept = _post(client, 1).json(), _post(client, 5).json()
    headers = _auth(client)
    r = client.delete(f"{ADMIN_URL}/{gone['id']}", headers=headers)
    assert r.status_code == 204 and r.content == b""
    assert client.get(URL).json() == {"average": 5.0, "count": 1, "items": [kept]}
    # Already gone, and a hostile id that matches no row.
    assert client.delete(f"{ADMIN_URL}/{gone['id']}", headers=headers).status_code == 404
    assert client.delete(f"{ADMIN_URL}/' OR '1'='1", headers=headers).status_code == 404
    assert client.get(URL).json()["count"] == 1


def test_admin_delete_passes_the_cors_preflight(client):
    # In development the site (:3000) and the API (:8000) are different origins.
    r = client.options(
        f"{ADMIN_URL}/x",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "DELETE",
            "Access-Control-Request-Headers": "Authorization",
        },
    )
    assert r.status_code == 200, r.text


# --- limits ------------------------------------------------------------------------


def test_body_over_16kb_rejected(client):
    r = _post(client, comment="x" * 16_000)
    assert r.status_code == 413
    assert r.json()["detail"] == "Request body too large"
    # The longest valid review fits, even with every character as an escaped emoji.
    assert _post(client, comment="😀" * 500, name="😀" * 80).status_code == 201


@pytest.fixture
def rate_limits():
    limiter.reset()
    limiter.enabled = True
    yield
    limiter.enabled = False
    limiter.reset()


def test_post_rate_limit(client, rate_limits):
    headers = {"X-Forwarded-For": "203.0.113.51"}
    statuses = [_post(client, headers=headers).status_code for _ in range(6)]
    assert statuses == [201] * 5 + [429]
    # Another visitor has their own budget, and reading is not affected.
    assert _post(client, headers={"X-Forwarded-For": "203.0.113.52"}).status_code == 201
    assert client.get(URL, headers=headers).status_code == 200


def test_read_rate_limit(client, rate_limits):
    headers = {"X-Forwarded-For": "203.0.113.53"}
    statuses = [client.get(URL, headers=headers).status_code for _ in range(241)]
    assert statuses == [200] * 240 + [429]


# --- reference JSON store ----------------------------------------------------------


def test_json_store_feedback(tmp_path):
    store = JSONFileStore(str(tmp_path))
    assert store.list_feedback().model_dump() == {"average": None, "count": 0, "items": []}
    first = store.add_feedback(FeedbackIn(rating=5))
    second = store.add_feedback(FeedbackIn(rating=4, comment="ok"))
    page = store.list_feedback(limit=1)
    assert (page.average, page.count, page.items) == (4.5, 2, [second])
    assert store.delete_feedback(second.id) is True
    assert store.delete_feedback(second.id) is False
    assert store.list_feedback().items == [first]


# --- the contacts page's new social networks ---------------------------------------


def test_new_social_networks_round_trip(client):
    headers = _auth(client)
    before = client.get("/api/content").json()
    socials = [
        {"id": "so-tiktok", "type": "tiktok", "url": "https://www.tiktok.com/@tbs"},
        {"id": "so-youtube", "type": "youtube", "url": "https://youtube.com/@tbs"},
        {"id": "so-whatsapp", "type": "whatsapp", "url": "https://wa.me/37360000000"},
        {"id": "so-viber", "type": "viber", "url": "https://invite.viber.com/?g2=abc&lang=ro"},
    ]
    try:
        r = client.put("/api/content", json={**before, "socials": socials}, headers=headers)
        assert r.status_code == 200, r.text
        assert client.get("/api/content").json()["socials"] == socials

        for bad in ({"type": "myspace"}, {"url": "viber://chat?number=1"}):
            payload = {**before, "socials": [{**socials[3], **bad}]}
            r = client.put("/api/content", json=payload, headers=headers)
            assert r.status_code == 422
    finally:
        client.put("/api/content", json=before, headers=headers)
