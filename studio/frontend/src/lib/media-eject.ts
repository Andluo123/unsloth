// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { toast } from "@/lib/toast";
import { translate } from "@/i18n";

/** Images / Video pill eject: the chat pill's unloading toast, one unload at a time. */
export async function ejectWithToast(
  inFlight: { current: boolean },
  unload: () => Promise<boolean>,
): Promise<void> {
  if (inFlight.current) {
    toast.info(translate("toasts.mediaEject.waitForUnload"));
    return;
  }
  inFlight.current = true;
  const toastId = toast.loading(translate("chat.unloadingModel"));
  let unloaded = false;
  try {
    unloaded = await unload();
  } finally {
    inFlight.current = false;
    if (unloaded) toast.success(translate("apiMonitor.modelUnloaded"), { id: toastId, duration: 1200 });
    else toast.dismiss(toastId);
  }
}
