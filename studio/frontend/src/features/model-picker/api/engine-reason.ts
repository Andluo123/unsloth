// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { translate } from "@/i18n";
import type { TranslationKey } from "@/i18n";

/** The backend reports why a managed engine cannot run here. Newer builds also send a
 * stable code, so the sentence can be localized instead of shown in English. */
export function engineReason(
  engine: {
    unsupported_reason: string | null;
    unsupported_reason_code?: string | null;
    unsupported_reason_params?: Record<string, string | number> | null;
  },
): string | null {
  const code = engine.unsupported_reason_code;
  if (!code) return engine.unsupported_reason;
  const key = ("engineReason." + code.replace(/^engine\./, "")) as TranslationKey;
  const params = engine.unsupported_reason_params ?? {};
  const text = translate(key, params);
  // An unknown code falls through to the English sentence rather than showing the raw key.
  return text === key ? engine.unsupported_reason : text;
}
