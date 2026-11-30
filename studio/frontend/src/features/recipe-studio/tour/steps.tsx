// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { TourStep } from "@/features/tour";
import { translate } from "@/i18n";

function viewsStep(supportsEasyMode: boolean): TourStep {
  return {
    id: "views",
    target: "recipe-views",
    title: supportsEasyMode ? translate("recipeStudio.threeViews") : translate("recipeStudio.twoViews"),
    body: supportsEasyMode ? (
      <>{translate("recipe-studio.easyIsAPlainFormAdvanced")}</>
    ) : (
      <>{translate("recipe-studio.editorIsTheNodeGraphRuns")}</>
    ),
  };
}

const saveStep: TourStep = {
  id: "save",
  target: "recipe-save",
  title: translate("browser.downloadPrompt.save"),
  // A module-level step cannot call a hook; translate() reads the current locale directly.
  body: <>{translate("recipe-studio.recipesAreStoredOnThis")}</>,
};

export function buildRecipeEditorTourSteps({
  isGraphView,
  supportsEasyMode,
}: {
  isGraphView: boolean;
  supportsEasyMode: boolean;
}): TourStep[] {
  if (!isGraphView) {
    return [viewsStep(supportsEasyMode), saveStep];
  }

  return [
    viewsStep(supportsEasyMode),
    {
      id: "canvas",
      target: "recipe-canvas",
      title: translate("recipeStudio.theGraph"),
      body: (
        <>{translate("recipe-studio.eachNodeIsOneStepAnd")}</>
      ),
    },
    {
      id: "add-step",
      target: "recipe-add-step",
      title: translate("recipeStudio.addAStep"),
      body: (
        <>{translate("recipe-studio.sourceDataSamplersModelCallsValidators")}</>
      ),
    },
    {
      id: "run",
      target: "recipe-run",
      title: translate("recipeStudio.checkAndRun"),
      body: (
        <>{translate("recipe-studio.checkReportsBrokenWiresAndMissing")}</>
      ),
    },
  ];
}
