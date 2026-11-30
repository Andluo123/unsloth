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
import { translate, type TranslationKey } from "@/i18n";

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
    get label() { return translate("scheduledTasks.form.create"); },
    get heading() { return translate("images.createImages"); },
    requires: null,
    // Not the pencil: that is the sidebar's New chat icon.
    icon: AiImageIcon,
    get hint() { return translate("images.generateANewImageFromA"); },
  },
  {
    id: "edit",
    get label() { return translate("shell.sections.edit"); },
    icon: Edit03Icon,
    requires: "edit",
    get hint() { return translate("images.changeAnImageWithAnInstruction"); },
  },
  {
    id: "transform",
    get label() { return translate("images.transform"); },
    icon: MagicWand01Icon,
    requires: "img2img",
    get hint() { return translate("images.redrawAnImageFromYourPrompt"); },
  },
  {
    id: "inpaint",
    get label() { return translate("audio.inpaint"); },
    icon: PaintbrushIcon,
    requires: "inpaint",
    get hint() { return translate("images.regenerateAPaintedRegion"); },
  },
  {
    id: "extend",
    get label() { return translate("audio.extend"); },
    icon: ExpandArrowsIcon,
    requires: "outpaint",
    get hint() { return translate("images.growTheCanvasAndFillThe"); },
  },
  {
    id: "upscale",
    get label() { return translate("images.upscale"); },
    icon: ZoomInAreaIcon,
    requires: "upscale",
    hint: "Enlarge and re-detail an image",
  },
  {
    id: "reference",
    get label() { return translate("audio.reference"); },
    icon: ImagesIcon,
    requires: "reference",
    get hint() { return translate("images.generateGuidedByAReferenceImage"); },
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

const EXAMPLE_PROMPT_KEYS: Record<WorkflowId, TranslationKey> = {
  create: "images.aCozyWoodenCabinOnA",
  edit: "images.makeTheSkyABrightSunset",
  transform: "images.turnThisIntoAWatercolorPainting",
  inpaint: "images.aFluffyOrangeCatCurledUp",
  extend: "images.continueTextTheSceneOutwardWithMore",
  upscale: "images.sharpHighlyDetailedPhotoWithCrisp",
  reference: "images.theCharacterFromTheReferenceExploring",
};

/** Resolved on read: a module-level translate() would freeze the first locale it saw. */
export function workflowExamplePrompt(workflow: WorkflowId): string {
  return translate(EXAMPLE_PROMPT_KEYS[workflow] ?? EXAMPLE_PROMPT_KEYS.create);
}

