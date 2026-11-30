// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { TourStep } from "@/features/tour";
import { translate } from "@/i18n";
import { studioNavStep } from "../steps/nav";

export const studioHistoryTourSteps: TourStep[] = [
  studioNavStep,
  {
    id: "history",
    target: "studio-history",
    title: translate("studio.pastRuns"),
    body: (
      <>{translate("studio.everyFinishedOrStoppedRunWith")}</>
    ),
  },
];
