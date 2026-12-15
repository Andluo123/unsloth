// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type {
  ProviderAuthKind,
  ProviderAuthStatus,
  ProviderTestErrorKind,
} from "./api/providers-api";
import { translate } from "@/i18n";

export interface ConnectionCheck {
  ok: boolean;
  message: string;
  kind?: ProviderTestErrorKind | null;
  checkedAt: number;
}

export type ConnectionStatusTone = "ok" | "warn" | "error" | "muted";

export interface ConnectionStatus {
  tone: ConnectionStatusTone;
  label: string;
  detail?: string;
  /** The provider's own wording, for a tooltip; `detail` is the short form a row has room for. */
  full?: string;
}

const FAILED_CHECK_LABELS: Record<ProviderTestErrorKind, string> = {
  get auth() {
    return translate("chat.keyRejected");
  },
  get billing() {
    return translate("chat.noCredit");
  },
  get rate_limit() {
    return translate("chat.rateLimited");
  },
  get not_found() {
    return translate("chat.noModelsEndpoint");
  },
  get unreachable() {
    return translate("chat.unreachable");
  },
  get timeout() {
    return translate("chat.timedOut");
  },
  get invalid_url() {
    return translate("chat.invalidBaseUrl");
  },
  get other() {
    return translate("chat.checkFailed");
  },
};

const FAILED_CHECK_HINTS: Partial<Record<ProviderTestErrorKind, string>> = {
  auth: translate("chat.checkTheApiKey"),
  billing: translate("chat.addCreditToTheAccount"),
  rate_limit: translate("chat.tryTextAgainShortly"),
  not_found: translate("chat.checkTheBaseUrl"),
  unreachable: translate("chat.isTheServerRunning"),
  timeout: translate("chat.theServerTookTooLong"),
  invalid_url: translate("chat.checkTheBaseUrl"),
};

const FAILED_CHECK_PREFIX = /^Connection failed[:.]\s*/;

export function checkFailureDetail(message: string): string {
  return message.replace(FAILED_CHECK_PREFIX, "").trim();
}

export function formatCheckedAgo(checkedAt: number, now: number): string {
  const seconds = Math.max(0, Math.round((now - checkedAt) / 1000));
  if (seconds < 45) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export function connectionStatus(
  provider: {
    authKind?: ProviderAuthKind;
    authStatus?: ProviderAuthStatus;
    hasApiKey?: boolean;
    models: readonly string[];
  },
  options: {
    enabled: boolean;
    /** Self-hosted servers and browser-held legacy keys work without a saved key. */
    keyOptional: boolean;
    checking?: boolean;
    check?: ConnectionCheck;
    now?: number;
  },
): ConnectionStatus {
  if (!options.enabled) return { tone: "muted", label: translate("chat.off") };
  if (options.checking) return { tone: "muted", label: translate("chat.checking") };
  const subscription = provider.authKind === "chatgpt_oauth" || provider.authKind === "github_oauth";
  if (subscription) {
    if (provider.authStatus === "reauthorization_required") {
      return {
        tone: "warn",
        label: translate("chat.signInAgain"),
        detail: translate("chat.theSignInExpired"),
      };
    }
    if (provider.authStatus !== "connected") {
      return {
        tone: "warn",
        label: translate("chat.notSignedIn"),
        detail:
          provider.authKind === "github_oauth"
            ? translate("chat.signInWithGithub")
            : translate("chat.signInWithChatgpt"),
      };
    }
  } else if (!provider.hasApiKey && !options.keyOptional) {
    return {
      tone: "warn",
      label: translate("chat.needsApiKey"),
      detail: translate("chat.addAKey"),
    };
  }
  const check = options.check;
  if (check && !check.ok) {
    return {
      tone: "error",
      label:
        FAILED_CHECK_LABELS[check.kind ?? "other"] ?? FAILED_CHECK_LABELS.other,
      detail:
        FAILED_CHECK_HINTS[check.kind ?? "other"] ??
        checkFailureDetail(check.message),
      full: checkFailureDetail(check.message),
    };
  }
  if (provider.models.length === 0) {
    return {
      tone: "warn",
      label: translate("chat.noModelsEnabled"),
      detail: translate("chat.chooseModels"),
    };
  }
  if (check) {
    return {
      tone: "ok",
      label: translate("onboarding.connect.connected"),
      detail: `Checked ${formatCheckedAgo(check.checkedAt, options.now ?? Date.now())}`,
    };
  }
  return {
    tone: "muted",
    label: subscription ? translate("chat.signedIn") : translate("studio.preview.ready"),
  };
}

/** Suggestions the provider still lists; else every model of a short self-hosted list. */
export function suggestedModelIds(
  seeds: readonly string[],
  listed: readonly string[],
  limit = 6,
): string[] {
  const live = new Set(listed);
  const suggested = seeds.filter((id) => live.has(id)).slice(0, limit);
  if (suggested.length > 0) return suggested;
  return seeds.length === 0 && listed.length <= limit ? [...listed] : [];
}
