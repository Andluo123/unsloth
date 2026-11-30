// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { toast } from "@/lib/toast";
import { useCallback, useEffect, useRef, useState } from "react";
import { translate } from "@/i18n";

/** Queues items added during an upload and runs them when it ends; items queued for one `key`
 *  (destination) are dropped with a toast if the surface moves to another. */
export function useUploadQueue<T>(
  run: (items: T[]) => void,
  busy: boolean,
  key: string | null,
): { enqueue: (items: T[]) => void; queued: number } {
  const queue = useRef<{ key: string | null; items: T[] }>({ key, items: [] });
  const [queued, setQueued] = useState(0);
  const latestRun = useRef(run);
  latestRun.current = run;
  const latestKey = useRef(key);
  latestKey.current = key;

  const enqueue = useCallback(
    (items: T[]) => {
      if (items.length === 0) return;
      // A folder walk resolves late: latestRun may point at another destination by now.
      if (key !== latestKey.current) {
        toast.info(
          items.length === 1
            ? translate("rag.aDroppedFileWasNotAdded")
            : `${items.length} dropped files were not added`,
          { description: translate("rag.youMovedAwayBeforeTheyFinished") },
        );
        return;
      }
      if (!busy && queue.current.items.length === 0) {
        latestRun.current(items);
        return;
      }
      queue.current = { key, items: [...queue.current.items, ...items] };
      setQueued(queue.current.items.length);
      toast.info(
        items.length === 1 ? translate("rag.queued1File") : translate("rag.queuedFiles2", { v0: items.length }),
        { description: translate("rag.theyUploadWhenTheCurrentUpload") },
      );
    },
    [busy, key],
  );

  useEffect(() => {
    const pending = queue.current;
    if (pending.items.length === 0) return;
    if (pending.key !== key) {
      queue.current = { key, items: [] };
      setQueued(0);
      toast.info(
        pending.items.length === 1
          ? translate("rag.aQueuedFileWasNotAdded")
          : `${pending.items.length} queued files were not added`,
        { description: translate("rag.youMovedAwayBeforeTheEarlier") },
      );
      return;
    }
    if (busy) return;
    queue.current = { key, items: [] };
    setQueued(0);
    latestRun.current(pending.items);
  }, [busy, key]);

  return { enqueue, queued };
}
