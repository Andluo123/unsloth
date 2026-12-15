// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type {
  ExpressionDtype,
  LlmType,
  SamplerType,
} from "../types";
import { translate } from "@/i18n";

const SAMPLER_LABELS: Record<SamplerType, string> = {
  get category() {
    return translate("recipeStudio.category");
  },
  get subcategory() {
    return translate("recipeStudio.subcategory");
  },
  get uniform() {
    return translate("recipeStudio.randomNumber");
  },
  gaussian: "Bell-curve number",
  bernoulli: "Yes/no value",
  get datetime() {
    return translate("recipeStudio.dateAndTime");
  },
  get timedelta() {
    return translate("recipeStudio.timeOffset");
  },
  get uuid() {
    return translate("recipeStudio.uniqueId");
  },
  get person() {
    return translate("recipeStudio.syntheticPerson");
  },
  get person_from_faker() {
    return translate("recipeStudio.syntheticPerson");
  },
};

const LLM_LABELS: Record<LlmType, string> = {
  get text() {
    return translate("recipeStudio.aiText");
  },
  get structured() {
    return translate("recipeStudio.aiStructuredData");
  },
  get code() {
    return translate("recipeStudio.aiCode");
  },
  get judge() {
    return translate("recipeStudio.aiScorer");
  },
};

const EXPRESSION_LABELS: Record<ExpressionDtype, string> = {
  get str() {
    return translate("assistantUi.text");
  },
  int: "Int",
  get float() {
    return translate("recipeStudio.float");
  },
  get bool() {
    return translate("recipeStudio.bool");
  },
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
