# SPDX-License-Identifier: AGPL-3.0-only
# Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

"""A route failure that carries a machine code the UI can localize.

The message stays English: it is what the OpenAI/Anthropic envelopes and the logs
show, and what MCP agents read. ``code`` and ``fields`` are the stable contract the
frontend turns into localized text, so a code must never change once shipped; add a
new code instead. Use :func:`utils.api_errors.problem_headers` to attach it to a
response; :func:`utils.api_errors.install_api_error_handlers` does that automatically
for any :class:`UnslothError` raised inside a route.
"""

from __future__ import annotations

import re
from typing import Any, Mapping, Optional

# Mirrors studio_mcp.problems._CODE: one namespace shared by the UI and MCP agents.
CODE = re.compile(r"^[a-z][a-z0-9_]{1,63}$")


class UnslothError(RuntimeError):
    """A failure with a stable ``code`` and interpolation ``fields``, plus an English message.

    ``fields`` become the ``k=v`` pairs of the ``X-Unsloth-Problem`` header, and the UI
    substitutes them into the localized text, so a field named here must appear as
    ``{name}`` in that message. Values are coerced to ``str`` and must match the header
    token grammar (``[A-Za-z0-9_.-]{1,64}``); a value that would not is left out of the
    header by ``problem_headers`` rather than corrupting it.
    """

    def __init__(
        self,
        code: str,
        message: str,
        status: int = 400,
        **fields: Any,
    ):
        if not CODE.match(code):
            raise ValueError(f"UnslothError code must match {CODE.pattern}, got {code!r}")
        super().__init__(message)
        self.code = code
        self.status = status
        self.fields = {key: str(value) for key, value in fields.items() if value is not None}

    def problem(self) -> tuple[str, dict]:
        """``(code, fields)`` ready for :func:`utils.api_errors.problem_headers`."""
        return self.code, dict(self.fields)


def as_unsloth_error(exc: BaseException) -> Optional[UnslothError]:
    """``exc`` as an :class:`UnslothError`, or None when it carries no code."""
    if isinstance(exc, UnslothError):
        return exc
    # Wrapped by a route's own ``except ... raise HTTPException(...) from e`` chain.
    cause = getattr(exc, "__cause__", None)
    return cause if isinstance(cause, UnslothError) else None


def code_of(value: Mapping[str, Any] | None) -> Optional[str]:
    """A problem code already present in an envelope or header mapping, else None."""
    if not value:
        return None
    candidate = value.get("code")
    return candidate if isinstance(candidate, str) and CODE.match(candidate) else None
