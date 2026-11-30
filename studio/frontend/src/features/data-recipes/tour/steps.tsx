// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { TourStep } from "@/features/tour";
import { translate } from "@/i18n";

export function buildDataRecipesTourSteps({
  ready,
  hasRecipes,
}: {
  ready: boolean;
  hasRecipes: boolean;
}): TourStep[] {
  const steps: TourStep[] = [
    {
      id: "new",
      target: "recipes-new",
      title: "Build a dataset",
      body: (
        <>{translate("data-recipes.aRecipeTurnsRawDocumentsInto")}</>
      ),
    },
  ];

  if (!ready) return steps;

  steps.push(
    hasRecipes
      ? {
          id: "list",
          target: "recipes-list",
          title: "Your recipes",
          body: (
            <>{translate("data-recipes.openOneToEditItsSteps")}</>
          ),
        }
      : {
          id: "templates",
          target: "recipes-templates",
          title: "Learning recipes",
          body: (
            <>{translate("data-recipes.workedExamplesYouCanOpenAnd")}</>
          ),
        },
  );

  return steps;
}
