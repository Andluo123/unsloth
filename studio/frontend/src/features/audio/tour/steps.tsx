// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { TourStep } from "@/features/tour";
import { translate } from "@/i18n";
import type { AudioWorkflowId } from "../workflows";

const modeStep: TourStep = {
  id: "mode",
  target: "audio-mode",
  title: "Pick a page",
  body: (
    <>{translate("audio.openThePageTitleToSwitch")}</>
  ),
};

const MAIN_SLOT = "Loading one replaces the model in the main slot.";

const MODEL_STEP_BODY: Record<AudioWorkflowId, string> = {
  speak: `Text-to-speech models, including voices you fine-tuned under On Device. ${MAIN_SLOT}`,
  clone: `Models that can speak in the voice of a short recording you give them. ${MAIN_SLOT}`,
  edit: `Models that can change words in a recording and keep the voice. ${MAIN_SLOT}`,
  convert: `Voice conversion models. ${MAIN_SLOT}`,
  music: `Music models. ${MAIN_SLOT}`,
  separate: `Source separation models. ${MAIN_SLOT}`,
  transcribe:
    "Speech recognition models. They run beside your chat model, not in its place.",
};

function modelStep(workflow: AudioWorkflowId): TourStep {
  return {
    id: "model",
    target: "audio-model",
    title: "Pick a model",
    body: <>{MODEL_STEP_BODY[workflow]}</>,
  };
}

const outputStep: TourStep = {
  id: "output",
  target: "audio-output",
  title: "Output",
  body: (
    <>{translate("audio.clipsPlayHereAndStayIn")}</>
  ),
};

export function buildAudioTourSteps({
  workflow,
}: {
  workflow: AudioWorkflowId;
}): TourStep[] {
  if (workflow === "transcribe") {
    return [
      modeStep,
      modelStep(workflow),
      {
        id: "record",
        target: "audio-record",
        title: "Record or upload",
        body: (
          <>{translate("audio.recordFromYourMicrophoneAndIt")}</>
        ),
      },
      outputStep,
    ];
  }

  if (workflow === "separate") {
    return [
      modeStep,
      modelStep(workflow),
      {
        id: "source",
        target: "audio-separate-source",
        title: "Track",
        body: (
          <>{translate("audio.uploadRecordOrPickTheTrack")}</>
        ),
      },
      {
        id: "output",
        target: "audio-output",
        title: "Stems",
        body: (
          <>{translate("audio.eachStemGetsItsOwnRow")}</>
        ),
      },
    ];
  }

  if (workflow === "clone") {
    return [
      modeStep,
      modelStep(workflow),
      {
        id: "reference",
        target: "audio-clone-reference",
        title: "Reference clip",
        body: (
          <>{translate("audio.uploadRecordOrPickAFew")}</>
        ),
      },
      {
        id: "transcript",
        target: "audio-clone-transcript",
        title: "What's said in the clip",
        body: (
          <>{translate("audio.someModelsNeedTheClipS")}</>
        ),
      },
      {
        id: "text",
        target: "audio-clone-text",
        title: "Text to speak",
        body: <>What the cloned voice should say.</>,
      },
      outputStep,
    ];
  }

  if (workflow === "convert") {
    return [
      modeStep,
      modelStep(workflow),
      {
        id: "source",
        target: "audio-convert-source",
        title: "Recording",
        body: (
          <>
            Upload, record or pick the speech or singing to convert. Its words
            and timing stay; only the voice changes.
          </>
        ),
      },
      {
        id: "target",
        target: "audio-convert-target",
        title: "Target voice",
        body: (
          <>{translate("audio.theVoiceItShouldSoundLike")}</>
        ),
      },
      {
        ...outputStep,
        body: (
          <>{translate("audio.resultsPlayHereAndStayIn")}</>
        ),
      },
    ];
  }

  if (workflow === "edit") {
    return [
      modeStep,
      modelStep(workflow),
      {
        id: "recording",
        target: "audio-edit-recording",
        title: "Recording",
        body: (
          <>{translate("audio.uploadRecordOrPickUpTo")}</>
        ),
      },
      {
        id: "transcript",
        target: "audio-edit-transcript",
        title: "Check the transcript",
        body: (
          <>{translate("audio.itFillsInByItselfFix")}</>
        ),
      },
      {
        id: "changes",
        target: "audio-edit-changes",
        title: "Make your changes",
        body: (
          <>{translate("audio.changeAddOrRemoveWordsThe")}</>
        ),
      },
      outputStep,
    ];
  }

  return [
    modeStep,
    modelStep(workflow),
    {
      id: "settings",
      target: "audio-settings",
      title: "Settings",
      body:
        workflow === "music" ? (
          <>{translate("audio.lyricsPlusADescriptionOfThe")}</>
        ) : (
          <>{translate("audio.yourTextPlusVoiceAndStyle")}</>
        ),
    },
    outputStep,
  ];
}
