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
  labelKey: TranslationKey;
  headingKey?: TranslationKey;
  requires: string | null;
  icon: IconSvgElement;
  hintKey: TranslationKey;
}> = [
  {
    id: "create",
    labelKey: "imagesWorkflows.create",
    headingKey: "imagesWorkflows.createImages",
    requires: null,
    // Not the pencil: that is the sidebar's New chat icon.
    icon: AiImageIcon,
    hintKey: "imagesWorkflows.generateImagesFromPrompts",
  },
  {
    id: "edit",
    labelKey: "imagesWorkflows.edit",
    icon: Edit03Icon,
    requires: "edit",
    hintKey: "imagesWorkflows.changeAnImageWithAnInstruction",
  },
  {
    id: "transform",
    labelKey: "imagesWorkflows.transform",
    icon: MagicWand01Icon,
    requires: "img2img",
    hintKey: "imagesWorkflows.redrawAnImageFromYourPrompt",
  },
  {
    id: "inpaint",
    labelKey: "imagesWorkflows.inpaint",
    icon: PaintbrushIcon,
    requires: "inpaint",
    hintKey: "imagesWorkflows.regenerateAPaintedRegion",
  },
  {
    id: "extend",
    labelKey: "imagesWorkflows.extend",
    icon: ExpandArrowsIcon,
    requires: "outpaint",
    hintKey: "imagesWorkflows.growTheCanvasAndFillTheEdges",
  },
  {
    id: "upscale",
    labelKey: "imagesWorkflows.upscale",
    icon: ZoomInAreaIcon,
    requires: "upscale",
    hintKey: "imagesWorkflows.enlargeAndReDetailAnImage",
  },
  {
    id: "reference",
    labelKey: "imagesWorkflows.reference",
    icon: ImagesIcon,
    requires: "reference",
    hintKey: "imagesWorkflows.generateGuidedByAReferenceImage",
  },
];

/** Create and Edit only: the others need a strength or mask, which servers' /images/edits do not take uniformly. */
export const CONNECTION_WORKFLOWS: readonly WorkflowId[] = ["create", "edit"];

/** Keyed by the backend workflow id; resolved at call time so a locale switch is picked up. */
const BACKEND_WORKFLOW_RECIPE_LABEL_KEYS: Record<string, TranslationKey> = {
  txt2img: "imagesWorkflows.create",
  img2img: "imagesWorkflows.transform",
  edit: "imagesWorkflows.edit",
  inpaint: "imagesWorkflows.inpaint",
  outpaint: "imagesWorkflows.extend",
  upscale: "imagesWorkflows.upscale",
  reference: "imagesWorkflows.reference",
};

export function recipeWorkflowLabel(workflow: string | null | undefined): string {
  if (!workflow) return translate("imagesWorkflows.create");
  const key = BACKEND_WORKFLOW_RECIPE_LABEL_KEYS[workflow];
  return key ? translate(key) : workflow;
}

export function recipeWorkflowTab(workflow: string | null | undefined): WorkflowId {
  return WORKFLOW_TABS.find((t) => t.requires === workflow)?.id ?? "create";
}

export const WORKFLOW_EXAMPLE_PROMPTS: Record<WorkflowId, string> = {
  create:
    "A cozy wooden cabin on a snowy mountain at dusk, warm light glowing from the windows, pine trees and gently falling snow. Cinematic photo, soft golden light.",
  edit: "Make the sky a bright sunset orange and add a red kite flying above the trees.",
  transform:
    "Turn this into a watercolor painting with soft pastel colors and loose, visible brush strokes.",
  inpaint:
    "A fluffy orange cat curled up asleep in the painted area, soft window light, realistic fur.",
  extend:
    "Continue the scene outward with more sandy beach, gentle waves and palm trees under a clear blue sky.",
  upscale: "Sharp, highly detailed photo with crisp textures, clean edges and natural colors.",
  reference:
    "The character from the reference exploring a neon lit city street at night, cinematic lighting.",
};
/** Lookup used by the picker placeholder; kept alongside the record for lazy-label safety. */
export function workflowExamplePrompt(workflow: WorkflowId): string {
  return WORKFLOW_EXAMPLE_PROMPTS[workflow] ?? WORKFLOW_EXAMPLE_PROMPTS.create;
}


