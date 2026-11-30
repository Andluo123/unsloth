// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { PickerFitStatus } from "./media-picker-fit";
import { translate } from "@/i18n";

export interface FitVerdict {
  label: string;
  tone: string;
  hint: string;
}

export const AMBER = "!text-yellow-600 dark:!text-yellow-400";
export const ORANGE = "!text-orange-600 dark:!text-orange-300";

/** Over the VRAM Budget but under the card: `_select_gpus` hands it to --fit every time. */
export const MIGHT_FIT: FitVerdict = {
  label: translate("hub.overBudget"),
  tone: AMBER,
  hint: translate("hub.largerThanYourVramBudgetAllows"),
};
/** Past the card; llama-server never refuses a GGUF on size, --fit offloads. */
export const OFFLOADS: FitVerdict = {
  label: translate("hub.doesNotFit"),
  tone: ORANGE,
  hint: translate("hub.modelMayNotFitButStill"),
};
/** checkVramFit's 75-100% band, the only source of `tight`: fits on the card with no --fit. */
export const DEVICE_TIGHT: FitVerdict = {
  label: translate("picker.unifiedTightFit"),
  tone: AMBER,
  hint: translate("modelPicker.usesNearlyAllYourVramWith"),
};
/** A torch load has no --fit: the pipeline goes wholly on the device. */
export const WONT_FIT: FitVerdict = {
  label: translate("hub.doesNotFit"),
  tone: ORANGE,
  // "memory", not "VRAM": this also covers diffusion refusals on a shared pool.
  hint: translate("modelPicker.estimatedMemoryExceedsThisDeviceS"),
};

/** tight/exceeds come only from torch or QLoRA estimates, which never offload. */
export const VRAM_VERDICT: Record<PickerFitStatus, FitVerdict | null> = {
  fits: null,
  offload: {
    label: translate("modelPicker.ramOffloading"),
    tone: AMBER,
    hint: translate("modelPicker.mightBeSlowerWithRamOffloading"),
  },
  marginal: MIGHT_FIT,
  tight: DEVICE_TIGHT,
  partial: OFFLOADS,
  ram: null,
  streamed: {
    label: translate("hub.fitsLookupTablesStreamedFromDisk"),
    tone: AMBER,
    hint: translate("hub.fitsWithItsLookupTablesStreamed"),
  },
  oom: OFFLOADS,
  exceeds: WONT_FIT,
};

/** `marginal` is not over budget: it is a full GPU load with little room to spare. */
export function isOverBudget(status?: PickerFitStatus | null): boolean {
  return (
    status === "partial" ||
    status === "ram" ||
    status === "oom" ||
    status === "exceeds"
  );
}
