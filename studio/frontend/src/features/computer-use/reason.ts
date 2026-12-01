// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { translate, type TranslationKey } from "@/i18n";
import type { ComputerUseStatus } from "./api";

/**
 * The backend sends a code next to its English reason so the UI can localize it.
 *
 * A build whose backend predates those codes only sends the sentence, so the known
 * sentences are matched too: without this an older installed backend would keep the
 * settings page in English while the rest of the UI is translated.
 */
const KNOWN_REASONS: Record<string, TranslationKey> = {
  "Only the installation owner can use computer use.": "computerUse.reason.ownerOnly",
  "Computer use works only from the Unsloth app, not through an API key.":
    "computerUse.reason.notThroughApiKey",
  "Tools are disabled on this server, so computer use is off.":
    "computerUse.reason.toolsDisabled",
  "Computer use is off because this Unsloth server can be reached from other machines (a network bind, Remote Access, or a hosted notebook). It works only when Unsloth serves the computer it runs on.":
    "computerUse.reason.networkReachable",
};

export function computerUseReason(
  status: Pick<ComputerUseStatus, "reason" | "reasonCode">,
): string | null {
  const raw = status.reason;
  const code = status.reasonCode;
  const key = code
    ? (`computerUse.reason.${code.replace(/^computerUse\./, "")}` as TranslationKey)
    : raw
      ? KNOWN_REASONS[raw.trim()]
      : undefined;
  if (!key) return raw;
  const text = translate(key);
  return text === key ? raw : text;
}
