
import { translate } from "@/i18n";// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

const MLX_DRAFTER_LABELS: Record<string, string> = {
  mtp: "MTP",
  dflash: "DFlash",
  dspark: "DSpark",
  eagle3: "EAGLE-3",
};

/** Copy for an MLX load's spec_fallback_reason, or null for a code MLX does not report. Several
 *  backend paths share each code, so the copy states only what every one of them implies, and the
 *  outcome follows what runs: the reason can name a drafter passed over while another attached. */
export function mlxSpecFallbackMessage(
  reason: string,
  drafterKind: string | null,
): string | null {
  const outcome =
    drafterKind == null
      ? "so it is running without speculative decoding"
      : drafterKind === "ngram"
        ? "so it is drafting with n-gram copies only"
        : `so it is drafting with ${MLX_DRAFTER_LABELS[drafterKind] ?? drafterKind} instead`;
  switch (reason) {
    case "drafter_not_found":
      return translate("chat.aDrafterThisLoadAskedFor2", { v0: outcome });
    case "drafter_incompatible":
      return translate("chat.aDrafterWasFoundButCould2", { v0: outcome });
    case "drafter_no_memory":
      return translate("chat.theDrafterCouldNotBeConfirmed2", { v0: outcome });
    case "runtime_error":
      return translate("chat.speculativeDecodingCouldNotStartFor2", { v0: outcome });
    case "auto_context_cost":
      return translate("chat.autoLeftOutADrafterThat2", { v0: outcome });
    default:
      return null;
  }
}
