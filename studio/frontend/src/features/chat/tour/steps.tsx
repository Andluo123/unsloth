// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { TourStep } from "@/features/tour";
import { translate } from "@/i18n";

export function buildChatTourSteps({
  canShowNav,
  canCompare,
  openModelSelector,
  closeModelSelector,
  openSettings,
  closeSettings,
  enterCompare,
  exitCompare,
}: {
  canShowNav: boolean;
  canCompare: boolean;
  openModelSelector: () => void;
  closeModelSelector: () => void;
  openSettings: () => void;
  closeSettings: () => void;
  enterCompare: () => void;
  exitCompare: () => void;
}): TourStep[] {
  const steps: TourStep[] = [
    {
      id: "model",
      target: "chat-model-selector",
      title: "Pick a model",
      body: (
        <>{translate("chat.loadsAModelForInferenceRuns")}</>
      ),
    },
    {
      id: "model-tabs",
      target: "chat-model-selector-popover",
      title: "Find a model",
      body: (
        <>{translate("chat.discoverModelsIsUnslothSCurated")}</>
      ),
      onEnter: openModelSelector,
      onExit: closeModelSelector,
    },
    {
      id: "plus-menu",
      target: "chat-plus-menu",
      title: "Tools and attachments",
      body: (
        <>{translate("chat.openThisToAttachPdfsImages")}</>
      ),
    },
    {
      id: "settings",
      target: "chat-settings",
      title: "Run settings",
      body: (
        <>{translate("chat.temperatureTopPTopKSystem")}</>
      ),
      onEnter: openSettings,
      onExit: closeSettings,
    },
  ];

  if (canShowNav) {
    steps.unshift({
      id: "nav",
      target: "navbar",
      title: "Where everything lives",
      body: (
        <>{translate("chat.chatRunsModelsTrainFineTunes")}</>
      ),
    });
  }

  if (canCompare) {
    steps.push({
      id: "compare-view",
      target: "chat-compare-view",
      title: "Compare two models",
      body: (
        <>{translate("chat.onePromptTwoThreadsSideBy")}</>
      ),
      onEnter: enterCompare,
      onExit: exitCompare,
    });
  }

  return steps;
}
