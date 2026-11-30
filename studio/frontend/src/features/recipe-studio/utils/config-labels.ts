// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type {
  ExpressionDtype,
  LlmType,
  SamplerType,
} from "../types";
import { translate } from "@/i18n";

const SAMPLER_LABELS: Record<SamplerType, string> = {
  category: translate("recipeStudio.category"),
  subcategory: translate("recipeStudio.subcategory"),
  uniform: translate("recipeStudio.randomNumber"),
  gaussian: "Bell-curve number",
  bernoulli: "Yes/no value",
  datetime: translate("recipeStudio.dateAndTime"),
  timedelta: translate("recipeStudio.timeOffset"),
  uuid: translate("recipeStudio.uniqueId"),
  person: translate("recipeStudio.syntheticPerson"),
  person_from_faker: translate("recipeStudio.syntheticPerson"),
};

const LLM_LABELS: Record<LlmType, string> = {
  text: translate("recipeStudio.aiText"),
  structured: translate("recipeStudio.aiStructuredData"),
  code: translate("recipeStudio.aiCode"),
  judge: translate("recipeStudio.aiScorer"),
};

const EXPRESSION_LABELS: Record<ExpressionDtype, string> = {
  str: translate("assistantUi.text"),
  int: "Int",
  float: translate("recipeStudio.float"),
  bool: translate("recipeStudio.bool"),
};

export function labelForSampler(type: SamplerType): string {
  return SAMPLER_LABELS[type] ?? translate("recipeStudio.generatedField");
}

export function labelForLlm(type: LlmType): string {
  return LLM_LABELS[type] ?? "AI";
}

export function labelForExpression(type: ExpressionDtype): string {
  return EXPRESSION_LABELS[type] ?? translate("recipeStudio.formula");
}
