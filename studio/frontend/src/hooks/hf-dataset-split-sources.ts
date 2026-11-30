// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { hasDatasetsServer } from "@/lib/hf-endpoint";
import { translate } from "@/i18n";

export interface HfSplitEntry {
  dataset: string;
  config: string;
  split: string;
}

export type LoadHfDatasetSplitsArgs = {
  datasetName: string;
  accessToken?: string;
  localPath?: string | null;
  online: boolean;
  preferLocalCache: boolean;
  signal: AbortSignal;
};

export type DatasetSplitLoadResult = {
  entries: HfSplitEntry[];
  error: string | null;
  source: "local" | "remote" | "hub" | "manual";
};

export type DatasetSplitFetchers = {
  local: (args: LoadHfDatasetSplitsArgs) => Promise<HfSplitEntry[]>;
  remote: (args: LoadHfDatasetSplitsArgs) => Promise<HfSplitEntry[]>;
  hub: (args: LoadHfDatasetSplitsArgs) => Promise<HfSplitEntry[]>;
};

export function normalizeDatasetSplitsError(message: string): string {
  const normalized = message.toLowerCase();
  if (normalized.includes("is not on modelscope")) {
    return message;
  }
  if (
    normalized.includes("dataset scripts are no longer supported") ||
    normalized.includes("runs arbitrary python code")
  ) {
    return translate("lib.weCanTLoadSubsetSplit");
  }
  if (
    normalized.includes("unauthorized") ||
    normalized.includes("authorization") ||
    normalized.includes("forbidden") ||
    normalized.includes("access token") ||
    normalized.includes("private") ||
    normalized.includes("gated") ||
    normalized.includes("401") ||
    normalized.includes("403")
  ) {
    return translate("lib.unableToLoadDatasetSplitsThis");
  }
  if (normalized.includes("not found") || normalized.includes("404")) {
    return translate("lib.datasetNotFoundCheckTheDataset");
  }
  return translate("lib.unableToLoadDatasetSplitOptions");
}

function throwIfAborted(signal: AbortSignal): void {
  if (signal.aborted) {
    throw new DOMException(translate("lib.theOperationWasAborted"), "AbortError");
  }
}

export async function loadHfDatasetSplits(
  args: LoadHfDatasetSplitsArgs,
  fetchers: DatasetSplitFetchers,
): Promise<DatasetSplitLoadResult> {
  if (args.preferLocalCache) {
    try {
      const entries = await fetchers.local(args);
      throwIfAborted(args.signal);
      if (entries.length > 0) {
        return { entries, error: null, source: "local" };
      }
    } catch {
      throwIfAborted(args.signal);
    }
  }

  if (args.online) {
    let failure: unknown = null;
    const sources = hasDatasetsServer() ? (["remote", "hub"] as const) : (["hub"] as const);
    for (const source of sources) {
      try {
        const entries = await fetchers[source](args);
        throwIfAborted(args.signal);
        if (entries.length > 0) {
          return { entries, error: null, source };
        }
      } catch (error) {
        throwIfAborted(args.signal);
        failure = error;
      }
    }
    if (failure !== null) {
      const message =
        failure instanceof Error
          ? failure.message
          : translate("lib.failedToFetchDatasetSplits");
      return {
        entries: [],
        error: normalizeDatasetSplitsError(message),
        source: "manual",
      };
    }
  }

  return {
    entries: [],
    error:
      translate("lib.datasetConfigAndSplitMetadataIs"),
    source: "manual",
  };
}
