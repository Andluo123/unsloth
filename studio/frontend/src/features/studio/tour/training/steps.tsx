// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { TourStep } from "@/features/tour";
import { translate } from "@/i18n";

export const studioTrainingTourSteps: TourStep[] = [
  {
    id: "progress",
    target: "studio-training-progress",
    title: "Progress and ETA",
    body: (
      <>{translate("studio.phaseSaysWhatIsHappeningRight")}</>
    ),
  },
  {
    id: "train-loss",
    target: "studio-training-loss",
    title: "Training loss",
    body: (
      <>{translate("studio.watchTheDirectionNotTheNumber")}</>
    ),
  },
  {
    id: "eval-loss",
    target: "studio-eval-loss",
    title: "Eval loss",
    body: (
      <>{translate("studio.yourSanityCheckTrainingLossFalling")}</>
    ),
  },
  {
    id: "stop",
    target: "studio-training-stop",
    title: "Stop and save",
    body: (
      <>{translate("studio.stopAnyTimeStopAndSave")}</>
    ),
  },
];
