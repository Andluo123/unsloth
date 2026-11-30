
import { translate } from "@/i18n";// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

// Kept out of config/hardware-verdict.ts (startup bundle): only the lazy Export route needs it.

/** A Desktop Chat only user never typed the --no-torch the backend names. */
export function exportUnsupportedText(
  reason: string | null,
  message: string | null,
  canUpgrade: boolean,
): string {
  if (reason === "no_torch" && canUpgrade)
    return translate("export.exportTextWasLeftOutOfThis");
  return (
    message ??
    translate("export.exportTextRequiresASupportedAcceleratorNvidia")
  );
}
