// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import {
  Edit03Icon,
  MagicWand01Icon,
  ZoomInAreaIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
// Relative with .ts: the node tests import this file and cannot resolve @/.
import { ExpandArrowsIcon } from "../../lib/expand-icons.ts";
import { AiImageIcon } from "../../lib/hugeicons-derived.ts";
import { ImagesIcon } from "../../lib/hugeicons-derived.ts";
import { PaintbrushIcon } from "../../lib/paintbrush-icon.ts";
import { translate } from "@/i18n";

export type WorkflowId =
  | "create"
  | "transform"
  | "inpaint"
  | "extend"
  | "upscale"
  | "reference"
  | "edit";

/** `requires` is the backend workflow id the loaded model must support; null = always. */
export const WORKFLOW_TABS: Array<{
  id: WorkflowId;
  label: string;
  heading?: string;
  requires: string | null;
  icon: IconSvgElement;
  hint: string;
}> = [
  {
    id: "create",
    label: translate("scheduledTasks.form.create"),
    heading: translate("images.createImages"),
    requires: null,
    // Not the pencil: that is the sidebar's New chat icon.
    icon: AiImageIcon,
    hint: translate("images.generateANewImageFromA"),
  },
  {
    id: "edit",
    label: translate("shell.sections.edit"),
    icon: Edit03Icon,
    requires: "edit",
    hint: translate("images.changeAnImageWithAnInstruction"),
  },
  {
    id: "transform",
    label: translate("images.transform"),
    icon: MagicWand01Icon,
    requires: "img2img",
    hint: translate("images.redrawAnImageFromYourPrompt"),
  },
  {
    id: "inpaint",
    label: translate("audio.inpaint"),
    icon: PaintbrushIcon,
    requires: "inpaint",
    hint: translate("images.regenerateAPaintedRegion"),
  },
  {
    id: "extend",
    label: translate("audio.extend"),
    icon: ExpandArrowsIcon,
    requires: "outpaint",
    hint: translate("images.growTheCanvasAndFillThe"),
  },
  {
    id: "upscale",
    label: translate("images.upscale"),
    icon: ZoomInAreaIcon,
    requires: "upscale",
    hint: "Enlarge and re-detail an image",
  },
  {
    id: "reference",
    label: translate("audio.reference"),
    icon: ImagesIcon,
    requires: "reference",
    hint: translate("images.generateGuidedByAReferenceImage"),
  },
];

/** Create and Edit only: the others need a strength or mask, which servers' /images/edits do not take uniformly. */
export const CONNECTION_WORKFLOWS: readonly WorkflowId[] = ["create", "edit"];

export const BACKEND_WORKFLOW_RECIPE_LABELS: Record<string, string> = {
  txt2img: translate("scheduledTasks.form.create"),
  img2img: translate("images.transform"),
  edit: translate("shell.sections.edit"),
  inpaint: translate("audio.inpaint"),
  outpaint: translate("audio.extend"),
  upscale: translate("images.upscale"),
  reference: translate("audio.reference"),
  controlnet: "ControlNet",
};

export function recipeWorkflowLabel(workflow: string | null | undefined): string {
  if (!workflow || workflow === "txt2img") return translate("scheduledTasks.form.create");
  return BACKEND_WORKFLOW_RECIPE_LABELS[workflow] ?? workflow;
}

export function recipeWorkflowTab(workflow: string | null | undefined): WorkflowId {
  return WORKFLOW_TABS.find((t) => t.requires === workflow)?.id ?? "create";
}

export const WORKFLOW_EXAMPLE_PROMPTS: Record<WorkflowId, string> = {
  create:
    translate("images.aCozyWoodenCabinOnA"),
  edit: "Make the sky a bright sunset orange and add a red kite flying above the trees.",
  transform:
    translate("images.turnThisIntoAWatercolorPainting"),
  inpaint:
    translate("images.aFluffyOrangeCatCurledUp"),
  extend:
    translate("images.continueTextTheSceneOutwardWithMore"),
  upscale: translate("images.sharpHighlyDetailedPhotoWithCrisp"),
  reference:
    translate("images.theCharacterFromTheReferenceExploring"),
};

