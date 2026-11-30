import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
// SPDX-License-Identifier: AGPL-3.0-only
import { Button } from "@/components/ui/button";
import { translate, useT } from "@/i18n";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { createNavigationNonce } from "@/lib/navigation-nonce";
import { authFetch } from "@/features/auth";
import { formatApiErrorBody } from "@/lib/format-fastapi-error";
import { refreshContextUsage, useChatRuntimeStore } from "@/features/chat";
import { listChatProjects } from "@/features/chat/api/chat-api";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { useSettingsDialogStore } from "../stores/settings-dialog-store";
import { SettingsRow } from "./settings-row";
import { SettingsSection } from "./settings-section";

type Memory = {
  enabled: boolean;
  thread_enabled: boolean;
  revision: number;
  used_bytes: number;
  max_bytes: number;
  entries: Record<string, { value: string }>;
};

type MemoryDraft = { kind: "new" | "edit"; key: string; value: string };

function newMemoryDraft(): MemoryDraft {
  return {
    kind: "new",
    key: `note_${createNavigationNonce()
      .replace(/[^a-z0-9_]/gi, "")
      .toLowerCase()
      .slice(0, 59)}`,
    value: "",
  };
}
function parseMemory(body: unknown): Memory {
  if (
    typeof body !== "object" ||
    body === null ||
    !("enabled" in body) ||
    typeof body.enabled !== "boolean" ||
    !("thread_enabled" in body) ||
    typeof body.thread_enabled !== "boolean" ||
    !("revision" in body) ||
    typeof body.revision !== "number" ||
    !("used_bytes" in body) ||
    typeof body.used_bytes !== "number" ||
    !("max_bytes" in body) ||
    typeof body.max_bytes !== "number" ||
    !("entries" in body) ||
    typeof body.entries !== "object" ||
    body.entries === null
  ) {
    throw new Error(translate("settings.invalidMemoryResponse"));
  }
  const entries: Memory["entries"] = {};
  for (const [key, entry] of Object.entries(body.entries)) {
    if (
      typeof entry !== "object" ||
      entry === null ||
      !("value" in entry) ||
      typeof entry.value !== "string"
    )
      throw new Error(translate("settings.invalidMemoryFact"));
    entries[key] = { value: entry.value };
  }
  return {
    enabled: body.enabled,
    thread_enabled: body.thread_enabled,
    revision: body.revision,
    used_bytes: body.used_bytes,
    max_bytes: body.max_bytes,
    entries,
  };
}

async function requestMemory(query: string, patch?: object): Promise<Memory> {
  const response = await authFetch(
    `/api/settings/learned-memory?${query}`,
    patch
      ? {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        }
      : undefined,
  );
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    throw new Error(formatApiErrorBody(body) ?? translate("settings.couldNotSaveMemory"));
  }
  return parseMemory(await response.json());
}

export function LearnedMemorySection() {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const scrollTarget = useSettingsDialogStore((state) => state.scrollTarget);
  useEffect(() => {
    if (scrollTarget !== "chat-memory") return;
    const frame = requestAnimationFrame(() => {
      ref.current?.scrollIntoView({ block: "start", behavior: "smooth" });
      useSettingsDialogStore.getState().consumeScrollTarget("chat-memory");
    });
    return () => cancelAnimationFrame(frame);
  }, [scrollTarget]);
  const threadId = useChatRuntimeStore((state) => state.activeThreadId);
  const incognito = useChatRuntimeStore((state) => state.incognito);
  const memoryScopeRequested = useSettingsDialogStore(
    (state) => state.memoryScopeRequested,
  );
  const [projectId, setProjectId] = useState(memoryScopeRequested?.projectId ?? "");
  useEffect(() => {
    if (!memoryScopeRequested) return;
    setProjectId(memoryScopeRequested.projectId ?? "");
    useSettingsDialogStore.getState().consumeMemoryScopeRequest();
  }, [memoryScopeRequested]);
  const [projects, setProjects] = useState<
    Awaited<ReturnType<typeof listChatProjects>>
  >([]);
  useEffect(() => {
    void listChatProjects()
      .then(setProjects)
      .catch(() => {});
  }, []);
  return (
    <div ref={ref}>
      <SettingsSection
        title={t("settings.resources.liveMonitor.memory")}
        description={t("settings.rememberYourPreferencesAndProject")}
      >
        <MemoryEditor
          key={`${projectId}:${threadId}:${incognito}`}
          projectId={projectId}
          threadId={incognito ? undefined : (threadId ?? undefined)}
          scopeControl={
            <Select
              value={projectId || "personal"}
              onValueChange={(value) =>
                setProjectId(value === "personal" ? "" : value)
              }
            >
              <SelectTrigger aria-label={t("settings.memoriesFor")} className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="personal">{t("settings.personal")}</SelectItem>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          }
        />
      </SettingsSection>
    </div>
  );
}

function MemoryEditor({
  projectId,
  threadId,
  scopeControl,
}: { projectId: string; threadId?: string; scopeControl: ReactNode }) {
  const t = useT();
  const factId = useId();
  const [memory, setMemory] = useState<Memory | null>(null);
  const [draft, setDraft] = useState(newMemoryDraft);
  const [confirmClear, setConfirmClear] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [omitted, setOmitted] = useState(0);
  const contextLength = useChatRuntimeStore(
    (state) => state.loadedContextLength ?? 4096,
  );
  const query = new URLSearchParams({
    ...(projectId ? { project_id: projectId } : {}),
    ...(threadId ? { thread_id: threadId } : {}),
  }).toString();
  useEffect(() => {
    let cancelled = false;
    void requestMemory(query)
      .then((result) => {
        if (!cancelled) setMemory(result);
      })
      .catch((cause: unknown) => {
        if (!cancelled) setError(String(cause));
      });
    return () => {
      cancelled = true;
    };
  }, [query]);
  useEffect(() => {
    let cancelled = false;
    setOmitted(0);
    if (threadId && memory?.enabled && memory.thread_enabled)
      void authFetch(
        `/api/chat/memory-context?${new URLSearchParams({
          thread_id: threadId,
          context_length: String(contextLength),
        })}`,
      )
        .then((response) => response.json())
        .then((body: unknown) => {
          if (
            !cancelled &&
            typeof body === "object" &&
            body !== null &&
            "omitted" in body &&
            typeof body.omitted === "number"
          )
            setOmitted(body.omitted);
        })
        .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [
    threadId,
    contextLength,
    memory?.enabled,
    memory?.thread_enabled,
    memory?.revision,
  ]);
  async function save(patch: object) {
    if (!memory || busy) return false;
    setBusy(true);
    setError("");
    try {
      setMemory(
        await requestMemory(query, { revision: memory.revision, ...patch }),
      );
      void refreshContextUsage({ invalidate: true });
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
      try {
        setMemory(await requestMemory(query));
      } catch {
        /* Keep the last readable state. */
      }
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function saveDraft() {
    if (await save({ key: draft.key, value: draft.value })) {
      setDraft(newMemoryDraft());
    }
  }
  async function deleteMemory(key: string) {
    if ((await save({ key, value: null })) && key === draft.key) {
      setDraft(newMemoryDraft());
    }
  }
  const count = Object.keys(memory?.entries ?? {}).length;
  return (
    <div className="flex flex-col">
      <SettingsRow
        label={t("settings.useMemory")}
        description={t("settings.useSavedMemoriesAndRemember")}
      >
        <Switch
          aria-label={t("settings.useMemory")}
          disabled={!memory || busy}
          checked={memory?.enabled ?? false}
          onCheckedChange={(enabled) => void save({ enabled })}
        />
      </SettingsRow>
      {threadId && (
        <SettingsRow
          label={t("settings.memoryInThisChat")}
          description={t("settings.controlsReadingAndSavingFacts")}
        >
          <Switch
            aria-label={t("settings.memoryInThisChat")}
            disabled={!memory?.enabled || busy}
            checked={Boolean(memory?.enabled && memory.thread_enabled)}
            onCheckedChange={(threadEnabled) =>
              void save({ thread_enabled: threadEnabled })
            }
          />
        </SettingsRow>
      )}
      <SettingsRow label={t("settings.memoriesFor")}>{scopeControl}</SettingsRow>
      {omitted > 0 && (
        <p aria-live="polite" className="text-xs">
          {omitted} older memories won't be included in this chat because its
          context is small.
        </p>
      )}
      {memory &&
        Object.entries(memory.entries).map(([entryKey, entry]) => (
          <div
            key={entryKey}
            className="flex flex-wrap items-start gap-2 border-b border-border/60 py-3"
          >
            <div className="min-w-0 flex-1 basis-48">
              <p className="whitespace-pre-wrap break-words text-sm">
                {entry.value}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => {
                setDraft({ kind: "edit", key: entryKey, value: entry.value });
                document.getElementById(factId)?.focus();
              }}
            >{t("shell.sections.edit")}</Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => void deleteMemory(entryKey)}
            >{t("common.delete")}</Button>
          </div>
        ))}
      {memory && count === 0 && (
        <p className="py-3 text-xs text-muted-foreground">{t("settings.noSavedMemoriesYetAddOne")}</p>
      )}
      <div className="flex flex-col gap-2 py-3">
        <label htmlFor={factId} className="text-sm font-medium">
          {draft.kind === "edit"
            ? t("settings.editMemory")
            : t("settings.whatWouldYouLikeRemembered")}
        </label>
        <Textarea
          id={factId}
          fieldSizing="fixed"
          rows={3}
          className="max-h-[calc(240px*var(--ui-space-scale,1))] resize-y text-sm md:text-sm"
          placeholder={t("settings.eGIPreferConcise")}
          value={draft.value}
          disabled={!memory || busy}
          onChange={(event) =>
            setDraft({ ...draft, value: event.target.value })
          }
        />
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <span className="text-xs tabular-nums text-muted-foreground">
            {count} {count === 1 ? "memory" : "memories"}
            {memory && count > 0
              ? ` · ${Math.round((memory.used_bytes / memory.max_bytes) * 100)}% full`
              : ""}
          </span>
          <div className="ml-auto flex items-center gap-2">
            {(draft.kind === "edit" || draft.value) && (
              <Button
                variant="ghost"
                disabled={busy}
                onClick={() => setDraft(newMemoryDraft())}
              >{t("browser.agentSettings.cancel")}</Button>
            )}
            <Button
              variant="outline"
              disabled={!memory || busy || !draft.value.trim()}
              onClick={() => void saveDraft()}
            >
              {busy
                ? t("common.saving")
                : draft.kind === "edit"
                  ? t("common.saveChanges")
                  : t("settings.addMemory")}
            </Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          {memory && !memory.enabled
            ? t("settings.memoryIsOffPrefix")
            : ""}
          {t("settings.deletingAChatDoesNotDelete")}
        </p>
        {count > 0 && (
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => setConfirmClear(true)}
            >{t("settings.deleteAllMemories")}</Button>
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <AlertDialog open={confirmClear} onOpenChange={setConfirmClear}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("settings.data.deleteAllAction")}{projectId ? "project" : "personal"} memories?
            </AlertDialogTitle>
            <AlertDialogDescription>{t("settings.thisTextRemovesAllSavedMemories")}{" "}
              {projectId ? "for this project" : "from your personal memory"}.
              Your chats and custom instructions will stay. This can't be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("browser.agentSettings.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                void save({ clear: true }).then((saved) => {
                  if (saved) setDraft(newMemoryDraft());
                });
              }}
            >{t("settings.deleteMemories")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
