// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { toast } from "sonner";
import { deleteStoredChatThreads } from "./chat-history-storage";
import { translate } from "@/i18n";

export function offerToDeleteKeptSandboxes(keptThreadIds: string[]): void {
  if (keptThreadIds.length === 0) return;
  toast(
    keptThreadIds.length === 1
      ? translate("chat.filesFromThisChatWereKept")
      : translate("chat.filesFromChatsWereKept2", { v0: keptThreadIds.length }),
    {
      description:
        keptThreadIds.length === 1
          ? translate("chat.itsSandboxFolderIsNoLonger")
          : translate("chat.theirSandboxFoldersAreNoLonger"),
      action: {
        label: translate("chat.deleteTextFiles"),
        onClick: () => {
          void deleteStoredChatThreads(keptThreadIds, { deleteFiles: true })
            .then((stillKept) => {
              if (stillKept.length > 0) offerToDeleteKeptSandboxes(stillKept);
            })
            .catch(() => {
              toast.error(translate("toasts.chat.deleteFilesFailed"));
            });
        },
      },
    },
  );
}
