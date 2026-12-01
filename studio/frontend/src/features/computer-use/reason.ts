// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { translate, type TranslationKey } from "@/i18n";
import type { ComputerUseStatus } from "./api";

/** The backend sends a code next to its English reason so the UI can localize it. */
export function computerUseReason(
  status: Pick<ComputerUseStatus, "reason" | "reasonCode">,
): string | null {
  const code = status.reasonCode;
  if (!code) return status.reason;
  const key = `computerUse.reason.${code.replace(/^computerUse\./, "")}` as TranslationKey;
  const text = translate(key);
  return text === key ? status.reason : text;
}
