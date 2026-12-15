// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { HfSortKey } from "@/features/hub/hooks/use-hub-model-search";
import {
  NewReleasesIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import type { ModelFormatFilter } from "../types";
import { translate } from "@/i18n";

export type ChannelId =
  | "unsloth-trending"
  | "unsloth-latest"
  | "unsloth-safetensors";

export interface ChannelPreset {
  id: ChannelId;
  label: string;
  icon: IconSvgElement;
  hint: string;
  owner?: string;
  tags?: readonly string[];
  query?: string;
  idSuffix?: string;
  format: ModelFormatFilter;
  sort: HfSortKey;
  finetunableOnly?: boolean;
}

export const CHANNEL_PRESETS: readonly ChannelPreset[] = [
  {
    id: "unsloth-trending",
    label: translate("hub.unslothTrending"),
    icon: SparklesIcon,
    hint: translate("hub.mostTrendingModelsPublishedByUnsloth"),
    owner: "unsloth",
    tags: ["gguf"],
    format: "recommended",
    sort: "trendingScore",
  },
  {
    id: "unsloth-latest",
    label: translate("hub.latestUnsloth"),
    icon: NewReleasesIcon,
    hint: translate("hub.freshlyReleasedModelsFromTheUnsloth"),
    owner: "unsloth",
    format: "all",
    // Trending weighed against creation date (lib/fresh-ranking.ts).
    sort: "fresh",
  },
  {
    id: "unsloth-safetensors",
    label: "Fine-tune ready",
    icon: SlidersHorizontalIcon,
    hint: translate("hub.checkpointsReadyToFineTune"),
    owner: "unsloth",
    format: "checkpoint",
    sort: "lastModified",
    finetunableOnly: true,
  },
];

export function findChannel(id: ChannelId | null): ChannelPreset | null {
  if (!id) return null;
  return CHANNEL_PRESETS.find((preset) => preset.id === id) ?? null;
}

export type HubSection = "trending" | "latest" | "finetune";

export const SECTION_TO_CHANNEL: Record<HubSection, ChannelId> = {
  trending: "unsloth-trending",
  latest: "unsloth-latest",
  finetune: "unsloth-safetensors",
};

export const CHANNEL_TO_SECTION: Record<ChannelId, HubSection> = {
  "unsloth-trending": "trending",
  "unsloth-latest": "latest",
  "unsloth-safetensors": "finetune",
};

export const HUB_SECTION_TITLE: Record<HubSection, string> = {
  get trending() {
    return translate("hub.trendingNow");
  },
  get latest() {
    return translate("hub.latestUnslothModels");
  },
  finetune: "Fine-tune Ready",
};
