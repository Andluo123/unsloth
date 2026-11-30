
import { translate } from "@/i18n";// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

/** A denied folder looks like an empty one, so the row must say which and where to fix it. */

export type ScanFolderStatus =
  | "ok"
  | "permission_denied"
  | "missing"
  | "unreadable"
  | "partial"
  | "slow";

export interface ScanFolderStatusCopy {
  title: string;
  hint: string;
}

function hostPlatform(userAgent: string): "mac" | "windows" | "other" {
  if (/Mac|iPhone|iPad/i.test(userAgent)) return "mac";
  if (/Win/i.test(userAgent)) return "windows";
  return "other";
}

function permissionHint(userAgent: string): string {
  switch (hostPlatform(userAgent)) {
    case "mac":
      return "Grant access in System Settings > Privacy & Security > Files and Folders, then refresh the list.";
    case "windows":
      return translate("hub.checkTheFolderSSecurityPermissions");
    default:
      return translate("hub.checkTheFolderSPermissionsThen");
  }
}

export function scanFolderStatusCopy(
  status: ScanFolderStatus | undefined,
  userAgent: string = typeof navigator === "undefined" ? "" : navigator.userAgent,
): ScanFolderStatusCopy | null {
  switch (status) {
    case "permission_denied":
      return {
        title: translate("hub.unslothIsNotAllowedToRead"),
        hint: permissionHint(userAgent),
      };
    case "partial":
      return {
        title: translate("hub.someModelsInThisFolderCould"),
        hint: permissionHint(userAgent),
      };
    case "missing":
      return {
        title: translate("hub.thisTextFolderIsNoLongerThere"),
        hint: translate("hub.itWasMovedRenamedOrIs"),
      };
    case "unreadable":
      return {
        title: translate("hub.thisTextFolderCouldNotBeRead"),
        hint: translate("hub.theDriveMayBeDisconnectedOr"),
      };
    case "slow":
      return {
        title: translate("hub.thisTextFolderIsTakingTooLong"),
        hint: translate("hub.itMayBeOnASlow"),
      };
    default:
      return null;
  }
}
