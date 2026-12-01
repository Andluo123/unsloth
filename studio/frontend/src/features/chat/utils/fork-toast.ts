// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { toast } from "sonner";
import { translate } from "@/i18n";

export function showForkCreatedToast(
  containerSnapshotWarning: string | null,
  title?: string,
): void {
  if (containerSnapshotWarning) {
    toast.info(translate("toasts.chat.forkCreated"), { description: containerSnapshotWarning });
  } else {
    // An untitled fork names itself on its first reply, so there is nothing to show yet.
    const description = title && title !== "New Chat" ? title : undefined;
    toast.success(translate("chat.forkCreated"), { description });
  }
}

/** One wording for every fork surface: a chat still generating is a refusal, not a failure. */
export function showForkFailedToast(
  error: unknown,
  failedTitle = "Failed to fork",
): void {
  const message = error instanceof Error ? error.message : "";
  const tagged = error as {
    unslothForkRefused?: boolean;
    status?: unknown;
  } | null;
  if (tagged?.unslothForkRefused || message.includes("still generating")) {
    toast.info(
      message || translate("chat.thisTextChatIsStillGeneratingFork"),
    );
    return;
  }
  if (tagged?.status === 404) {
    toast.error(failedTitle, {
      description: message.startsWith(translate("chat.message2"))
        ? translate("chat.thisTextMessageIsNoLongerAvailable")
        : translate("chat.thisTextChatIsNoLongerAvailable"),
    });
    return;
  }
  toast.error(failedTitle, { description: message || undefined });
}
