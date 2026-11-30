// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { TourStep } from "@/features/tour";
import { translate } from "@/i18n";

export const studioTrainingTourSteps: TourStep[] = [
  {
    id: "progress",
    target: "studio-training-progress",
    title: translate("studio.progressAndEta"),
    body: (
      <>{translate("studio.phaseSaysWhatIsHappeningRight")}</>
    ),
  },
  {
    id: "train-loss",
    target: "studio-training-loss",
    title: translate("studio.trainingLoss"),
    body: (
      <>{translate("studio.watchTheDirectionNotTheNumber")}</>
    ),
  },
  {
    id: "eval-loss",
    target: "studio-eval-loss",
    title: translate("studio.evalTextLoss"),
    body: (
      <>{translate("studio.yourSanityCheckTrainingLossFalling")}</>
    ),
  },
  {
    id: "stop",
    target: "studio-training-stop",
    title: translate("images.stopAndSave"),
    body: (
      <>{translate("studio.stopAnyTimeStopAndSave")}</>
    ),
  },
];
