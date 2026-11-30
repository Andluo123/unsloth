// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";
import { Spinner } from "@/components/ui/spinner";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { NpuCatalog } from "./use-npu-catalog";

export function NpuSetupNotice({ catalog }: { catalog: NpuCatalog }) {
  const t = useT();
  const { status, ready, models, listError } = catalog;
  const problems = status.validation?.problems ?? [];
  const setUp = ready && status.runtime_installed;
  return (
    <div
      data-testid="npu-setup-notice"
      className="flex flex-col gap-2 px-2.5 pb-2 text-xs"
    >
      {setUp ? (
        <p className="text-muted-foreground">{t("npu.theseModelsRunOnTheAmd")}</p>
      ) : (
        <NpuEnableCard catalog={catalog} />
      )}
      {status.error || problems.length > 0 ? (
        <div className="flex gap-2 rounded-lg bg-destructive/10 p-2.5 text-destructive">
          <HugeiconsIcon
            icon={Alert02Icon}
            className="mt-0.5 size-3.5 shrink-0"
          />
          <div className="flex flex-col gap-1">
            <span>{status.error ?? problems.join(" ")}</span>
            {status.help_url ? (
              <a
                href={status.help_url}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >{t("npu.npuDriverSetup")}</a>
            ) : null}
          </div>
        </div>
      ) : null}
      {listError && listError !== status.error ? (
        <p className="text-destructive">{listError}</p>
      ) : null}
      {setUp && !models && !listError ? (
        <div className="flex justify-center py-2">
          <Spinner className="size-3.5 text-muted-foreground" />
        </div>
      ) : null}
    </div>
  );
}

function NpuEnableCard({ catalog }: { catalog: NpuCatalog }) {
  const t = useT();
  const { status, enabling, enable } = catalog;
  const action =
    status.state === "failed"
      ? t("browser.error.retry")
      : status.runtime_installed
        ? "Start NPU runtime"
        : "Enable NPU";
  return (
    <div className="flex flex-col gap-2 rounded-lg bg-muted/50 p-3">
      <p className="font-medium text-foreground">{t("npu.thisPcHasAnAmdRyzen")}</p>
      <p className="text-muted-foreground">{t("npu.theNpuRunsItsOwnBuilds")}</p>
      <div className="flex items-center justify-between gap-3">
        <span className="text-muted-foreground">
          {status.runtime_installed
            ? "Finishes setup and checks the NPU driver."
            : "One-time setup: downloads about 40 to 50 MB and checks the NPU driver."}
        </span>
        <Button size="sm" onClick={() => void enable()} disabled={enabling}>
          {enabling ? <Spinner className="size-3.5" /> : null}
          {action}
        </Button>
      </div>
    </div>
  );
}
