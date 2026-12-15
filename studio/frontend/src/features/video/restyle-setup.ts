
import { translate } from "@/i18n";// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

/** What the Restyle tab shows about setup, from /video/restyle/status. Pure, so it is testable. */

export interface RestyleSetupProgress {
  active: boolean;
  phase: string | null;
  weights?: "bf16" | "q8_0" | null;
  bytes_done?: number | null;
  bytes_total?: number | null;
  error?: string | null;
  cancelling?: boolean;
}

export interface RestyleStatusLike {
  available: boolean;
  reason: string | null;
  missing?: string[];
  can_setup?: boolean;
  refusal?: string | null;
  weights?: "bf16" | "q8_0" | null;
  vram_gib?: number | null;
  setup?: RestyleSetupProgress | null;
}

export type RestyleSetupView =
  | { kind: "ready" }
  | { kind: "refused"; message: string }
  | { kind: "blocked"; message: string }
  | { kind: "offer"; message: string; error: string | null }
  | {
      kind: "running";
      label: string;
      percent: number | null;
      cancelling: boolean;
    };

const PHASE_LABEL: Record<string, string> = {
  get engine() {
    return translate("video.installingTheStableDiffusionCppServer");
  },
  download: "Downloading Cosmos3-Nano-Sim-Transfer",
  get merge() {
    return translate("video.mergingTheTransformerIntoOneFile");
  },
  get vae() {
    return translate("video.preparingTheWan22Vae");
  },
  quantize: "Making the 8-bit copy for this GPU",
};

function gb(bytes: number): string {
  return `${(bytes / 1e9).toFixed(1)} GB`;
}

export function restyleSetupView(
  status: RestyleStatusLike | null,
): RestyleSetupView | null {
  if (status === null) return null;
  const setup = status.setup;
  if (setup?.active) {
    const done = setup.bytes_done ?? null;
    const total = setup.bytes_total ?? null;
    const percent =
      done != null && total
        ? Math.min(100, Math.round((done / total) * 100))
        : null;
    const base = PHASE_LABEL[setup.phase ?? ""] ?? translate("video.settingUpRestyle");
    const label =
      done != null && total ? `${base} (${gb(done)} of ${gb(total)})` : base;
    return {
      kind: "running",
      label,
      percent,
      cancelling: setup.cancelling === true,
    };
  }
  if (status.available) return { kind: "ready" };
  if (status.refusal) return { kind: "refused", message: status.refusal };
  if (!status.can_setup) {
    return {
      kind: "blocked",
      message: status.reason ?? translate("video.restyleIsNotSetUpHere2"),
    };
  }
  const missing = status.missing ?? [];
  const parts: string[] = [];
  if (missing.includes("engine"))
    parts.push("installs the stable-diffusion.cpp server");
  if (missing.includes("weights")) {
    parts.push(
      status.weights === "q8_0"
        ? translate("video.downloadsTheModelAbout35Gb")
        : "downloads the model (about 35 GB; needs about 67 GB of free disk while it runs, 31 GB after)",
    );
  }
  const message = translate("video.setUpRestyleTestedOnLinux2", { v0: String(parts.join(" and ")) });
  const error =
    setup?.phase === "error" ? (setup.error ?? translate("video.restyleSetupFailed")) : null;
  return { kind: "offer", message, error };
}
