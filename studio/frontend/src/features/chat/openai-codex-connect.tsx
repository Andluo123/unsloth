// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { useTimeFormat, withTimeFormat } from "@/lib/time-format";
import { translate, useT } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { copyToClipboard } from "@/lib/copy-to-clipboard";
import { openExternalLink } from "@/lib/open-link";
import { useEffect, useRef, useState } from "react";
import {
  cancelCodexOAuthFlow,
  completeCodexOAuth,
  disconnectCodexOAuth,
  getCodexOAuthFlow,
  startCodexOAuth,
  type CodexOAuthFlow,
  type ProviderAuthStatus,
} from "./api/providers-api";

export function isTrustedCodexAuthUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    return (
      url.origin === "https://auth.openai.com" &&
      (url.pathname === "/oauth/authorize" || url.pathname === "/codex/device") &&
      url.username === "" &&
      url.password === ""
    );
  } catch {
    return false;
  }
}

interface Props {
  providerId: string | null;
  authStatus?: ProviderAuthStatus;
  onChanged: () => void | Promise<void>;
  ensureProvider?: () => Promise<string>;
  initialFlow?: CodexOAuthFlow | null;
}

export function OpenAICodexConnect({
  providerId,
  authStatus,
  onChanged,
  ensureProvider,
  initialFlow = null,
}: Props) {
  const t = useT();
  const [flow, setFlow] = useState<CodexOAuthFlow | null>(initialFlow);
  useTimeFormat();
  const [callbackUrl, setCallbackUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [activeProviderId, setActiveProviderId] = useState(providerId);
  const [locallyDisconnected, setLocallyDisconnected] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (providerId) setActiveProviderId(providerId);
  }, [providerId]);
  useEffect(() => {
    if (!flow || flow.status !== "pending" || !activeProviderId) return;
    const delay = flow.method === "device" ? 2500 : 1500;
    const timer = window.setInterval(() => {
      if (Date.now() >= flow.expires_at * 1000) {
        setFlow((current) => current ? {
          ...current,
          status: "error",
          message: translate("chat.authorizationExpiredStartANewConnection"),
        } : current);
        setError(translate("chat.authorizationExpiredStartANewConnection"));
        return;
      }
      void getCodexOAuthFlow(activeProviderId, flow.flow_id)
        .then((next) => {
          if (!mounted.current) return;
          setFlow(next);
          if (next.status === "connected") void onChanged();
          if (next.status === "error") setError(next.message || translate("chat.authorizationFailed"));
        })
        .catch((cause) => mounted.current && setError(cause instanceof Error ? cause.message : translate("chat.authorizationFailed")));
    }, delay);
    return () => window.clearInterval(timer);
  }, [flow, activeProviderId, onChanged]);

  async function start(method: "browser" | "device") {
    setBusy(true);
    setError("");

    setLocallyDisconnected(false);
    try {
      const resolvedProviderId = activeProviderId ?? await ensureProvider?.();
      if (!resolvedProviderId) {
        throw new Error(translate("chat.couldNotCreateTheChatgptConnection"));
      }
      setActiveProviderId(resolvedProviderId);
      const next = await startCodexOAuth(resolvedProviderId, method);
      setFlow(next);
      const url = next.authorization_url || next.verification_url;
      if (url) {
        if (!isTrustedCodexAuthUrl(url)) throw new Error(translate("chat.theAuthorizationUrlWasNotTrusted"));
        // Sign-in needs provider cookies, which the browser panel does not keep.
        openExternalLink(url);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : translate("chat.authorizationFailed"));
    } finally {
      setBusy(false);
    }
  }

  async function complete() {
    if (!flow || !activeProviderId || !callbackUrl.trim()) return;
    setBusy(true);
    setError("");
    try {
      const next = await completeCodexOAuth(activeProviderId, flow.flow_id, callbackUrl.trim());
      setFlow(next);

      setLocallyDisconnected(false);
      setCallbackUrl("");
      await onChanged();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : translate("chat.authorizationFailed"));
    } finally {
      setBusy(false);
    }
  }
  async function cancel() {
    if (!flow || !activeProviderId || flow.status !== "pending") return;
    setBusy(true);
    setError("");
    try {
      await cancelCodexOAuthFlow(activeProviderId, flow.flow_id);
      setFlow({ ...flow, status: "cancelled", message: translate("chat.authorizationCancelled") });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : translate("chat.cancellationFailed"));
    } finally {
      setBusy(false);
    }
  }



  async function disconnect() {
    if (!activeProviderId) return;
    setBusy(true);
    setError("");
    try {
      await disconnectCodexOAuth(activeProviderId);
      setFlow(null);

      setLocallyDisconnected(true);
      await onChanged();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : translate("chat.disconnectFailed"));
    } finally {
      setBusy(false);
    }
  }

  const connected =
    !locallyDisconnected &&
    (authStatus === "connected" || flow?.status === "connected");

  const visibleError = error || (flow?.status === "error" ? flow.message || t("chat.authorizationFailed") : "");
  return (
    <section className="space-y-3 rounded-xl border border-border/70 bg-background/45 p-4">
      <div>
        <p className="text-sm font-medium">{t("chat.chatgptSubscription")}</p>
        <p className="text-xs text-muted-foreground">
          {connected
            ? t("chat.connectedSecurelyOnThisUnslothInstallation")
            : authStatus === "reauthorization_required"
              ? t("chat.yourSavedAuthorizationIsNoLonger")
              : t("chat.authorizeInYourSystemBrowserTokens")}
        </p>
      </div>
      {flow?.method === "device" && flow.status === "pending" ? (
        <div data-reload-snapshot-sensitive className="space-y-2 text-sm">
          <p>{t("chat.enterThisCodeInChatgpt")}</p>
          <code className="block w-fit rounded-full bg-muted px-3 py-2 font-mono text-base">{flow.user_code}</code>
          <p className="text-xs text-muted-foreground">{t("chat.deviceLoginMayNeedTo")}</p>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void copyToClipboard(flow.user_code || "")}
          >
            {t("components.copyCode")}
          </Button>

          <p className="text-xs text-muted-foreground">{t("settings.apiKeys.columnExpires")}{new Date(flow.expires_at * 1000).toLocaleTimeString(undefined, withTimeFormat())}.
          </p>
        </div>
      ) : null}
      {flow?.method === "browser" && flow.status === "pending" ? (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">{t("chat.ifTextTheBrowserCannotReturnAutomatically")}</p>
          <div className="flex gap-2">
            <Input data-reload-snapshot-sensitive value={callbackUrl} onChange={(event) => setCallbackUrl(event.target.value)} placeholder="http://localhost:1455/auth/callback?..." />
            <Button type="button" variant="outline" disabled={busy || !callbackUrl.trim()} onClick={() => void complete()}>{t("chat.complete")}</Button>
          </div>
        </div>
      ) : null}
      {flow?.status === "cancelled" ? (
        <p className="text-xs text-muted-foreground">{t("chat.authorizationCancelled")}</p>
      ) : null}

      {visibleError ? <p role="alert" className="text-xs text-destructive">{visibleError}</p> : null}
      <div className="flex flex-wrap gap-2">
        {!connected ? (
          <>
            <Button variant="dark" type="button" size="sm" disabled={busy} onClick={() => void start("browser")}>
              {authStatus === "reauthorization_required" ? t("chat.reconnectInBrowser") : t("chat.connectInBrowser")}
            </Button>
            <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => void start("device")}>{t("chat.useDeviceCode")}</Button>
            {flow?.status === "pending" ? (
              <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => void cancel()}>{t("browser.agentSettings.cancel")}</Button>
            ) : null}
          </>
        ) : (
          <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => void disconnect()}>{t("chat.disconnectLocally")}</Button>
        )}
      </div>
    </section>
  );
}
