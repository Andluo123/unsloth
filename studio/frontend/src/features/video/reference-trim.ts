
import { translate } from "@/i18n";// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

export const H3_REFERENCE_MIN_SECONDS = 2;
export const H3_REFERENCE_MAX_SECONDS = 15;
// Matches validate_h3_reference_trim's slack: 2.3 - 0.3 is 1.9999999999999998.
const DURATION_EPSILON = 1e-6;

export interface ReferenceVideoTrimFeedback {
  message: string;
  invalid: boolean;
}

export interface ReferenceVideoTrim {
  start: number | null;
  end: number | null;
}

export function defaultReferenceVideoTrim(
  sourceDuration?: number,
): ReferenceVideoTrim {
  return sourceDuration !== undefined &&
    sourceDuration > H3_REFERENCE_MAX_SECONDS
    ? { start: 0, end: H3_REFERENCE_MAX_SECONDS }
    : { start: null, end: null };
}

export function referenceVideoTrimError(
  label: string,
  start: number | null,
  end: number | null,
  sourceDuration?: number,
): string | null {
  if (
    sourceDuration !== undefined &&
    sourceDuration + DURATION_EPSILON < H3_REFERENCE_MIN_SECONDS
  ) {
    return translate("video.isShorterThanThe2Second2", { v0: label });
  }
  if ((start === null) !== (end === null)) {
    return translate("video.setBothStartAndEndTimes2", { v0: label });
  }
  if (start === null || end === null) {
    return sourceDuration !== undefined &&
      sourceDuration > H3_REFERENCE_MAX_SECONDS
      ? translate("video.selectA2To15Second2", { v0: label })
      : null;
  }
  const duration = end - start;
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    end <= start ||
    duration + DURATION_EPSILON < H3_REFERENCE_MIN_SECONDS ||
    duration - DURATION_EPSILON > H3_REFERENCE_MAX_SECONDS ||
    (sourceDuration !== undefined && end > sourceDuration + DURATION_EPSILON)
  ) {
    return translate("video.choose2To15SecondsWithin2", { v0: label });
  }
  return null;
}

export function referenceVideoTrimFeedback(
  label: string,
  start: number | null,
  end: number | null,
  sourceDuration?: number,
): ReferenceVideoTrimFeedback {
  const source =
    sourceDuration !== undefined
      ? `${sourceDuration.toFixed(1)}s source. `
      : "";
  const error = referenceVideoTrimError(label, start, end, sourceDuration);
  if (error) {
    return { message: `${source}${error}.`, invalid: true };
  }
  if (start !== null && end !== null) {
    if (
      sourceDuration !== undefined &&
      sourceDuration > H3_REFERENCE_MAX_SECONDS &&
      start === 0 &&
      end === H3_REFERENCE_MAX_SECONDS
    ) {
      return {
        message: translate("video.firstSSelectedAutomaticallyAdjustThe2", { v0: source, v1: String(H3_REFERENCE_MAX_SECONDS.toFixed(1)) }),
        invalid: false,
      };
    }
    return {
      message: `${source}Selected ${start.toFixed(1)}s to ${end.toFixed(1)}s (${(
        end - start
      ).toFixed(1)}s).`,
      invalid: false,
    };
  }
  return {
    message: source
      ? translate("video.trimIsOptional2", { v0: source })
      : translate("video.trimIsOptionalForClipsUp"),
    invalid: false,
  };
}
