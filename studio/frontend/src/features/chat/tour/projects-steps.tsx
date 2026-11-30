// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { TourStep } from "@/features/tour";
import { translate } from "@/i18n";

export function buildProjectsTourSteps({
  hasProjects,
}: {
  hasProjects: boolean;
}): TourStep[] {
  const steps: TourStep[] = [
    {
      id: "new",
      target: "projects-new",
      title: translate("chat.makeAProject"),
      body: (
        <>{translate("chat.aProjectKeepsRelatedChatsTogether")}</>
      ),
    },
    {
      id: "io",
      target: "projects-io",
      title: translate("browser.importBookmarksSetting"),
      body: (
        <>{translate("chat.exportChatsAsJsonlCsvOr")}</>
      ),
    },
  ];

  if (hasProjects) {
    steps.push({
      id: "list",
      target: "projects-list",
      title: translate("chat.openAProject"),
      body: (
        <>{translate("chat.clickARowToOpenIt")}</>
      ),
    });
  }

  return steps;
}
