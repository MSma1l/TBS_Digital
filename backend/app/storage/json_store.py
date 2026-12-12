"""
JSON-file stand-in for the content store.

TEMPORARY — this is the placeholder persistence for the pre-database phase. It keeps
three files under `data/`: `content.json` (the editable site content),
`submissions.json` (contact-form requests) and `feedback.json` (public reviews).
Concurrency-safe enough for a single
admin; the colleague replaces it with a real DB store (see backend/README.md).
"""

import json
import uuid
from datetime import datetime, timezone
from pathlib import Path

from ..defaults import default_content
from ..schemas import (
    ContactSubmission,
    ContactSubmissionIn,
    FeedbackIn,
    FeedbackItem,
    FeedbackPage,
    SiteContent,
)
from .base import ContentStore


class JSONFileStore(ContentStore):
    def __init__(self, data_dir: str) -> None:
        self.dir = Path(data_dir)
        self.dir.mkdir(parents=True, exist_ok=True)
        self.content_path = self.dir / "content.json"
        self.subs_path = self.dir / "submissions.json"
        self.feedback_path = self.dir / "feedback.json"
        if not self.content_path.exists():
            self._write(self.content_path, default_content().model_dump())
        if not self.subs_path.exists():
            self._write(self.subs_path, [])
        if not self.feedback_path.exists():
            self._write(self.feedback_path, [])

    @staticmethod
    def _read(path: Path):
        return json.loads(path.read_text(encoding="utf-8"))

    @staticmethod
    def _write(path: Path, data) -> None:
        path.write_text(
            json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8"
        )

    def get_content(self) -> SiteContent:
        return SiteContent.model_validate(self._read(self.content_path))

    def save_content(self, content: SiteContent) -> SiteContent:
        self._write(self.content_path, content.model_dump())
        return content

    def list_submissions(self) -> list[ContactSubmission]:
        items = [ContactSubmission.model_validate(s) for s in self._read(self.subs_path)]
        return list(reversed(items))  # newest first

    def add_submission(
        self, data: ContactSubmissionIn, *, crm_queue: bool = False
    ) -> ContactSubmission:
        # Reference store only: it has no CRM outbox, so `crm_queue` is ignored.
        now = datetime.now(timezone.utc).isoformat()
        record = ContactSubmission(
            id=uuid.uuid4().hex,
            created_at=now,
            consent_at=now,  # the flag itself is always True here (see schemas.ConsentFlag)
            **data.model_dump(exclude={"consent"}),
        )
        items = self._read(self.subs_path)
        items.append(record.model_dump())
        self._write(self.subs_path, items)
        return record

    def delete_submission(self, submission_id: str) -> bool:
        items = self._read(self.subs_path)
        remaining = [s for s in items if s.get("id") != submission_id]
        if len(remaining) == len(items):
            return False
        self._write(self.subs_path, remaining)
        return True

    def add_feedback(self, data: FeedbackIn) -> FeedbackItem:
        record = FeedbackItem(
            id=uuid.uuid4().hex,
            created_at=datetime.now(timezone.utc).isoformat(),
            **data.model_dump(),
        )
        items = self._read(self.feedback_path)
        items.append(record.model_dump())
        self._write(self.feedback_path, items)
        return record

    def list_feedback(self, limit: int = 20, offset: int = 0) -> FeedbackPage:
        items = [FeedbackItem.model_validate(f) for f in self._read(self.feedback_path)]
        items.sort(key=lambda f: (f.created_at, f.id), reverse=True)
        average = round(sum(f.rating for f in items) / len(items), 1) if items else None
        return FeedbackPage(
            average=average, count=len(items), items=items[offset : offset + limit]
        )

    def delete_feedback(self, feedback_id: str) -> bool:
        items = self._read(self.feedback_path)
        remaining = [f for f in items if f.get("id") != feedback_id]
        if len(remaining) == len(items):
            return False
        self._write(self.feedback_path, remaining)
        return True
