// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { MIN_RANGE_S } from "../components/waveform-range";
import type {
  MusicEditAction,
  MusicEditDraft,
  MusicModeRule,
} from "./music-types";
import { translate } from "@/i18n";

export const MUSIC_EDIT_ACTION_LABEL: Record<MusicEditAction, string> = {
  get repaint() {
    return translate("audio.repaint");
  },
  get extend() {
    return translate("audio.extend");
  },
  get cover() {
    return translate("audio.cover");
  },
  get continue() {
    return translate("audio.addParts");
  },
  get inpaint() {
    return translate("audio.inpaint");
  },
  get restyle() {
    return translate("audio.restyle");
  },
};

export const MUSIC_EDIT_ACTION_HINT: Record<MusicEditAction, string> = {
  repaint:
    translate("audio.regenerateTheSelectedPartKeepThe"),
  get extend() {
    return translate("audio.addNewMusicAfterTheEnd");
  },
  get cover() {
    return translate("audio.sameStructureNewStyle");
  },
  get continue() {
    return translate("audio.addsNewPartsAcrossTheWhole");
  },
  get inpaint() {
    return translate("audio.regenerateTheSelectedParts");
  },
  get restyle() {
    return translate("audio.reRenderTheWholeClipIn");
  },
};

export const REPAINT_BEYOND_END_S = 30;

export const EXTEND_MIN_S = 5;
export const EXTEND_MAX_S = 120;

export const MUSIC_EDIT_DEFAULT_STRENGTH: Partial<
  Record<MusicEditAction, number>
> = {
  cover: 0.5,
  restyle: 0.45,
};

export function editUsesRanges(action: MusicEditAction | null): boolean {
  return action === "repaint" || action === "inpaint";
}

export function editUsesStrength(action: MusicEditAction | null): boolean {
  return action === "cover" || action === "restyle";
}

export function editMaxRanges(
  rule: MusicModeRule,
  action: MusicEditAction | null,
): number {
  if (action === "repaint") return 1;
  if (action === "inpaint") return Math.max(1, rule.max_ranges ?? 1);
  return 0;
}

export function editBeyondEndS(action: MusicEditAction | null): number {
  return action === "repaint" ? REPAINT_BEYOND_END_S : 0;
}

export function editActions(rule: MusicModeRule): MusicEditAction[] {
  return rule.actions ?? [];
}

export function formatEditLimit(seconds: number): string {
  if (seconds >= 60 && seconds % 60 === 0) {
    const minutes = seconds / 60;
    return `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
  }
  return `${Math.round(seconds)} s`;
}

export function editSourceTooLong(
  rule: MusicModeRule,
  sourceDurationS: number | null,
): string | null {
  if (rule.max_source_s === undefined || sourceDurationS === null) return null;
  return sourceDurationS > rule.max_source_s
    ? translate("audio.editClipsUpToTrimIt2", { v0: String(formatEditLimit(rule.max_source_s)) })
    : null;
}

// Times come back rounded to a hundredth; allow that much slack.
const EPSILON = 0.011;

export function editRangeProblem(
  rule: MusicModeRule,
  draft: Pick<MusicEditDraft, "action" | "ranges">,
  sourceDurationS: number | null,
): string | null {
  const { action, ranges } = draft;
  if (!editUsesRanges(action)) return null;
  if (ranges.length === 0) {
    return action === "inpaint"
      ? translate("audio.selectThePartsToChangeOn")
      : translate("audio.selectThePartToChangeOn");
  }
  const max = editMaxRanges(rule, action);
  if (ranges.length > max) {
    return max === 1
      ? translate("audio.selectOnePartToChange")
      : translate("audio.selectUpToParts2", { v0: max });
  }
  for (const range of ranges) {
    if (
      !(Number.isFinite(range.start_s) && Number.isFinite(range.end_s)) ||
      range.start_s < 0 ||
      range.end_s - range.start_s < MIN_RANGE_S - EPSILON
    ) {
      return translate("audio.makeEachSelectedPartAtLeast2", { v0: MIN_RANGE_S });
    }
    if (sourceDurationS === null) continue;
    if (range.start_s >= sourceDurationS) {
      return translate("audio.aSelectedPartStartsAfterThe");
    }
    if (range.end_s > sourceDurationS + editBeyondEndS(action) + EPSILON) {
      return action === "repaint"
        ? translate("audio.aRepaintCanReachAtMost2", { v0: REPAINT_BEYOND_END_S })
        : translate("audio.aSelectedPartRunsPastThe");
    }
  }
  return null;
}

export function musicEditProblem(
  rule: MusicModeRule,
  draft: MusicEditDraft,
  sourceDurationS: number | null,
): string | null {
  if (!draft.source) return translate("audio.pickAClipToEdit");
  const actions = editActions(rule);
  if (actions.length === 0) return translate("audio.thisTextModelCannotEditClips");
  if (!(draft.action && actions.includes(draft.action))) {
    return translate("audio.pickWhatToDoWithThe");
  }
  const tooLong = editSourceTooLong(rule, sourceDurationS);
  if (tooLong) return tooLong;
  const rangeProblem = editRangeProblem(rule, draft, sourceDurationS);
  if (rangeProblem) return rangeProblem;
  if (
    draft.action === "extend" &&
    !(draft.extendS >= EXTEND_MIN_S && draft.extendS <= EXTEND_MAX_S)
  ) {
    return translate("audio.addBetweenAndSeconds2", { v0: EXTEND_MIN_S, v1: EXTEND_MAX_S });
  }
  if (!draft.prompt.trim()) {
    return editUsesStrength(draft.action)
      ? translate("audio.describeTheNewStyle")
      : translate("audio.describeWhatTheNewPartShould");
  }
  return null;
}

export type SendAction = "edit" | "extend";

export function sendActionsFor(
  editActions: readonly string[],
): readonly SendAction[] {
  if (editActions.length === 0) return [];
  return editActions.includes("extend") ? ["edit", "extend"] : ["edit"];
}
