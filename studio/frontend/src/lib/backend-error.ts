// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

/** Reads the machine tag a backend failure carries.
 *
 * The backend keeps its English `detail` and tags the failure with `X-Unsloth-Problem:
 * code k=v`. The code names the localized message and the fields fill its `{placeholders}`.
 * This module only parses that tag, so it imports nothing and a node test can load it;
 * `./backend-error-i18n` turns a parsed tag into localized text.
 */

export const PROBLEM_HEADER = "x-unsloth-problem";

export type BackendProblem = {
  readonly code: string;
  readonly fields: Readonly<Record<string, string>>;
};

// Mirrors `studio_mcp.problems._CODE`; a field value is `[A-Za-z0-9_.-]{1,64}`.
const CODE = /^[a-z][a-z0-9_]{1,63}$/;

/** `code k=v ...` as the backend sent it, or null for an absent or malformed tag. */
export function parseProblem(
  value: string | null | undefined,
): BackendProblem | null {
  if (!value) {
    return null;
  }
  const [code, ...pairs] = value.trim().split(/\s+/);
  if (!code || !CODE.test(code)) {
    return null;
  }
  const fields: Record<string, string> = {};
  for (const pair of pairs) {
    const at = pair.indexOf("=");
    if (at > 0) {
      fields[pair.slice(0, at)] = pair.slice(at + 1);
    }
  }
  return { code, fields };
}

/** The problem a response carries, from its exposed `X-Unsloth-Problem` header. */
export function problemOf(
  response: { headers?: Headers | null } | null | undefined,
): BackendProblem | null {
  // A test double, or a fetch wrapper that only forwards status and body, may carry no
  // headers at all; that is simply an untagged failure, not a crash.
  return parseProblem(response?.headers?.get(PROBLEM_HEADER));
}

/**
 * The problem from a response whose body was already read: the header first, then the
 * `code` field an OpenAI or Anthropic envelope carries. The `/v1/*` routes put it there
 * instead of a header, so both surfaces localize through the same table.
 */
export function problemOfBody(
  response: { headers?: Headers | null } | null | undefined,
  body: unknown,
): BackendProblem | null {
  const tagged = problemOf(response);
  if (tagged) {
    return tagged;
  }
  const code = envelopeCode(body);
  return code ? { code, fields: {} } : null;
}

function envelopeCode(body: unknown): string | null {
  if (!body || typeof body !== "object") {
    return null;
  }
  const payload = body as { code?: unknown; error?: unknown };
  const candidates = [
    payload.code,
    (payload.error as { code?: unknown } | undefined)?.code,
  ];
  for (const candidate of candidates) {
    if (typeof candidate === "string" && CODE.test(candidate)) {
      return candidate;
    }
  }
  return null;
}
