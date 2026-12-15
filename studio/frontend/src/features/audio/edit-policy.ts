// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import {
  type AudioSourceSelection,
  EDIT_SOURCE_MAX_SECONDS,
  EDIT_SOURCE_SLACK_SECONDS,
} from "./audio-run-request";
import {
  EDIT_TOO_LONG,
  type EditDelivery,
  type EditMode,
} from "./edit-adapters";
import { countChanges } from "./edit-diff";
import { translate } from "@/i18n";

export const EDIT_COPY = {
  get recordingLabel() {
    return translate("audio.recording");
  },
  get recordingHint() {
    return translate("audio.upTo30SOfOne");
  },
  get transcriptLabel() {
    return translate("audio.n1CheckTheTranscript");
  },
  transcriptHint:
    translate("audio.fixAnyWordTheRecognizerGot"),
  get changesLabel() {
    return translate("audio.n2MakeYourChanges");
  },
  changesPlaceholder: "The transcript appears here for you to change…",
  get changesHint() {
    return translate("audio.changeAddOrRemoveWordsEach");
  },
  get resetLabel() {
    return translate("audio.resetToTranscript");
  },
  get wordsTab() {
    return translate("audio.words");
  },
  get deliveryTab() {
    return translate("audio.delivery");
  },
  get speedLabel() {
    return translate("audio.words");
  },
  get pitchLabel() {
    return translate("audio.raisePitch");
  },
  get deliveryLabel() {
    return translate("audio.n2ChangeTheDelivery");
  },
  pitchHint:
    "Below 1× is slower, above is faster. FireRedAudio can raise pitch, not lower it, and makes one pass per change.",
  get howItEditsTitle() {
    return translate("audio.howEditsApply");
  },
  vevo2SwitchNote:
    translate("audio.vevo2ReloadsForEditingWhenIt"),
  emptyText:
    translate("audio.addARecordingFixItsTranscript"),
} as const;

export const EDIT_NO_SOURCE = translate("audio.addARecordingToEdit");
export const EDIT_SOURCE_BUSY = "Waiting for the recording…";
export const EDIT_SOURCE_EXPIRED = translate("audio.thisRecordingExpiredAddIt");
export const EDIT_SOURCE_TOO_LONG = translate("audio.editWorksOnRecordingsUpTo2", { v0: EDIT_SOURCE_MAX_SECONDS });
export const EDIT_TRANSCRIBING = "Checking the transcript…";
export const EDIT_TRANSCRIPT_EMPTY = "Type what's said in the recording.";
export const EDIT_NO_CHANGES = translate("audio.changeAtLeastOneWordIn");
export const EDIT_CHANGES_EMPTY = translate("audio.keepAtLeastOneWordIn");
export const EDIT_DELIVERY_EMPTY = translate("audio.pickASpeedOrAPitch");

export type EditBlockerActionId =
  | "add-recording"
  | "choose-recording"
  | "transcribe"
  | "type-transcript"
  | "focus-changes";

interface EditBlockerAction {
  id: EditBlockerActionId;
  label: string;
}

interface EditBlocker {
  kind: string;
  reason: string;
  actions: readonly EditBlockerAction[];
}

interface EditBlockerInput {
  source: AudioSourceSelection | null;
  sourceBusy: boolean;
  sourceExpired: boolean;
  sourceError?: string | null;
  sourceDurationS: number | null;
  transcribing: boolean;
  transcript: string;
  edited: string;
  mode: EditMode;
  delivery: EditDelivery;
  panelError: string | null;
}

const blocker = (
  kind: string,
  reason: string,
  actions: EditBlockerAction[] = [],
): EditBlocker => ({ kind, reason, actions });

/** The first missing page input, in rail order. Model blockers come from the host first;
 *  Delivery reads no words, so the transcript steps apply to Words only. */
export function editBlocker(input: EditBlockerInput): EditBlocker | null {
  if (!input.source && !input.sourceBusy) {
    return blocker("source", input.sourceError || EDIT_NO_SOURCE, [
      { id: "add-recording", label: translate("audio.addRecording") },
    ]);
  }
  if (input.sourceBusy) return blocker("source-busy", EDIT_SOURCE_BUSY);
  if (input.sourceExpired) {
    return blocker("source-expired", EDIT_SOURCE_EXPIRED, [
      { id: "add-recording", label: translate("audio.addItAgain") },
    ]);
  }
  if (
    typeof input.sourceDurationS === "number" &&
    input.sourceDurationS > EDIT_SOURCE_MAX_SECONDS + EDIT_SOURCE_SLACK_SECONDS
  ) {
    return blocker("source-too-long", EDIT_SOURCE_TOO_LONG, [
      { id: "choose-recording", label: translate("audio.chooseAnother") },
    ]);
  }
  if (input.mode === "words") {
    if (input.transcribing) return blocker("transcribing", EDIT_TRANSCRIBING);
    if (!input.transcript.trim()) {
      return blocker("transcript", EDIT_TRANSCRIPT_EMPTY, [
        { id: "transcribe", label: translate("audio.transcribeIt") },
        { id: "type-transcript", label: translate("audio.typeIt") },
      ]);
    }
    if (!input.edited.trim()) {
      return blocker("changes-empty", EDIT_CHANGES_EMPTY, [
        { id: "focus-changes", label: translate("audio.goToStep2") },
      ]);
    }
    const changes = countChanges(input.transcript, input.edited);
    if (changes === null) return blocker("too-long", EDIT_TOO_LONG);
    if (changes === 0) {
      return blocker("changes", EDIT_NO_CHANGES, [
        { id: "focus-changes", label: translate("audio.goToStep2") },
      ]);
    }
  }
  if (input.panelError) return blocker("panel", input.panelError);
  if (
    input.mode === "delivery" &&
    Math.abs(input.delivery.speed - 1) < 1e-6 &&
    !(input.delivery.pitchSteps > 0)
  ) {
    return blocker("delivery", EDIT_DELIVERY_EMPTY);
  }
  return null;
}
