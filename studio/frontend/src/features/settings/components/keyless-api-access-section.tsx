// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { Button } from "@/components/ui/button";
import { translate, useT } from "@/i18n";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { usePlatformStore } from "@/config/env";
import {
  type KeylessApiAccessScope,
  type KeylessApiAccessSettings,
  loadKeylessApiAccess,
  updateKeylessApiAccess,
} from "@/features/settings/api/keyless-api-access";
import { useCallback, useEffect, useState } from "react";
import { SettingsRow } from "./settings-row";
import { SettingsSection } from "./settings-section";

type PendingGrant = Exclude<KeylessApiAccessScope, "off"> | "tools";

function activeExposureWarning(
  exposure: KeylessApiAccessSettings["exposure"],
): string {
  if (exposure === "public_url") {
    return " A public URL or tunnel is active, so keyless access is disabled on localhost until it is stopped.";
  }
  if (exposure === "colab") {
    return " This Colab runtime cannot receive keyless access.";
  }
  return "";
}

const CONFIRM_COPY: Record<
  PendingGrant,
  {
    title: string;
    body: (exposure: KeylessApiAccessSettings["exposure"]) => string;
    action: string;
  }
> = {
  inference: {
    title: translate("keylessApiAccessSectionUi.allowChatWithoutAKey"),
    body: (exposure) =>
      `Inference will work without a key on localhost and an active private LAN listener. Public URLs and Colab always require authentication; training, files and settings still require it.${activeExposureWarning(exposure)}`,
    action: translate("keylessApiAccessSectionUi.allowChat"),
  },
  full: {
    title: translate("keylessApiAccessSectionUi.allowFullLocalhostAccessWithoutAKey"),
    body: (exposure) =>
      `Localhost callers will be able to chat, start training runs, and read, change and delete files and settings. Full keyless access is never honored over LAN, a public bind or URL, a tunnel, or Colab.${activeExposureWarning(exposure)}`,
    action: translate("keylessApiAccessSectionUi.allowEverything"),
  },
  tools: {
    title: translate("keylessApiAccessSectionUi.letKeylessCallersRunTools"),
    body: (exposure) =>
      `Eligible keyless callers will also be able to run Python, terminal and web-search tools through the model. This is a separate grant from API access.${activeExposureWarning(exposure)}`,
    action: translate("keylessApiAccessSectionUi.allowTools"),
  },
};

export function KeylessApiAccessSection({
  onSettingsChange,
}: {
  onSettingsChange?: (settings: {
    scope: KeylessApiAccessScope;
    tools: boolean;
    exposure: KeylessApiAccessSettings["exposure"];
  }) => void;
}) {
  const t = useT();
  const cloudflareUrl = usePlatformStore((state) => state.cloudflareUrl);
  const [settings, setSettings] = useState<KeylessApiAccessSettings | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [pending, setPending] = useState<PendingGrant | null>(null);
  // the examples follow what the server admits, not the saved choice
  const notify = useCallback(
    (next: KeylessApiAccessSettings) =>
      onSettingsChange?.({
        scope: next.suspendedByAccounts ? "off" : next.scope,
        tools: next.tools,
        exposure: next.exposure,
      }),
    [onSettingsChange],
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: cloudflareUrl is a trigger, not an input -- exposure is recomputed by the backend when a tunnel appears or goes away
  useEffect(() => {
    let cancelled = false;
    loadKeylessApiAccess()
      .then((next) => {
        if (!cancelled) {
          setSettings(next);
          setError(null);
          notify(next);
        }
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setError(
            cause instanceof Error
              ? cause.message
              : t("keylessApiAccessSectionUi.couldnTLoadKeylessApiAccess"),
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [cloudflareUrl, notify]);

  const save = async (next: KeylessApiAccessScope, tools?: boolean) => {
    setSaving(true);
    setError(null);
    try {
      const saved = await updateKeylessApiAccess(next, tools);
      setSettings(saved);
      notify(saved);
    } catch (cause: unknown) {
      setError(
        cause instanceof Error
          ? cause.message
          : t("keylessApiAccessSectionUi.couldnTUpdateKeylessApiAccess"),
      );
    } finally {
      setSaving(false);
      setPending(null);
    }
  };

  // re-read who the dialog names, held busy so no second click lands during the round trip
  const confirm = async (confirmAs: PendingGrant) => {
    setSaving(true);
    try {
      const refreshed = await loadKeylessApiAccess();
      setSettings(refreshed);
      notify(refreshed);
    } catch {
      // keep the exposure already on screen; the dialog still states the scope
    } finally {
      setSaving(false);
    }
    setPending(confirmAs);
  };

  const scope = settings?.scope ?? "off";
  const tools = settings?.tools === true;
  const busy = settings === null || saving;

  const request = (next: KeylessApiAccessScope, confirmAs: PendingGrant) => {
    if (next === "off" || scope === "full") {
      void save(next);
      return;
    }
    void confirm(confirmAs);
  };

  const requestTools = (on: boolean) => {
    if (!on) {
      void save(scope, false);
      return;
    }
    void confirm("tools");
  };

  const applyPending = () => {
    if (pending === "tools") {
      void save(scope, true);
      return;
    }
    if (pending) {
      void save(pending);
    }
  };

  return (
    <SettingsSection
      title={translate("keylessApiAccessSectionUi.keylessApiAccess")}
      description={translate("keylessApiAccessSectionUi.useUnslothFromOtherAppsWithoutCreatingAnApiKeySign")}
    >
      {settings?.suspendedByAccounts ? (
        <p className="py-1.5 text-xs leading-snug text-muted-foreground">{translate("keylessApiAccessSectionUi.offWhileThisInstallHasOtherAccountsEveryRequestNee")}</p>
      ) : null}

      {error ? (
        <p className="py-1.5 text-xs leading-snug text-destructive">{error}</p>
      ) : null}

      <SettingsRow
        label={translate("keylessApiAccessSectionUi.chatAndInference")}
        description={translate("keylessApiAccessSectionUi.serveTheApprovedOpenaiAndAnthropicInferenceEndpoin")}
      >
        <Switch
          checked={scope !== "off"}
          disabled={busy}
          onCheckedChange={(on) =>
            request(on ? "inference" : "off", "inference")
          }
          aria-label={translate("keylessApiAccessSectionUi.chatAndInference")}
        />
      </SettingsRow>

      <SettingsRow
        label={translate("keylessApiAccessSectionUi.everythingElse")}
        description={translate("keylessApiAccessSectionUi.alsoServeTrainingFilesAndSettingsButOnlyToLocalLoo")}
      >
        <Switch
          checked={scope === "full"}
          disabled={busy}
          onCheckedChange={(on) => request(on ? "full" : "inference", "full")}
          aria-label={translate("keylessApiAccessSectionUi.everythingElse")}
        />
      </SettingsRow>

      <SettingsRow
        label={translate("keylessApiAccessSectionUi.allowTools")}
        description={translate("keylessApiAccessSectionUi.letKeylessCallersUseTheBuiltInPythonTerminalAndWeb")}
      >
        <Switch
          checked={tools}
          disabled={busy || scope === "off"}
          onCheckedChange={requestTools}
          aria-label={translate("keylessApiAccessSectionUi.allowTools")}
        />
      </SettingsRow>

      <Dialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {pending ? CONFIRM_COPY[pending].title : ""}
            </DialogTitle>
            <DialogDescription>
              {pending
                ? CONFIRM_COPY[pending].body(settings?.exposure ?? null)
                : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPending(null)}>{translate("keylessApiAccessSectionUi.cancel")}</Button>
            <Button
              variant={
                pending === "full" || pending === "tools"
                  ? "destructive"
                  : "dark"
              }
              disabled={saving}
              onClick={applyPending}
            >
              {pending ? CONFIRM_COPY[pending].action : ""}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SettingsSection>
  );
}
