// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

// Own module: importing from the page would pull it into the eager bundle via __root.tsx.

import type { ApiMonitorEntry } from "@/features/chat/types/api";
import { translate } from "@/i18n";

export function isLifecycleEntry(entry: ApiMonitorEntry): boolean {
  return entry.kind === "lifecycle";
}

export function lifecycleLabel(entry: ApiMonitorEntry): string {
  if (entry.event === "unload") {
    return entry.reason === "idle" ? translate("apiMonitor.modelUnloadedIdle") : translate("apiMonitor.modelUnloaded");
  }
  if (entry.event === "download") {
    if (entry.status === "running") {
      const pct = entry.progress;
      return typeof pct === "number"
        ? translate("apiMonitor.downloadingModel2", { v0: String(Math.round(pct)) })
        : translate("studio.progress.phase.downloadingModel");
    }
    if (entry.status === "completed") {
      return translate("apiMonitor.modelDownloaded");
    }
    // A cancel is deliberate, so calling it a failure misreads the user's action.
    return entry.status === "cancelled"
      ? translate("apiMonitor.modelDownloadCancelled")
      : translate("apiMonitor.modelDownloadFailed");
  }
  if (entry.status === "running") {
    return translate("studio.progress.phase.loadingModel");
  }
  if (entry.status === "completed") {
    return translate("apiMonitor.modelLoaded");
  }
  return translate("apiMonitor.modelLoadFailed");
}
