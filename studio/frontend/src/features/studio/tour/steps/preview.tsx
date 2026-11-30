// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { TourStep } from "@/features/tour";
import { translate } from "@/i18n";

export const studioPreviewStep: TourStep = {
  id: "preview",
  target: "studio-run-preview",
  title: translate("studio.checkThenStart"),
  body: (
    <>{translate("studio.stepCountBatchSizeContextAnd")}</>
  ),
};
