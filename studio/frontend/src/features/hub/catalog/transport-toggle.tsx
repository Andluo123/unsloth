// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { SegmentedPill } from "@/components/segmented-control";
import { translate, useT } from "@/i18n";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  useDownloadTransportCapabilities,
  useTransportMode,
} from "@/features/hub/download-manager";
import { cn } from "@/lib/utils";
import { useEffect, useId } from "react";

const OPTIONS: { value: "auto" | "http" | "xet"; label: string; hint: string }[] =
  [
    {
      value: "auto",
      label: translate("settings.sandbox.memoryAuto"),
      hint: translate("hub.picksTheTransportForThisMachine"),
    },
    {
      value: "http",
      label: "HTTP",
      hint: translate("hub.resumesFromWhereItStoppedIf"),
    },
    {
      value: "xet",
      label: "Xet",
      hint: translate("hub.usuallyFasterOnAFreshDownload"),
    },
  ];

/** The backend sends a sentence, not a code, so the fixed ones are mapped here; probe results stay as sent. */
function translateAutoReason(reason: string): string {
  if (reason.startsWith("ModelScope does not offer Xet")) return translate("hub.transportReasonModelscope");
  if (reason.startsWith("Xet transport is unavailable because hf_xet")) return translate("hub.transportReasonHfXetMissing");
  if (reason.startsWith("Xet (HTTPS cannot fetch a file this large)")) return translate("hub.transportReasonSizeLimit");
  return reason;
}

export function TransportToggle() {
  const t = useT();
  const [mode, setMode] = useTransportMode();
  const pillId = useId();
  const { capabilities, isLoading } = useDownloadTransportCapabilities();
  // Xet cannot be chosen until known available; fallback fires only once known unavailable.
  const xetKnownUnavailable = capabilities?.xet.available === false;
  const xetUnavailable = isLoading || xetKnownUnavailable;
  const autoResolvesTo = capabilities?.auto_resolves_to ?? "xet";
  const autoReason = capabilities?.auto_reason;

  useEffect(() => {
    if (mode === "xet" && xetKnownUnavailable) {
      // Not persisted: a stored fallback would outrank the install setting and outlive hf_xet installs.
      setMode("http", { persist: false });
    }
  }, [mode, setMode, xetKnownUnavailable]);

  return (
    <fieldset
      aria-label={t("hub.downloadTransport")}
      className="hub-tag-soft isolate m-0 inline-flex h-[calc(26px*var(--ui-space-scale,1))] min-w-0 items-center gap-0.5 rounded-full border-0 p-0.5 text-ui-11"
    >
      {OPTIONS.map((opt) => {
        const active = mode === opt.value;
        const disabled = opt.value === "xet" && xetUnavailable;
        let hint = opt.hint;
        if (disabled && capabilities?.xet.reason) {
          hint = translateAutoReason(capabilities.xet.reason);
        } else if (opt.value === "auto") {
          const label = autoResolvesTo === "http" ? "HTTP" : "Xet";
          const currently = translate("hub.transportCurrently", { v0: label });
          hint = autoReason
            ? `${opt.hint} ${currently} (${translateAutoReason(autoReason)})`
            : `${opt.hint} ${currently}`;
        }
        return (
          <Tooltip key={opt.value}>
            <TooltipTrigger asChild={true}>
              <button
                type="button"
                aria-disabled={disabled || undefined}
                aria-pressed={active}
                onClick={() => {
                  if (!disabled) setMode(opt.value);
                }}
                className={cn(
                  "relative inline-flex h-[calc(22px*var(--ui-space-scale,1))] items-center justify-center rounded-full px-2 font-medium tracking-tight transition-colors",
                  disabled
                    ? "cursor-not-allowed text-muted-foreground/45"
                    : active
                      ? "cursor-pointer text-foreground"
                      : "cursor-pointer text-muted-foreground hover:text-foreground/80",
                )}
              >
                {active && !disabled && (
                  <SegmentedPill group={`${pillId}-transport`} />
                )}
                {opt.label}
              </button>
            </TooltipTrigger>
            <TooltipContent
              side="bottom"
              sideOffset={6}
              className="tooltip-compact"
            >
              {hint}
            </TooltipContent>
          </Tooltip>
        );
      })}
    </fieldset>
  );
}
