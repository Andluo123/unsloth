// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import { formatExtraArgs } from "../model-config/llama-extra-args";
import {
  type PerModelConfig,
  CACHE_RAM_MAX,
  CACHE_RAM_MIN,
  CONTEXT_LENGTH_MIN,
  CTX_CHECKPOINTS_MAX,
  CTX_CHECKPOINTS_MIN,
  KV_CACHE_DTYPES,
  LOAD_MODES,
  N_BATCH_MAX,
  N_BATCH_MIN,
  N_PARALLEL_MAX,
  N_PARALLEL_MIN,
  SPECULATIVE_TYPES,
} from "../model-config/per-model-config";
import { validSharedExtraArgs } from "./extra-args";
import { translate } from "@/i18n";

type Validator = (value: unknown) => boolean;

const integer = (value: unknown, min: number, max: number): boolean =>
  typeof value === "number" &&
  Number.isSafeInteger(value) &&
  value >= min &&
  value <= max;
const nullable =
  (valid: Validator): Validator =>
  (value) =>
    value === null || valid(value);
const choice = (value: unknown, values: readonly unknown[]): boolean =>
  values.includes(value);
const boolean: Validator = (value) => typeof value === "boolean";

const gpuId: Validator = (value) => integer(value, 0, 255);
// Mirrors LoadRequest.engram_precision.
const ENGRAM_PRECISION = /^[A-Za-z0-9_]{1,32}$/;
const cacheType = nullable(
  (value) => value === "f16" || choice(value, KV_CACHE_DTYPES),
);

// Engine choices stay local: the recipient may not have vLLM or SGLang installed.
export type SharedConfigKey = Exclude<
  keyof PerModelConfig,
  | "chatTemplateOverride"
  | "tensorSplit"
  | "maxSeqLength"
  | "mlxKvQuant"
  | "mlxInt8Prefill"
  | "mlxAnePrefill"
  | "mlxFastVerify"
  | "mlxPreserveDtype"
  | "mlxPleOffload"
  | "mlxExpertOffload"
  | "npuPowerMode"
  | "npuPrefillChunkLen"
  | "npuImgPreResize"
  | "engine"
  | "enginePrecision"
  | "engineParallelism"
  | "engineKvCacheDtype"
  | "engineSeed"
  | "engineGpuMemoryUtilization"
  | "loadIn4bit"
  // A named drafter can be a local directory.
  | "specDraftModel"
>;
type Field = { label: string; valid: Validator; error?: string };

export const SHARED_CONFIG_FIELDS: Record<SharedConfigKey, Field> = {
  customContextLength: {
    label: translate("context.title"),
    valid: nullable((value) =>
      integer(value, CONTEXT_LENGTH_MIN, 2_147_483_647),
    ),
  },
  kvCacheDtype: { label: translate("settings.general.modelAliases.kvCacheType"), valid: cacheType },
  speculativeType: {
    label: translate("settings.general.modelAliases.speculativeDecoding"),
    valid: nullable((value) => choice(value, SPECULATIVE_TYPES)),
  },
  specDraftNMax: {
    label: translate("studio.params.drafterDraftSteps"),
    valid: nullable((value) => integer(value, 1, 16)),
  },
  specDraftCacheDtype: { label: translate("modelPicker.draftKvCacheType"), valid: cacheType },
  nParallel: {
    label: translate("modelPicker.parallelSlots"),
    valid: nullable((value) => integer(value, N_PARALLEL_MIN, N_PARALLEL_MAX)),
  },
  reasoningBudget: {
    label: translate("modelPicker.reasoningBudget"),
    valid: (value) => integer(value, -1, 2_147_483_647),
  },
  reasoningBudgetMessage: {
    label: translate("modelPicker.reasoningBudgetMessage"),
    valid: (value) => value === "",
    error:
      translate("modelPicker.customReasoningMessagesCannotBeShared"),
  },
  nBatch: {
    label: translate("studio.progress.batchSize"),
    valid: nullable((value) => integer(value, N_BATCH_MIN, N_BATCH_MAX)),
  },
  nUbatch: {
    label: "Micro-batch size",
    valid: nullable((value) => integer(value, N_BATCH_MIN, N_BATCH_MAX)),
  },
  loadMode: {
    label: translate("modelPicker.loadMode"),
    valid: nullable((value) => choice(value, LOAD_MODES)),
  },
  ctxCheckpoints: {
    label: translate("model-picker.contextCheckpoints"),
    valid: nullable((value) =>
      integer(value, CTX_CHECKPOINTS_MIN, CTX_CHECKPOINTS_MAX),
    ),
  },
  cacheRam: {
    label: translate("modelPicker.promptCacheRam"),
    valid: nullable((value) => integer(value, CACHE_RAM_MIN, CACHE_RAM_MAX)),
  },
  tensorParallel: { label: translate("managedEngines.tensor"), valid: boolean },
  disableVision: { label: translate("modelPicker.disableVision"), valid: boolean },
  engramPrecision: {
    label: translate("modelPicker.engramTable"),
    // A link spells null as "null", which must not read as a precision of that name.
    valid: nullable(
      (value) =>
        typeof value === "string" &&
        value !== "null" &&
        ENGRAM_PRECISION.test(value),
    ),
  },
  llamaExtraArgs: {
    label: translate("modelPicker.extraArguments"),
    valid: nullable(validSharedExtraArgs),
    error:
      translate("modelPicker.sharedExtraArgumentsRequireSupportedInference"),
  },
  gpuMemoryMode: {
    label: translate("modelPicker.gpuMemoryMode"),
    valid: (value) => value === "auto" || value === "manual",
  },
  gpuLayers: {
    label: translate("modelPicker.gpuLayers"),
    valid: (value) => integer(value, -1, 2_147_483_647),
  },
  nCpuMoe: {
    label: translate("modelPicker.cpuMoeLayers"),
    valid: (value) => integer(value, 0, 2_147_483_647),
  },
  selectedGpuIds: {
    label: translate("settings.resources.gpu.title"),
    valid: nullable(
      (value) =>
        Array.isArray(value) &&
        value.length > 0 &&
        value.length <= 256 &&
        value.every(gpuId) &&
        new Set(value).size === value.length,
    ),
  },
  selectedGpuIndexKind: {
    label: translate("modelPicker.gpuDeviceIndexType"),
    valid: nullable(
      (value) =>
        value === "physical" || value === "vulkan" || value === "cuda_device",
    ),
  },
};

export const SHARED_CONFIG_KEYS = Object.keys(
  SHARED_CONFIG_FIELDS,
) as SharedConfigKey[];

export function isSharedConfigKey(key: string): key is SharedConfigKey {
  return Object.hasOwn(SHARED_CONFIG_FIELDS, key);
}

export function formatSharedConfigValue(
  key: SharedConfigKey,
  config: Partial<PerModelConfig>,
): string {
  if (key === "llamaExtraArgs") {
    return formatExtraArgs(config.llamaExtraArgs) || translate("modelPicker.noExtraArguments");
  }
  const value = config[key];
  return value == null
    ? translate("browser.agentSettings.default")
    : typeof value === "string" && value !== ""
      ? value
      : JSON.stringify(value);
}

export function mergeSharedRunConfig(
  defaults: PerModelConfig,
  patch: Partial<PerModelConfig>,
): PerModelConfig {
  const provided = Object.fromEntries(
    SHARED_CONFIG_KEYS.filter((key) => Object.hasOwn(patch, key))
      .map((key) => [key, patch[key]] as const)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => [key, Array.isArray(value) ? [...value] : value]),
  );
  const gpuSelectionChanged = (
    ["selectedGpuIds", "selectedGpuIndexKind"] as const
  ).some(
    (key) =>
      Object.hasOwn(provided, key) &&
      JSON.stringify(provided[key] ?? null) !==
        JSON.stringify(defaults[key] ?? null),
  );
  if (
    gpuSelectionChanged ||
    provided.gpuMemoryMode === "auto" ||
    provided.gpuLayers === -1
  ) {
    provided.tensorSplit = null;
  }
  return { ...defaults, ...provided };
}
