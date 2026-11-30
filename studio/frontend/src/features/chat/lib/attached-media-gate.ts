
import { translate } from "@/i18n";// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

export function attachedMediaUnavailableReason({
  activeModel,
  checkpoint,
  modelLabel,
  audio,
  audioCount = audio ? 1 : 0,
  video,
  externalTakesVideo = false,
}: {
  activeModel:
    | { hasAudioInput?: boolean; hasVideoInput?: boolean; isMlx?: boolean }
    | undefined;
  checkpoint: string | null | undefined;
  modelLabel: string;
  audio: boolean;
  audioCount?: number;
  video: boolean;
  externalTakesVideo?: boolean;
}): string | null {
  if (!checkpoint || (!audio && !video)) return null;
  if (audio && !activeModel?.hasAudioInput) {
    return translate("chat.cannotAcceptAudioLoadAnAudio2", { v0: modelLabel });
  }
  if (audio && audioCount > 1 && activeModel?.isMlx) {
    return translate("chat.takesOneAudioFilePerMessage2", { v0: modelLabel });
  }
  if (video && !activeModel?.hasVideoInput && !externalTakesVideo) {
    return translate("chat.cannotAcceptVideoLoadAModel2", { v0: modelLabel });
  }
  return null;
}
