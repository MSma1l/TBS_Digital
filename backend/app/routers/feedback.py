from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, status

from ..deps import get_store
from ..main import limiter
from ..schemas import AdminInfo, FeedbackIn, FeedbackItem, FeedbackPage
from ..security import get_current_admin
from ..storage.base import ContentStore

router = APIRouter(prefix="/api", tags=["feedback"])

# Reviews go public unmoderated, so posting is tight: a short burst plus a daily ceiling.
FEEDBACK_POST_LIMIT = "5/minute;30/day"
# Every open tab polls the list every ~5 s (12/min) and an office shares one NAT address.
FEEDBACK_READ_LIMIT = "240/minute"

# Far above any real page, but within a BIGINT: an unbounded offset would overflow the
# driver's integer binding and turn into a 500.
MAX_OFFSET = 1_000_000


@router.post(
    "/feedback",
    response_model=FeedbackItem,
    status_code=status.HTTP_201_CREATED,
)
@limiter.limit(FEEDBACK_POST_LIMIT)
def submit_feedback(
    request: Request,
    body: FeedbackIn,
    store: ContentStore = Depends(get_store),
):
    """Public — the /feedback page posts a star rating and an optional comment here.

    Published right away (no moderation queue); the admin removes what does not belong.
    The visitor's IP only keys the rate limit, it is never stored.
    """
    return store.add_feedback(body)


@router.get("/feedback", response_model=FeedbackPage)
@limiter.limit(FEEDBACK_READ_LIMIT)
def list_feedback(
    request: Request,
    response: Response,
    store: ContentStore = Depends(get_store),
    limit: int = Query(20, ge=1, le=50),
    offset: int = Query(0, ge=0, le=MAX_OFFSET),
):
    """Public — a page of reviews (newest first) plus the average and count of all of them.

    The page polls this to stay live, hence ``no-store``.
    """
    response.headers["Cache-Control"] = "no-store"
    return store.list_feedback(limit=limit, offset=offset)


@router.delete("/admin/feedback/{feedback_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_feedback(
    feedback_id: str,
    store: ContentStore = Depends(get_store),
    admin: AdminInfo = Depends(get_current_admin),
):
    """Admin only — permanently remove a review. 404 when no review has that id."""
    if not store.delete_feedback(feedback_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
