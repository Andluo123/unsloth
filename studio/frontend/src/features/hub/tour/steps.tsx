// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { TourStep } from "@/features/tour";
import { translate } from "@/i18n";

const catalogStep: TourStep = {
  id: "catalog",
  target: "hub-catalog",
  title: translate("hub.results"),
  body: (
    <>{translate("hub.openAnyModelForItsFiles")}</>
  ),
};

const detailStep: TourStep = {
  id: "detail",
  target: "hub-detail",
  title: "Model details",
  body: (
    <>{translate("hub.filesQuantVariantsAndSizesWith")}</>
  ),
};

export function buildHubTourSteps({
  catalogCovered,
}: {
  catalogCovered: boolean;
}): TourStep[] {
  return [
    {
      id: "tabs",
      target: "hub-tabs",
      title: "Discover or On Device",
      body: (
        <>{translate("hub.discoverBrowsesHuggingFaceOnDevice")}</>
      ),
    },
    {
      id: "search",
      target: "hub-search",
      title: "Search the Hub",
      body: (
        <>
          Search by name, or paste <span className="font-mono">org/model</span>{" "}
          to jump straight to a repo. Unsloth's own quants rank first.
        </>
      ),
    },
    {
      id: "device",
      target: "hub-device",
      title: "Your hardware",
      body: (
        <>{translate("hub.vramRamAndCacheSizeSo")}</>
      ),
    },
    catalogCovered ? detailStep : catalogStep,
  ];
}
