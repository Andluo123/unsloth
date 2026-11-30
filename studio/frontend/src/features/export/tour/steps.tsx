// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { TourStep } from "@/features/tour";
import { translate } from "@/i18n";

export const exportTourSteps: TourStep[] = [
  {
    id: "training-run",
    target: "export-training-run",
    title: "Pick a run",
    body: (
      <>{translate("export.startHereEachRunHoldsThe")}</>
    ),
  },
  {
    id: "checkpoint",
    target: "export-checkpoint",
    title: "Pick a checkpoint",
    body: (
      <>{translate("export.theLastCheckpointIsNotAlways")}</>
    ),
  },
  {
    id: "method",
    target: "export-method",
    title: "Choose a format",
    body: (
      <>{translate("export.mergedIsAFull16Bit")}</>
    ),
  },
  {
    id: "cta",
    target: "export-cta",
    title: "Export",
    body: (
      <>{translate("export.saveToThisDeviceOrPush")}</>
    ),
  },
];
