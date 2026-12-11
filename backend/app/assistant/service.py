"""Answer a visitor's chat question: Claude API first (when configured), FAQ otherwise.

Every failure of the AI engine — no key, a typed SDK error, a timeout, a refusal, an
empty answer — degrades to the deterministic FAQ engine, so the endpoint always replies.

Privacy: message contents are never logged. Failures are logged at WARNING with the
error class / status code only.
"""

from __future__ import annotations

import asyncio
import logging
from functools import lru_cache
from typing import Dict, List, Tuple

import anthropic

from ..config import get_settings
from ..schemas import AssistantMessage, SiteContent
from . import faq
from .prompt import build_system_prompt

logger = logging.getLogger("app.assistant")

MAX_TOKENS = 1024
# Per-attempt HTTP timeout and an overall ceiling (covering the one SDK retry) — the
# visitor is waiting on the chat bubble, so a slow API falls back to the FAQ instead.
_HTTP_TIMEOUT_S = 15.0
_MAX_RETRIES = 1
_OVERALL_TIMEOUT_S = 20.0

# Server-side refusal fallbacks: on a policy decline the API re-runs the request on the
# platform's default fallback model inside the same call (claude-api README → "Refusal
# Fallbacks"; the scalar "default" form needs the 2026-07-01 beta).
FALLBACK_BETA = "server-side-fallback-2026-07-01"


@lru_cache(maxsize=1)
def _client(api_key: str) -> anthropic.AsyncAnthropic:
    """One shared async client per key (connection pooling across requests)."""
    return anthropic.AsyncAnthropic(
        api_key=api_key, timeout=_HTTP_TIMEOUT_S, max_retries=_MAX_RETRIES
    )


def get_client() -> anthropic.AsyncAnthropic:
    return _client(get_settings().anthropic_api_key)


def to_api_messages(messages: List[AssistantMessage]) -> List[Dict[str, str]]:
    """The validated history as API turns: starts with the user, roles alternate.

    A widget's opening greeting (an assistant turn before any user turn) is dropped, and
    consecutive turns of the same role are merged.
    """
    out: List[Dict[str, str]] = []
    for m in messages:
        if not out and m.role != "user":
            continue
        if out and out[-1]["role"] == m.role:
            out[-1]["content"] += "\n\n" + m.content
        else:
            out.append({"role": m.role, "content": m.content})
    return out


def build_request(
    messages: List[AssistantMessage], locale: str, content: SiteContent
) -> Dict[str, object]:
    """Keyword arguments for ``client.beta.messages.create`` (kept separate for tests)."""
    settings = get_settings()
    return {
        "model": settings.assistant_model,
        "max_tokens": MAX_TOKENS,
        # Thinking is always on for this model family: depth is set with effort only —
        # never `thinking: disabled`, a budget, temperature or top_p.
        "output_config": {"effort": "low"},
        "system": [
            {
                "type": "text",
                "text": build_system_prompt(content, locale),
                "cache_control": {"type": "ephemeral"},
            }
        ],
        "messages": to_api_messages(messages),
        "betas": [FALLBACK_BETA],
        "fallbacks": "default",
    }


def _reply_text(response: object) -> str:
    parts = [
        getattr(block, "text", "")
        for block in getattr(response, "content", None) or []
        if getattr(block, "type", None) == "text"
    ]
    return "\n".join(p.strip() for p in parts if p and p.strip()).strip()


async def ai_answer(
    messages: List[AssistantMessage], locale: str, content: SiteContent
) -> str:
    """The Claude reply, or "" when the AI engine could not give a usable one."""
    kwargs = build_request(messages, locale, content)
    if not kwargs["messages"]:
        return ""
    try:
        response = await asyncio.wait_for(
            get_client().beta.messages.create(**kwargs), timeout=_OVERALL_TIMEOUT_S
        )
    except asyncio.TimeoutError:
        logger.warning("Assistant AI call timed out; answering from FAQ.")
        return ""
    except anthropic.APITimeoutError:
        logger.warning("Assistant AI call timed out (SDK); answering from FAQ.")
        return ""
    except anthropic.APIConnectionError:
        logger.warning("Assistant AI connection error; answering from FAQ.")
        return ""
    except anthropic.AuthenticationError:
        logger.warning("Assistant AI rejected the API key (401); answering from FAQ.")
        return ""
    except anthropic.RateLimitError:
        logger.warning("Assistant AI rate-limited (429); answering from FAQ.")
        return ""
    except anthropic.APIStatusError as exc:
        logger.warning(
            "Assistant AI error status=%s; answering from FAQ.", exc.status_code
        )
        return ""
    except anthropic.AnthropicError as exc:
        logger.warning(
            "Assistant AI error %s; answering from FAQ.", type(exc).__name__
        )
        return ""

    # A refusal (even after the server-side fallback) carries no usable answer.
    if getattr(response, "stop_reason", None) == "refusal":
        logger.info("Assistant AI declined the request; answering from FAQ.")
        return ""
    return _reply_text(response)


async def answer(
    messages: List[AssistantMessage], locale: str, content: SiteContent
) -> Tuple[str, str]:
    """``(reply, source)`` for the conversation; source is ``"ai"`` or ``"faq"``."""
    if get_settings().assistant_ai_enabled:
        reply = await ai_answer(messages, locale, content)
        if reply:
            return reply, "ai"
    return faq.answer(messages[-1].content, locale, content), "faq"
