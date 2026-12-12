"""
Storage interface.

This is the seam the colleague implements against a real database. The routers,
schemas and auth all depend only on this interface — swapping `JSONFileStore` for a
`DbStore` requires no changes above this layer.
"""

from abc import ABC, abstractmethod

from ..schemas import (
    ContactSubmission,
    ContactSubmissionIn,
    FeedbackIn,
    FeedbackItem,
    FeedbackPage,
    SiteContent,
)


class ContentStore(ABC):
    @abstractmethod
    def get_content(self) -> SiteContent:
        """Return the whole site content document."""

    @abstractmethod
    def save_content(self, content: SiteContent) -> SiteContent:
        """Replace the whole site content document and return it."""

    @abstractmethod
    def list_submissions(
        self, limit: int = 50, offset: int = 0
    ) -> list[ContactSubmission]:
        """Return contact-form submissions (newest first), paginated.

        ``limit`` bounds the number of rows returned (default 50); ``offset`` skips
        that many of the newest rows first (default 0).
        """

    @abstractmethod
    def add_submission(
        self, data: ContactSubmissionIn, *, crm_queue: bool = False
    ) -> ContactSubmission:
        """Persist a new contact-form submission and return the stored record.

        ``crm_queue`` marks the row as pending CRM delivery *in the same insert*, so the
        lead sits in the outbox even if the process dies before the background push runs
        (see app/crm). Stores without an outbox may ignore it.
        """

    @abstractmethod
    def delete_submission(self, submission_id: str) -> bool:
        """Delete a contact-form submission by id.

        Returns ``True`` if a row was deleted, ``False`` if no submission with that
        id exists (the router turns that into a 404 rather than a silent no-op).
        """

    @abstractmethod
    def add_feedback(self, data: FeedbackIn) -> FeedbackItem:
        """Persist a public review and return the stored record."""

    @abstractmethod
    def list_feedback(self, limit: int = 20, offset: int = 0) -> FeedbackPage:
        """Return a page of reviews (newest first) with the average and count of all."""

    @abstractmethod
    def delete_feedback(self, feedback_id: str) -> bool:
        """Delete a review by id. ``False`` if no review with that id exists."""
