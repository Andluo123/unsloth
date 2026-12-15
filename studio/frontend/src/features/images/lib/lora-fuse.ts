// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { resolvedSelectValue, type ResolvedControl } from "../../../lib/resolved-precision.ts";
import { translate } from "@/i18n";

/** Per-load "Merge LoRA for speed" choice; auto follows UNSLOTH_DIFFUSION_LORA_FUSE, else off. */
export const LORA_FUSE_CHOICES = ["auto", "on", "off"] as const;
export type LoraFuseChoice = (typeof LORA_FUSE_CHOICES)[number];

export const LORA_FUSE_CONTROL_LABEL = translate("images.mergeLoraForSpeed");

export const LORA_FUSE_OPTIONS: [LoraFuseChoice, string][] = [
  ["auto", "Auto"],
  ["on", "On"],
  ["off", "Off"],
];

export const LORA_FUSE_CONTROL_HINT =
  "Folds an unchanged LoRA set into the model weights from the second render on, so renders skip the adapter math. Faster, but slightly less exact: the merged weights are rounded once to the model's precision. Auto keeps it off unless UNSLOTH_DIFFUSION_LORA_FUSE=1 is set on this install. Takes effect on the next load; Speed mode Off and offloaded models stay unmerged.";

/** Null leaves the select alone (older backend, sd.cpp, MLX). */
export function loraFuseSelection(
  resolved: ResolvedControl | undefined | null,
): LoraFuseChoice | null {
  return resolvedSelectValue(resolved, (v) => {
    const text = v.trim().toLowerCase();
    return LORA_FUSE_CHOICES.find((o) => o === text) ?? null;
  });
}

/** Loaded build row for the backend's `lora_fuse` status: whether the attached LoRA set is folded into the weights. */
// Folding rounds the merged weights once to the denoiser's dtype, so the output is close to, not bit for bit, the
// unfused one.
const FUSED_DIFFERS =
  translate("images.fusedAndUnfusedOutputCanDiffer");

const LORA_FUSE_LABELS: Record<string, { label: string; detail: string }> = {
  fused: {
    get label() {
      return translate("images.fused");
    },
    get detail() {
      return translate("images.theLoraSetIsFoldedInto2", { v0: FUSED_DIFFERS });
    },
  },
  baked: {
    get label() {
      return translate("images.fusedAtLoad");
    },
    get detail() {
      return translate("images.theLoraSetWasMergedInto2", { v0: FUSED_DIFFERS });
    },
  },
  side_branch: {
    label: "Unmerged (side branch)",
    detail: "The LoRA set runs as a separate low-rank branch beside the released denoiser weights (bf16 or the hosted int8), so the weights are never rewritten or rounded and every render computes the adapter math.",
  },
  pending: {
    get label() {
      return translate("images.notFusedYet");
    },
    detail: "A new LoRA set runs unfused once; the next render with the same set can fold it.",
  },
  disabled: {
    get label() {
      return translate("images.notFusedFusionOff");
    },
    detail: "LoRA fusion is off on this load. Set Merge LoRA for speed to On and reload, or set UNSLOTH_DIFFUSION_LORA_FUSE=1 on this install.",
  },
  bit_exact: {
    label: "Not fused (bit-exact)",
    get detail() {
      return translate("images.speedModeOffKeepsTheUnfused");
    },
  },
  offload: {
    get label() {
      return translate("images.notFusedOffload");
    },
    get detail() {
      return translate("images.theDenoiserWeightsMoveBetweenCpu");
    },
  },
  quantized: {
    get label() {
      return translate("images.notFusedQuantized");
    },
    detail: "A quantized transformer keeps the adapters it baked in at load.",
  },
  unsupported: {
    get label() {
      return translate("images.notFused");
    },
    get detail() {
      return translate("images.theseAdaptersOrWeightsCannotBe");
    },
  },
};

export function loraFuseLabel(
  status: string | null | undefined,
): { label: string; detail: string } | null {
  if (!status) return null;
  return LORA_FUSE_LABELS[status] ?? null;
}
