// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import Dexie, { type EntityTable, liveQuery } from "dexie";
import { useEffect, useRef, useState } from "react";
import type { MessageRecord, ThreadRecord } from "./types";
import { translate } from "@/i18n";

// Legacy storage, replaced by studio.db; kept read-only for the one-shot import.
export const DEXIE_DB_NAME = "unsloth-chat";

const db = new Dexie(DEXIE_DB_NAME) as Dexie & {
  threads: EntityTable<ThreadRecord, "id">;
  messages: EntityTable<MessageRecord, "id">;
};

db.version(1).stores({
  threads: translate("chat.idModeltypePairidArchivedCreatedat"),
  messages: translate("chat.idThreadidCreatedat"),
});

db.version(2)
  .stores({
    threads: translate("chat.idModeltypePairidArchivedCreatedat"),
    messages: translate("chat.idThreadidCreatedat"),
  })
  .upgrade((tx) => tx.table("messages").clear());

db.version(3)
  .stores({
    threads: translate("chat.idModeltypePairidArchivedCreatedat"),
    messages: translate("chat.idThreadidCreatedat"),
  })
  .upgrade((tx) =>
    tx
      .table("threads")
      .toCollection()
      .modify((thread) => {
        if (!thread.modelId) thread.modelId = "";
      }),
  );

export { db };

/** Dexie liveQuery wrapper. Put every query input in `deps`; `querier` identity is ignored. */
export function useLiveQuery<T>(
  querier: () => Promise<T>,
  deps: unknown[] = [],
): T | undefined {
  const [value, setValue] = useState<T>();
  const querierRef = useRef(querier);
  querierRef.current = querier;

  useEffect(() => {
    const sub = liveQuery(() => querierRef.current()).subscribe({
      next: setValue,
      error: (err) => console.error("useLiveQuery:", err),
    });
    return () => sub.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return value;
}
