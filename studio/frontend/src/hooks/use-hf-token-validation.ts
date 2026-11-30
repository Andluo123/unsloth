// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { validateHfToken } from "@/features/hf-auth";
import { isCompleteHfTokenShape } from "@/lib/hf-token-shape";
import { useEffect, useRef, useState } from "react";
import { useDebouncedValue } from "./use-debounced-value";
import { translate } from "@/i18n";

export interface HfTokenValidationState {
  isValid: boolean | null;
  error: string | null;
  isChecking: boolean;
}

const INITIAL: HfTokenValidationState = {
  isValid: null,
  error: null,
  isChecking: false,
};

interface CompletedValidation extends HfTokenValidationState {
  token: string;
}

const NO_COMPLETED_VALIDATION: CompletedValidation = {
  ...INITIAL,
  token: "",
};

/** Debounced; isValid is null until checked. */
export function useHfTokenValidation(token: string): HfTokenValidationState {
  const normalizedToken = token.trim().replace(/^["']+|["']+$/g, "");
  const debouncedToken = useDebouncedValue(normalizedToken, 500);
  const [completed, setCompleted] = useState<CompletedValidation>(
    NO_COMPLETED_VALIDATION,
  );
  const versionRef = useRef(0);
  const shouldValidate = isCompleteHfTokenShape(debouncedToken);

  useEffect(() => {
    if (!shouldValidate) {
      versionRef.current += 1;
      return;
    }
    const version = ++versionRef.current;
    void validateHfToken(debouncedToken).then(
      (result) => {
        if (versionRef.current !== version) return;
        if (result.status === "valid") {
          setCompleted({
            token: debouncedToken,
            isValid: true,
            error: null,
            isChecking: false,
          });
        } else if (result.status === "invalid") {
          setCompleted({
            token: debouncedToken,
            isValid: false,
            error: "invalid or expired token",
            isChecking: false,
          });
        } else if (result.status === "rate_limited") {
          const wait = result.retryAfterSeconds
            ? translate("lib.tryTextAgainInAboutMinuteS2", { v0: String(Math.ceil(result.retryAfterSeconds / 60)) })
            : translate("lib.tryTextAgainLater");
          setCompleted({
            token: debouncedToken,
            isValid: null,
            error: translate("lib.tokenVerificationIsRateLimited2", { v0: wait }),
            isChecking: false,
          });
        } else {
          setCompleted({
            token: debouncedToken,
            isValid: null,
            error:
              translate("lib.couldNotVerifyTheTokenCheck"),
            isChecking: false,
          });
        }
      },
      () => {
        if (versionRef.current !== version) return;
        setCompleted({
          token: debouncedToken,
          isValid: null,
          error:
            translate("lib.couldNotVerifyTheTokenCheck"),
          isChecking: false,
        });
      },
    );
  }, [debouncedToken, shouldValidate]);

  if (normalizedToken && !normalizedToken.startsWith("hf_")) {
    return {
      isValid: false,
      error: "Token must start with hf_.",
      isChecking: false,
    };
  }
  if (!isCompleteHfTokenShape(normalizedToken)) return INITIAL;
  if (completed.token !== normalizedToken) {
    return { isValid: null, error: null, isChecking: true };
  }
  return {
    isValid: completed.isValid,
    error: completed.error,
    isChecking: false,
  };
}
