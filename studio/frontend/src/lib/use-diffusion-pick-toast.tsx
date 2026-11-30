// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { useEffect, useState } from "react";
import { translate } from "@/i18n";
import { useT } from "@/i18n";

import { ModelLoadDescription } from "@/features/chat";
import { MODEL_LOAD_TOAST_CLASSNAMES } from "@/features/chat/components/model-load-status";
import { formatBytes, type StagedDownloadProgress } from "@/features/hub";
import {
  createPickToast,
  type PickToast,
  type PickToastPhase,
  type PickToastProgress,
} from "@/lib/diffusion-pick-toast";

function describePick(phase: PickToastPhase, progress: PickToastProgress | null, modelName?: string) {
  if (phase === "downloading") {
    return (
      <ModelLoadDescription
        title={modelName ? `Downloading ${modelName}…` : "Downloading model…"}
        message={translate("app.theModelLoadsOnceIts")}
        progressPercent={
          progress ? (progress.downloadedBytes / progress.totalBytes) * 100 : null
        }
        progressLabel={
          progress
            ? `${formatBytes(progress.downloadedBytes)} of ${formatBytes(progress.totalBytes)}`
            : null
        }
      />
    );
  }
  if (phase === "queued") {
    return (
      <ModelLoadDescription
        title={modelName ? translate("lib.downloadQueued3", { v0: modelName }) : translate("lib.downloadQueued2")}
        message={translate("app.itStartsOnceTheCurrent")}
      />
    );
  }
  if (phase === "waiting") {
    return (
      <ModelLoadDescription
        title={modelName ? `Downloaded ${modelName}` : translate("apiMonitor.modelDownloaded")}
        message={translate("app.itLoadsOnceTheOther")}
      />
    );
  }
  if (phase === "ready") {
    return (
      <ModelLoadDescription
        title={modelName ? `Downloaded ${modelName}` : translate("apiMonitor.modelDownloaded")}
        message={translate("app.itLoadsWhenYouReturn")}
      />
    );
  }
  return (
    <ModelLoadDescription
      title={modelName ? `Preparing ${modelName} download…` : "Preparing download…"}
      message={translate("app.checkingWhichFilesThisModel")}
    />
  );
}

export function useDiffusionPickToast(): PickToast {
  const [pickToast] = useState(() =>
    createPickToast({ describe: describePick, classNames: MODEL_LOAD_TOAST_CLASSNAMES }),
  );
  useEffect(() => () => pickToast.dismissAll(), [pickToast]);
  return pickToast;
}

/** Separate because staging is initialized after the pick toast. */
export function usePickToastProgress(
  pickToast: PickToast,
  progress: StagedDownloadProgress | null,
): void {
  useEffect(() => {
    pickToast.progress(progress);
  }, [pickToast, progress]);
}
