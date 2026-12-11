"""Site chat assistant: Claude API answers with a deterministic FAQ fallback.

- ``prompt``  — system prompt (rules + live site facts)
- ``faq``     — keyword-matched, localized answers composed from live content
- ``service`` — picks the engine and degrades AI failures to the FAQ
"""
