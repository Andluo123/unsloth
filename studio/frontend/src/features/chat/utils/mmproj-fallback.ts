// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { CpuFallbackReason, MmprojFallbackReason } from "../types/api";
import { translate } from "@/i18n";

/** Shared so both load paths describe a CPU fallback identically. */
export const CPU_FALLBACK_MESSAGE =
  translate("chat.theAutoSelectedVulkanBackendCrashed");

const CPU_FALLBACK_MESSAGES: Record<CpuFallbackReason, string> = {
  vulkan_startup_crash: CPU_FALLBACK_MESSAGE,
  vulkan_no_device:
    translate("chat.noUsableVulkanGpuWasFound"),
  vulkan_startup_stall:
    translate("chat.theAutoSelectedVulkanBackendStopped"),
};

/** The sentence for a CPU fallback reason, or null for one this build does not know. */
export function cpuFallbackMessage(
  reason: string | null | undefined,
): string | null {
  return reason && Object.hasOwn(CPU_FALLBACK_MESSAGES, reason)
    ? CPU_FALLBACK_MESSAGES[reason as CpuFallbackReason]
    : null;
}

const MMPROJ_FALLBACK_MESSAGES: Record<MmprojFallbackReason, string> = {
  // Three causes lead here (predicted no-fit, GPU alloc failure, crash), so name only the outcome.
  cpu_offload:
    translate("chat.unslothIsRunningTheVisionProjector"),
  projector_incompatible:
    translate("chat.theVisionProjectorIsIncompatibleWith"),
  projector_startup_failure:
    translate("chat.theVisionProjectorCouldNotStart"),
};

export function isTextOnlyMmprojFallback(
  reason: MmprojFallbackReason | null | undefined,
): boolean {
  return (
    reason === "projector_incompatible" ||
    reason === "projector_startup_failure"
  );
}

export function mmprojFallbackMessage(reason: MmprojFallbackReason): string {
  return MMPROJ_FALLBACK_MESSAGES[reason];
}

export function mmprojLoadNotice(
  modelName: string,
  reason: MmprojFallbackReason,
): { title: string; description: string } {
  return {
    title:
      reason === "cpu_offload"
        ? translate("chat.loadedWithVisionOnCpu2", { v0: modelName })
        : `${modelName} loaded without vision`,
    description: mmprojFallbackMessage(reason),
  };
}

/** Covers both fallbacks: a CPU-fallback replay can set both, and neither may be dropped.
 *  `placementNote` is information for a load that is otherwise fine, so it never makes the notice a warning. */
export function loadFallbackNotice(
  baseTitle: string,
  cpuFallbackReason: CpuFallbackReason | null | undefined,
  mmprojFallbackReason: MmprojFallbackReason | null | undefined,
  offloadNotice?: { titleSuffix: string; description: string } | null,
  placementNote?: string | null,
): { title: string; description: string | undefined; degraded: boolean } {
  const textOnly = isTextOnlyMmprojFallback(mmprojFallbackReason);
  const offload = cpuFallbackReason ? null : (offloadNotice ?? null);

  let suffix = "";
  if (cpuFallbackReason && textOnly) {
    suffix = translate("chat.onCpuWithoutVision");
  } else if (cpuFallbackReason) {
    suffix = translate("chat.onCpu");
  } else if (offload) {
    suffix = textOnly
      ? `${offload.titleSuffix}, without vision`
      : offload.titleSuffix;
  } else if (mmprojFallbackReason === "cpu_offload") {
    suffix = translate("chat.withTextVisionOnCpu");
  } else if (textOnly) {
    suffix = " without vision";
  }

  const parts: string[] = [];
  if (cpuFallbackReason) {
    parts.push(cpuFallbackMessage(cpuFallbackReason) ?? CPU_FALLBACK_MESSAGE);
  }
  if (offload) {
    parts.push(offload.description);
  } else if (!cpuFallbackReason && placementNote) {
    parts.push(placementNote);
  }
  if (mmprojFallbackReason) {
    parts.push(mmprojFallbackMessage(mmprojFallbackReason));
  }

  return {
    title: `${baseTitle}${suffix}`,
    description: parts.length > 0 ? parts.join(" ") : undefined,
    degraded: Boolean(cpuFallbackReason || offload || mmprojFallbackReason),
  };
}
