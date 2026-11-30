// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { DIFFUSION_TRAIN_GUIDE_URLS } from "../train/diffusion-train-guides";
import { translate } from "@/i18n";
import { ReadMore, type TourStep } from "@/features/tour";

const modeStep: TourStep = {
  id: "mode",
  target: "images-mode",
  title: translate("images.createOrTrain"),
  body: (
    <>{translate("images.createGeneratesImagesTrainFineTunes")}</>
  ),
};

export function buildImagesTourSteps({
  pageMode,
  trainGuide = "image",
}: {
  pageMode: "create" | "train";
  trainGuide?: keyof typeof DIFFUSION_TRAIN_GUIDE_URLS;
}): TourStep[] {
  if (pageMode === "train") {
    return [
      modeStep,
      {
        id: "train-dataset",
        target: "images-train-dataset",
        title: translate("images.yourImages"),
        body: (
          <>{translate("images.dropInAFolderPickA")}</>
        ),
      },
      {
        id: "train-start",
        target: "images-train-start",
        title: translate("settings.mcp.toolLabels.startTraining"),
        body: (
          <>
            Runs a LoRA on the base model above. Progress and samples appear on
            the right, and finished LoRAs load back into Create.{" "}
            <ReadMore href={DIFFUSION_TRAIN_GUIDE_URLS[trainGuide]} />
          </>
        ),
      },
    ];
  }

  return [
    modeStep,
    {
      id: "model",
      target: "images-model",
      title: translate("audio.pickAModel"),
      body: (
        <>{translate("images.imageModelsYouHaveDownloadedPlus")}</>
      ),
    },
    {
      id: "settings",
      target: "images-settings",
      title: translate("shell.navigation.settings"),
      body: (
        <>{translate("images.promptAspectRatioStepsGuidanceBatch")}</>
      ),
    },
    {
      id: "preview",
      target: "images-preview",
      title: translate("images.results"),
      body: (
        <>{translate("images.theSelectedImageFillsThisPane")}</>
      ),
    },
  ];
}
