from fastapi import APIRouter, Depends, Request
from starlette.concurrency import run_in_threadpool

from ..assistant import service
from ..deps import get_store
from ..main import limiter
from ..schemas import AssistantReply, AssistantRequest
from ..storage.base import ContentStore

router = APIRouter(prefix="/api", tags=["assistant"])

# Per client IP: a burst limit for the chat UI, plus a daily ceiling so one visitor (or
# script) can't run up the Claude API bill. Both share the limiter's spoof-resistant key.
ASSISTANT_RATE_LIMIT = "20/minute;200/day"


@router.post("/assistant", response_model=AssistantReply)
@limiter.limit(ASSISTANT_RATE_LIMIT)
async def ask_assistant(
    request: Request,
    body: AssistantRequest,
    store: ContentStore = Depends(get_store),
):
    """Public — the site's chat widget posts the conversation here.

    Replies from the Claude API when ``ANTHROPIC_API_KEY`` is set, otherwise (or on any
    API failure) from the FAQ matcher; ``source`` says which. Message contents are never
    logged.
    """
    content = await run_in_threadpool(store.get_content)
    reply, source = await service.answer(body.messages, body.locale, content)
    return AssistantReply(reply=reply, source=source)
