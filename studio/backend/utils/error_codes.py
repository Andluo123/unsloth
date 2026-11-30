# SPDX-License-Identifier: AGPL-3.0-only
# Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

"""A failure code for a route error that does not name one itself.

Most of the backend raises ``HTTPException`` with an English ``detail`` and no code, which
leaves the UI nothing to localize. Rather than tag ~700 call sites, the exception handler
asks this module for a code: the status names the family, and the wording narrows it where
a family would lose the point (a 404 for a model reads differently from one for a folder).

The code is only a localization hint: the English ``detail`` still reaches the caller, MCP
agents and the logs unchanged, and an unknown code falls back to that detail in the UI.
"""

from __future__ import annotations

import re
from typing import Optional

# Statuses whose meaning is already precise enough to name the family.
_BY_STATUS = {
    400: "invalid_request",
    401: "auth_required",
    403: "permission_denied",
    404: "not_found",
    409: "conflict",
    412: "precondition_failed",
    413: "payload_too_large",
    415: "unsupported_media_type",
    422: "invalid_request",
    423: "resource_locked",
    425: "too_early",
    429: "rate_limit_exceeded",
    500: "internal_error",
    501: "not_implemented",
    502: "bad_gateway",
    503: "service_unavailable",
    504: "gateway_timeout",
    507: "insufficient_disk_space",
}

# A phrase that says more than the status: checked in order, first match wins. Each code
# must have a `backendErrors` entry, or the UI falls back to the English detail.
_PHRASES = (
    (re.compile(r"out of memory|not enough memory|insufficient memory", re.I), "out_of_memory"),
    (re.compile(r"no disk space|not enough disk|disk is full", re.I), "insufficient_disk_space"),
    (re.compile(r"gpu is busy|gpu busy|already (?:in use|loaded|running)", re.I), "gpu_busy"),
    (re.compile(r"still loading|is loading|loading a model", re.I), "loading"),
    (re.compile(r"not loaded|no model (?:is )?loaded|no active model", re.I), "not_loaded"),
    (re.compile(r"not downloaded|not been downloaded", re.I), "model_not_downloaded"),
    (re.compile(r"download (?:failed|did not|could not)", re.I), "model_download_failed"),
    (re.compile(r"(?:failed|unable) to load (?:the )?model|model load failed", re.I), "model_load_failed"),
    (re.compile(r"context (?:length|window).*(?:exceed|too long|too large)", re.I), "context_length_exceeded"),
    (re.compile(r"rate limit|too many requests", re.I), "rate_limit_exceeded"),
    (re.compile(r"overload", re.I), "server_is_overloaded"),
    (re.compile(r"training (?:is )?running|while training", re.I), "training_running"),
    (re.compile(r"permission", re.I), "permission_denied"),
    (re.compile(r"not supported|unsupported", re.I), "unsupported_option"),
    (re.compile(r"\brequires?\b|must be|only (?:available|available to)", re.I), "precondition_failed"),
    (re.compile(r"too large|too big|exceeds? the", re.I), "payload_too_large"),
    (re.compile(r"cancell?ed", re.I), "cancelled"),
    # Routes that build the status at runtime still say what went wrong in the detail.
    (re.compile(r"invalid or expired token|invalid token|missing authentication|"
                r"invalid authentication|credential", re.I), "auth_required"),
    (re.compile(r"password change required", re.I), "password_change_required"),
    (re.compile(r"\bnot found\b", re.I), "not_found"),
)

NOT_FOUND = re.compile(r"^(?:(?:the|a|an) )?(.+?) (?:was |is )?not found\.?$", re.I)


def code_for(status: Optional[int], detail: object) -> Optional[str]:
    """A localization code for ``status``/``detail``, or None when neither is specific.

    A ``{what} not found`` detail becomes ``not_found`` plus the noun, so the UI can say
    *which* thing was missing instead of a bare \"not found\".
    """
    text = detail if isinstance(detail, str) else ""
    for pattern, code in _PHRASES:
        if text and pattern.search(text):
            return code
    # A status computed at runtime is still no worse than a fixed one: the wording above has
    # already had its say, so fall back to the table only when the status is a known int.
    if not isinstance(status, int):
        return None
    return _BY_STATUS.get(status)


def fields_for(code: Optional[str], detail: object) -> dict:
    """Fields a code's localized text interpolates, taken from the English detail."""
    if code != "not_found" or not isinstance(detail, str):
        return {}
    matched = NOT_FOUND.match(detail.strip())
    if matched is None:
        return {}
    what = matched.group(1).strip().lower()
    # A field must be one header token; a phrase with spaces is left out and the UI keeps
    # the English sentence rather than rendering "{what}".
    return {"what": what} if re.fullmatch(r"[a-z0-9_.-]{1,64}", what) else {}
