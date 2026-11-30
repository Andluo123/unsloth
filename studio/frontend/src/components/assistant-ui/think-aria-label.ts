
import { translate } from "@/i18n";// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

export interface ThinkToggleState {
  reasoningLockedOn: boolean;
  modelLoaded: boolean;
  reasoningDisabled: boolean;
  effectiveReasoningEnabled: boolean;
}

export function thinkToggleAriaLabel(state: ThinkToggleState): string {
  if (state.reasoningLockedOn) return translate("assistantUi.thinkingIsRequiredForThisModel");
  if (!state.modelLoaded) return translate("assistantUi.thinkingModelNotLoaded");
  if (state.reasoningDisabled)
    return translate("assistantUi.thinkingNotSupportedByThisModel");
  return state.effectiveReasoningEnabled
    ? translate("assistantUi.disableThinking")
    : translate("assistantUi.enableThinking");
}

export interface ThinkEffortState {
  modelLoaded: boolean;
  reasoningDisabled: boolean;
  reasoningEffort: string;
}

// Locked-on isn't special-cased: the effort dropdown stays interactive.
export function thinkEffortAriaLabel(state: ThinkEffortState): string {
  if (!state.modelLoaded) return translate("assistantUi.thinkingModelNotLoaded");
  if (state.reasoningDisabled)
    return translate("assistantUi.thinkingNotSupportedByThisModel");
  return translate("assistantUi.reasoningEffort2", { v0: state.reasoningEffort });
}
