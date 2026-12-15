// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { toast } from "@/lib/toast";
import { translate, type TranslationKey } from "@/i18n";

export const LOAD_WARNING_TOAST_ID = "model-load-warning";

/**
 * The backend builds these warnings as English prose with measured numbers in it, and
 * it is the authority on what happened, so the wording is translated here from the
 * sentence shapes it emits rather than rebuilt on the client.
 */
/**
 * The backend builds these warnings as English prose with measured numbers in it, and
 * it is the authority on what happened, so the wording is translated here from the
 * sentence shapes it emits rather than rebuilt on the client. Each pattern is applied
 * to the whole text: the backend joins sentences that depend on one another, so
 * splitting first would break the longer shapes.
 */
const WARNING_PATTERNS: ReadonlyArray<{
  match: RegExp;
  key: TranslationKey;
  values: (m: RegExpMatchArray) => Record<string, string>;
}> = [
  {
    match:
      /About ([\d.]+) GB of this model does not fit in GPU memory and would run from system RAM\. Only about ([\d.]+) GB is available and ([\d.]+) GB of that is kept free for the rest of the system, leaving about ([\d.]+) GB usable\./g,
    key: "loadWarning.noneFitsGpu",
    values: (m) => ({ need: m[1], available: m[2], kept: m[3], usable: m[4] }),
  },
  {
    match:
      /About ([\d.]+) GB of this model does not fit in GPU memory and would run from system RAM\./g,
    key: "loadWarning.partDoesNotFitGpu",
    values: (m) => ({ need: m[1] }),
  },
  {
    match: /The weights are memory-mapped, so the machine pages them in from disk as it runs\./g,
    key: "loadWarning.weightsMemoryMapped",
    values: () => ({}),
  },
  {
    match:
      /Loading anyway: expect slow generation, and slower still on a hard disk than on an SSD\./g,
    key: "loadWarning.loadingAnywaySlow",
    values: () => ({}),
  },
  {
    match: /A smaller or more quantized GGUF, or more free memory, would run faster\./g,
    key: "loadWarning.smallerModelWouldRunFaster",
    values: () => ({}),
  },
  {
    match: /Unsloth turned on memory mapping, which llama\.cpp leaves off by default on this integrated GPU\./g,
    key: "loadWarning.memoryMappingTurnedOnForIgpu",
    values: () => ({}),
  },
  {
    match:
      /This model was set to load without memory mapping, and with its vision projector in system RAM it was too large to load that way, so Unsloth loaded it with memory mapping instead\. The projector then failed to start and this session is text-only, which the weights alone would have fit\. The running server keeps the memory mapping it started with; load the model again to run it as you asked\./g,
    key: "loadWarning.pageableOverrideTextOnly",
    values: () => ({}),
  },
  {
    match:
      /With its vision projector in system RAM this model could run out of memory without memory mapping, llama\.cpp's default on this integrated GPU, so Unsloth loaded it with memory mapping instead\. The projector then failed to start and this session is text-only, which the weights alone would have fit\. The running server keeps the memory mapping it started with\./g,
    key: "loadWarning.pageableAutoOverrideTextOnly",
    values: () => ({}),
  },
];

/** A shape this table does not know is left in English rather than dropped. */
export function translateLoadWarning(warning: string): string {
  let out = warning;
  for (const pattern of WARNING_PATTERNS) {
    out = out.replace(pattern.match, (substring, ...groups) =>
      translate(pattern.key, pattern.values([substring, ...groups] as unknown as RegExpMatchArray)),
    );
  }
  return out;
}

export function showLoadWarning(
  warning: string | null | undefined,
  title: string = translate("loadWarningToast.modelLoadedWithAWarning"),
): void {
  if (!warning) {
    toast.dismiss(LOAD_WARNING_TOAST_ID);
    return;
  }
  toast.warning(title, {
    id: LOAD_WARNING_TOAST_ID,
    description: translateLoadWarning(warning),
    duration: 12000,
    closeButton: true,
  });
}
