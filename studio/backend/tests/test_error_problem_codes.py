# SPDX-License-Identifier: AGPL-3.0-only
# Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

"""A coded failure reaches the frontend as an ``X-Unsloth-Problem`` tag, and its English
text keeps the ``{placeholder}`` fields the localized overlay substitutes.
"""

import pytest
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

from utils.api_errors import (
    PROBLEM_HEADER,
    headers_for_exception,
    install_api_error_handlers,
    merge_headers,
    problem_headers,
)
from utils.errors import UnslothError


def _app() -> FastAPI:
    app = FastAPI()
    install_api_error_handlers(app)

    @app.get("/api/plain/coded")
    def plain_coded():
        raise UnslothError("not_loaded", "No chat model is loaded.", kind = "llm")

    @app.get("/api/plain/wrapped")
    def plain_wrapped():
        # How a route actually wraps one: into its own HTTPException, keeping the cause.
        try:
            raise UnslothError("out_of_memory", "Not enough memory.", kind = "llm")
        except UnslothError as exc:
            raise HTTPException(status_code = 507, detail = str(exc)) from exc

    @app.get("/v1/coded")
    def openai_coded():
        raise UnslothError("model_download_failed", "The model could not be downloaded.", 502)

    @app.get("/api/plain/tagged")
    def already_tagged():
        raise UnslothError("not_loaded", "No model.", kind = "image")

    return app


def _header(response) -> str:
    return response.headers[PROBLEM_HEADER]


def test_a_coded_error_is_tagged_and_keeps_its_english_detail():
    response = TestClient(_app()).get("/api/plain/coded")
    assert response.status_code == 400
    assert response.json() == {"detail": "No chat model is loaded."}
    assert _header(response) == "not_loaded kind=llm"


def test_a_code_wrapped_by_a_route_still_reaches_the_tag():
    response = TestClient(_app()).get("/api/plain/wrapped")
    assert _header(response) == "out_of_memory kind=llm"


def test_the_openai_envelope_carries_the_code_beside_the_tag():
    response = TestClient(_app()).get("/v1/coded")
    assert response.status_code == 502
    body = response.json()["error"]
    assert body["code"] == "model_download_failed"
    assert body["message"] == "The model could not be downloaded."
    assert _header(response).split()[0] == "model_download_failed"


def test_a_field_that_cannot_be_a_header_token_is_left_out():
    headers = problem_headers("not_loaded", kind = "llm", model = "a model with spaces")
    assert headers[PROBLEM_HEADER] == "not_loaded kind=llm"


def test_an_uncoded_exception_gets_no_tag():
    assert headers_for_exception(RuntimeError("plain")) == {}


def test_a_route_tag_outranks_a_wrapped_code():
    merged = merge_headers({"X-Unsloth-Problem": "not_loaded kind=llm"}, {"X-Unsloth-Problem": "out_of_memory"})
    assert merged["X-Unsloth-Problem"] == "not_loaded kind=llm"


def test_an_invalid_code_is_rejected_before_it_can_ship():
    with pytest.raises(ValueError):
        UnslothError("Not A Code", "message")


def test_the_problem_header_is_exposed_to_cross_origin_clients():
    # Studio runs from tauri://localhost and tunnels; an unexposed header reads as null, so
    # the tag would reach JS as null and every message would fall back to English. Asserted
    # on the source because importing main.py pulls the whole server stack.
    import pathlib
    import re

    source = (pathlib.Path(__file__).resolve().parents[1] / "main.py").read_text(encoding = "utf-8")
    block = re.search(r"expose_headers = \[(.*?)\]", source, re.S)
    assert block is not None, "no expose_headers block in main.py"
    assert "X-Unsloth-Problem" in block.group(1)
