// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

/** Turns a parsed backend failure into localized text, bound to the locale store.
 *
 * Split from `./backend-error` so the parsing half stays importable from a node test.
 * An unknown code, or one whose fields the tag dropped, falls back to the backend English.
 */

import { getLocale, useLocale } from "@/i18n/locale-store";
import { translate } from "@/i18n/messages";
import type { Locale, TranslationKey } from "@/i18n/messages";
import { useCallback } from "react";
import type { BackendProblem } from "@/lib/backend-error";

const PLACEHOLDER = /\{([a-zA-Z0-9_]+)\}/g;

function problemKey(problem: BackendProblem): TranslationKey {
  return `backendErrors.${problem.code}` as TranslationKey;
}

/**
 * The localized message for `problem`, or `fallback` (the backend's English) when nobody has
 * localized that code yet, when the catalog interpolates a field the tag omitted, so the
 * sentence would render with a leftover `{placeholder}`, or when the value is the key.
 */
export function problemText(
  problem: BackendProblem | null,
  fallback: string,
  locale: Locale,
): string {
  if (!problem) {
    return fallback;
  }
  const key = problemKey(problem);
  const localized = translate(key, problem.fields, locale);
  if (localized === key) {
    return fallback;
  }
  for (const match of localized.matchAll(PLACEHOLDER)) {
    if (!(match[1] in problem.fields)) {
      return fallback;
    }
  }
  return localized;
}

/** `problemText` in the active locale, for a non-React call site. */
export function localizedProblem(
  problem: BackendProblem | null,
  fallback: string,
): string {
  return problemText(problem, fallback, getLocale());
}

/** `problemText` bound to the active locale, for a React render path. */
export function useProblemText(): (
  problem: BackendProblem | null,
  fallback: string,
) => string {
  const locale = useLocale();
  return useCallback(
    (problem: BackendProblem | null, fallback: string) =>
      problemText(problem, fallback, locale),
    [locale],
  );
}
