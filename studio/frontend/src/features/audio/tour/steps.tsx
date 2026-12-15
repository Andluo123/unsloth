// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { TourStep } from "@/features/tour";
import { translate } from "@/i18n";
import type { AudioWorkflowId } from "../workflows";

const modeStep: TourStep = {
  id: "mode",
  target: "audio-mode",
  title: translate("audio.pickAPage"),
  body: (
    <>{translate("audio.openThePageTitleToSwitch")}</>
  ),
};

const MAIN_SLOT = translate("audio.loadingOneReplacesTheModelIn");

const MODEL_STEP_BODY: Record<AudioWorkflowId, string> = {
  get speak() {
    return translate("audio.textToSpeechModelsIncludingVoices2", { v0: MAIN_SLOT });
  },
  clone: `Models that can speak in the voice of a short recording you give them. ${MAIN_SLOT}`,
  edit: `Models that can change words in a recording and keep the voice. ${MAIN_SLOT}`,
  get convert() {
    return translate("audio.voiceConversionModels2", { v0: MAIN_SLOT });
  },
  get music() {
    return translate("audio.musicModels2", { v0: MAIN_SLOT });
  },
  get separate() {
    return translate("audio.sourceSeparationModels2", { v0: MAIN_SLOT });
  },
  transcribe:
    translate("audio.speechRecognitionModelsTheyRunBeside"),
};

function modelStep(workflow: AudioWorkflowId): TourStep {
  return {
    id: "model",
    target: "audio-model",
    title: translate("audio.pickAModel"),
    body: <>{MODEL_STEP_BODY[workflow]}</>,
  };
}

const outputStep: TourStep = {
  id: "output",
  target: "audio-output",
  title: translate("generationStats.timing.output"),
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
        title: translate("audio.recordOrUpload"),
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
        title: translate("audio.track"),
        body: (
          <>{translate("audio.uploadRecordOrPickTheTrack")}</>
        ),
      },
      {
        id: "output",
        target: "audio-output",
        title: translate("audio.stems"),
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
        title: translate("audio.referenceClip"),
        body: (
          <>{translate("audio.uploadRecordOrPickAFew")}</>
        ),
      },
      {
        id: "transcript",
        target: "audio-clone-transcript",
        title: translate("audio.whatSSaidInThe"),
        body: (
          <>{translate("audio.someModelsNeedTheClipS")}</>
        ),
      },
      {
        id: "text",
        target: "audio-clone-text",
        title: translate("audio.textToSpeak"),
        body: <>{translate("audio.whatTheClonedVoiceShould")}</>,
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
        title: translate("audio.recording"),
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
        title: translate("audio.targetVoice"),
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
        title: translate("audio.recording"),
        body: (
          <>{translate("audio.uploadRecordOrPickUpTo")}</>
        ),
      },
      {
        id: "transcript",
        target: "audio-edit-transcript",
        title: translate("audio.checkTheTranscript"),
        body: (
          <>{translate("audio.itFillsInByItselfFix")}</>
        ),
      },
      {
        id: "changes",
        target: "audio-edit-changes",
        title: translate("audio.makeYourChanges"),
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
      title: translate("shell.navigation.settings"),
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
