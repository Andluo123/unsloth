// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { TourStep } from "@/features/tour";
import { translate } from "@/i18n";

export const exportTourSteps: TourStep[] = [
  {
    id: "training-run",
    target: "export-training-run",
    title: translate("export.pickARun"),
    body: (
      <>{translate("export.startHereEachRunHoldsThe")}</>
    ),
  },
  {
    id: "checkpoint",
    target: "export-checkpoint",
    title: translate("export.pickACheckpoint"),
    body: (
      <>{translate("export.theLastCheckpointIsNotAlways")}</>
    ),
  },
  {
    id: "method",
    target: "export-method",
    title: translate("export.chooseAFormat"),
    body: (
      <>{translate("export.mergedIsAFull16Bit")}</>
    ),
  },
  {
    id: "cta",
    target: "export-cta",
    title: translate("browser.exportBookmarks"),
    body: (
      <>{translate("export.saveToThisDeviceOrPush")}</>
    ),
  },
];
