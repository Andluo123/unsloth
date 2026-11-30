// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { resolvedSelectValue, type ResolvedControl } from "./resolved-precision.ts";
import { translate } from "@/i18n";

export const INT8_ATTENTION_CHOICES = ["auto", "on", "off"] as const;
export type Int8AttentionChoice = (typeof INT8_ATTENTION_CHOICES)[number];

export const INT8_ATTENTION_LABEL = translate("lib.int8Attention");

export const INT8_ATTENTION_OPTIONS: [Int8AttentionChoice, string][] = [
  ["auto", "Auto"],
  ["on", "On"],
  ["off", "Off"],
];

export const INT8_ATTENTION_HINT =
  () => translate("lib.studioSInt8AttentionKernelAuto");

export const ATTENTION_SELECT_HINT =
  () => translate("lib.attentionKernelAuto2");

/** Null leaves the select alone (older backend, sd.cpp, MLX); a declined "on" snaps to "off". */
export function int8AttentionSelection(
  resolved: ResolvedControl | undefined | null,
): Int8AttentionChoice | null {
  return resolvedSelectValue(resolved, (v) => {
    const text = v.trim().toLowerCase();
    if (text === "none") return "off";
    return INT8_ATTENTION_CHOICES.find((o) => o === text) ?? null;
  });
}
