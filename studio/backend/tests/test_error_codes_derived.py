# SPDX-License-Identifier: AGPL-3.0-only
# Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

"""A route that raises a plain HTTPException gets a localization code from its status and
wording, so the UI can translate it without every call site naming a code.
"""

from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

from utils.api_errors import PROBLEM_HEADER, install_api_error_handlers
from utils.error_codes import code_for, fields_for


def _app() -> FastAPI:
    app = FastAPI()
    install_api_error_handlers(app)

    @app.get("/api/plain/not-found")
    def not_found():
        raise HTTPException(status_code = 404, detail = "Model not found")

    @app.get("/api/plain/coded-wins")
    def coded_wins():
        from utils.api_errors import problem_headers

        raise HTTPException(
            status_code = 404, detail = "Model not found",
            headers = problem_headers("model_not_found"),
        )

    @app.get("/api/plain/oom")
    def oom():
        raise HTTPException(status_code = 400, detail = "CUDA out of memory.")

    @app.get("/api/plain/opaque")
    def opaque():
        raise HTTPException(status_code = 418, detail = "teapot")

    return app


def _tag(response) -> str:
    return response.headers[PROBLEM_HEADER]


def test_a_plain_404_is_tagged_with_the_missing_thing():
    response = TestClient(_app()).get("/api/plain/not-found")
    assert response.status_code == 404
    assert _tag(response) == "not_found what=model"
    assert response.json() == {"detail": "Model not found"}


def test_a_code_a_route_named_outranks_the_derived_one():
    response = TestClient(_app()).get("/api/plain/coded-wins")
    assert _tag(response) == "model_not_found"


def test_wording_narrows_the_family_a_status_would_flatten():
    response = TestClient(_app()).get("/api/plain/oom")
    assert _tag(response).split()[0] == "out_of_memory"


def test_a_status_with_no_family_stays_untagged():
    response = TestClient(_app()).get("/api/plain/opaque")
    assert PROBLEM_HEADER not in response.headers


def test_the_family_table_covers_every_status_the_routes_use():
    for status in (400, 401, 403, 404, 409, 413, 422, 429, 500, 502, 503, 507):
        assert code_for(status, "") is not None, status


def test_a_phrase_beats_the_status():
    assert code_for(400, "CUDA out of memory") == "out_of_memory"
    assert code_for(409, "A model is still loading") == "loading"
    assert code_for(503, "The GPU is busy") == "gpu_busy"


def test_a_multi_word_noun_is_dropped_rather_than_breaking_the_header():
    assert fields_for("not_found", "Chat generation run not found") == {}
    assert fields_for("not_found", "Model not found") == {"what": "model"}
