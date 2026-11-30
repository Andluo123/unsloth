// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { TourStep } from "@/features/tour";
import { translate } from "@/i18n";

export const apiMonitorTourSteps: TourStep[] = [
  {
    id: "endpoint",
    target: "api-endpoint",
    title: translate("apiMonitor.yourEndpoint"),
    body: (
      <>{translate("api-monitor.unslothServesAnOpenaiCompatibleApi")}</>
    ),
  },
  {
    id: "toolbar",
    target: "api-toolbar",
    title: translate("apiMonitor.modelControls"),
    body: (
      <>{translate("api-monitor.loadOrSwitchTheModelThe")}</>
    ),
  },
  {
    id: "log",
    target: "api-log",
    title: translate("apiMonitor.requestLog"),
    body: (
      <>{translate("api-monitor.pickARequestToSeeIts")}</>
    ),
  },
];
