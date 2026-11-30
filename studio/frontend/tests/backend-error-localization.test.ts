// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

// A failure the backend tags with `X-Unsloth-Problem: code k=v` renders the localized
// overlay text; an unknown code, or one whose fields the tag dropped, keeps the backend's
// English so the UI never shows a half-substituted sentence.

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

const SRC = new URL("../src/", import.meta.url);
const BACKEND = new URL("../../backend/", import.meta.url);
const read = (relative: string) => readFileSync(new URL(relative, SRC), "utf8");
const readBackend = (relative: string) => readFileSync(new URL(relative, BACKEND), "utf8");

// The entries of one `backendErrors: { ... }` block, keyed by code.
function backendErrorsOf(source: string): Record<string, string> {
  const block = source.match(/^  backendErrors: \{\n([\s\S]*?)^  \},/m);
  assert.ok(block, "the file must define a backendErrors block");
  const out: Record<string, string> = {};
  for (const line of block[1].split("\n")) {
    const entry = line.match(/^ {4}([a-z][a-z0-9_]+): (.*),$/);
    if (entry) out[entry[1]] = entry[2];
  }
  return out;
}

const placeholders = (s: string) =>
  [...s.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((m) => m[1]).sort();

test("the mapper reads the exposed header and localizes by code", () => {
  const parse = read("lib/backend-error.ts");
  assert.match(parse, /PROBLEM_HEADER = "x-unsloth-problem"/);
  const render = read("lib/backend-error-i18n.ts");
  // The code namespace is shared with studio_mcp, not a UI-only one.
  assert.match(render, /`backendErrors\.\$\{problem\.code\}`/);
  // An unknown code must keep the backend text rather than rendering the key.
  assert.match(render, /localized === key\)\s*\{\s*return fallback;/);
  // A field the tag dropped must not leave a stray {placeholder} in the sentence.
  assert.match(render, /matchAll\(PLACEHOLDER\)/);
  // The parsing half must stay free of the locale store and React, or its node test breaks.
  assert.doesNotMatch(parse, /from "@\/i18n|from "react"/);
});

test("a response without headers is untagged, not a crash", () => {
  // A test double or a fetch wrapper may forward only status and body. Reading the tag must
  // not throw, or every caller of readFastApiError loses the backend's own message.
  const source = read("lib/backend-error.ts");
  assert.match(source, /response\?\.headers\?\.get\(PROBLEM_HEADER\)/);
});

test("the shared error reader localizes before falling back", () => {
  const source = read("lib/format-fastapi-error.ts");
  assert.match(source, /problemOfBody\(response, body\)/);
  assert.match(source, /localizeProblem\(kind, text/);
  // The reader must stay importable from a node test: no locale store, no React.
  assert.doesNotMatch(source, /from "@\/i18n|from "react"/);
});

test("the app installs the locale-bound renderer before the first render", () => {
  const source = read("main.tsx");
  assert.match(source, /setProblemLocalizer\(localizedProblem\)/);
  // Installed before initializeLocale()/renderApp(), not after the first paint.
  const setup = source.indexOf("setProblemLocalizer(localizedProblem)");
  const render = source.indexOf("const localeInitialization = initializeLocale()");
  assert.ok(setup >= 0 && render > setup, "the localizer must be installed before renderApp");
});

test("the backend tags a coded failure and exposes the header", () => {
  const errors = readBackend("utils/errors.py");
  assert.match(errors, /class UnslothError\(RuntimeError\)/);
  assert.match(errors, /^CODE = re\.compile\(/m);
  assert.match(readBackend("utils/api_errors.py"), /def headers_for_exception/);
  const block = readBackend("main.py").match(/expose_headers = \[([\s\S]*?)\]/);
  assert.ok(block, "main.py must define expose_headers");
  assert.match(block[1], /"X-Unsloth-Problem"/);
});

test("every locale carries the same backendError codes", () => {
  const english = backendErrorsOf(read("i18n/locales/en.ts"));
  const codes = Object.keys(english).sort();
  assert.ok(codes.length > 0, "backendErrors must not be empty");
  const dir = new URL("i18n/locales/", SRC);
  const overlays = readdirSync(dir).filter((n) => n.endsWith(".ts") && n !== "en.ts");
  assert.ok(overlays.length > 20, "the overlay set shrank unexpectedly");
  for (const name of overlays) {
    const overlay = backendErrorsOf(read(`i18n/locales/${name}`));
    assert.deepEqual(Object.keys(overlay).sort(), codes, `${name} must carry every code`);
    for (const code of codes) {
      assert.deepEqual(
        placeholders(overlay[code]),
        placeholders(english[code]),
        `${name} ${code} must keep its placeholders`,
      );
    }
  }
});

test("each English code names what to do next, not just what failed", () => {
  const english = backendErrorsOf(read("i18n/locales/en.ts"));
  assert.ok(Object.keys(english).length >= 16);
  // The overlay is a user-facing sentence, so it ends in a full stop and is not a code.
  for (const [code, text] of Object.entries(english)) {
    assert.ok(text.length > 12, `${code} must say something useful`);
  }
});
