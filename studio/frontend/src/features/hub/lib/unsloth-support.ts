
import { translate } from "@/i18n";// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

const EXCLUDED_TAGS_GPU = new Set([
  "gptq",
  "awq",
  "exl2",
  "mlx",
  "onnx",
  "openvino",
  "coreml",
  "tflite",
  "ctranslate2",
]);

const EXCLUDED_TAGS_MLX = new Set([
  "gptq",
  "awq",
  "exl2",
  "onnx",
  "openvino",
  "coreml",
  "tflite",
  "ctranslate2",
]);

const UNSUPPORTED_PIPELINE_TAGS: ReadonlySet<string> = new Set([
  "text-to-image",
  "image-to-image",
  "image-text-to-image",
  "text-to-video",
  "video-to-video",
  "image-to-video",
  "image-text-to-video",
  "video-text-to-text",
  "video-classification",
  "unconditional-image-generation",
  "text-to-3d",
  "image-to-3d",
  "image-segmentation",
  "object-detection",
  "depth-estimation",
  "mask-generation",
  "zero-shot-image-classification",
  "zero-shot-object-detection",
  "image-classification",
  "keypoint-detection",
  "image-feature-extraction",
  "robotics",
  "reinforcement-learning",
  "graph-ml",
  "tabular-classification",
  "tabular-regression",
  "time-series-forecasting",
]);

const UNSUPPORTED_LIBRARY_TAGS: ReadonlySet<string> = new Set([
  "diffusers",
  "stable-diffusion",
  "stable-diffusion-xl",
  "flux",
  "controlnet",
  "lora-diffusers",
  // Checked AFTER the pipeline tag: only taskless single-file mirrors land here, else they would
  // read as chat models.
  "diffusion-single-file",
]);

const FORMAT_TAG_LABEL: Record<string, string> = {
  get gptq() {
    return translate("hub.gptqQuantization");
  },
  get awq() {
    return translate("hub.awqQuantization");
  },
  get exl2() {
    return translate("hub.exl2Quantization");
  },
  get mlx() {
    return translate("hub.mlxFormatWeights");
  },
  get onnx() {
    return translate("hub.onnxFormatWeights");
  },
  get openvino() {
    return translate("hub.openvinoFormatWeights");
  },
  get coreml() {
    return translate("hub.coreMlFormatWeights");
  },
  get tflite() {
    return translate("hub.tfliteFormatWeights");
  },
  get ctranslate2() {
    return translate("hub.ctranslate2FormatWeights");
  },
};

const FORMAT_ALIAS_TAGS: Record<string, string> = {
  "auto-gptq": "gptq",
};

const FORMAT_NAME_PATTERNS: ReadonlyArray<{ key: string; pattern: RegExp }> = [
  { key: "awq", pattern: /(?:^|[-_./])awq(?:\d+(?:bit)?)?(?:$|[-_./])/i },
  { key: "gptq", pattern: /(?:^|[-_./])gptq(?:\d+(?:bit)?)?(?:$|[-_./])/i },
  { key: "exl2", pattern: /(?:^|[-_./])exl2(?:$|[-_./])/i },
  { key: "mlx", pattern: /(?:^|[-_./])mlx(?:$|[-_./])/i },
  { key: "onnx", pattern: /(?:^|[-_./])onnx(?:$|[-_./])/i },
  { key: "openvino", pattern: /(?:^|[-_./])openvino(?:$|[-_./])/i },
  { key: "coreml", pattern: /(?:^|[-_./])coreml(?:$|[-_./])/i },
  { key: "tflite", pattern: /(?:^|[-_./])tflite(?:$|[-_./])/i },
  { key: "ctranslate2", pattern: /(?:^|[-_./])ctranslate2(?:$|[-_./])/i },
];

const UNSUPPORTED_QUANT_METHODS: Record<string, string> = {
  get awq() {
    return translate("hub.awqQuantization");
  },
  get gptq() {
    return translate("hub.gptqQuantization");
  },
  get exl2() {
    return translate("hub.exl2Quantization");
  },
  get "compressed-tensors"() {
    return translate("hub.compressedTensorsQuantization");
  },
  get aqlm() {
    return translate("hub.aqlmQuantization");
  },
  get eetq() {
    return translate("hub.eetqQuantization");
  },
  get hqq() {
    return translate("hub.hqqQuantization");
  },
  get fbgemm_fp8() {
    return translate("hub.fbgemmFp8Quantization");
  },
  get finegrained_fp8() {
    return translate("hub.finegrainedFp8Quantization");
  },
  get quark() {
    return translate("hub.quarkQuantization");
  },
  get vptq() {
    return translate("hub.vptqQuantization");
  },
  get spqr() {
    return translate("hub.spqrQuantization");
  },
  get higgs() {
    return translate("hub.higgsQuantization");
  },
  get sinq() {
    return translate("hub.sinqQuantization");
  },
  get torchao() {
    return translate("hub.torchaoQuantization");
  },
  get quanto() {
    return translate("hub.optimumQuantoQuantization");
  },
  // transformers writes "auto-round"; the other spellings are older AutoRound exports.
  get "auto-round"() {
    return translate("hub.autoroundQuantization");
  },
  get auto_round() {
    return translate("hub.autoroundQuantization");
  },
  get autoround() {
    return translate("hub.autoroundQuantization");
  },
  get metal() {
    return translate("hub.metalKernelQuantization");
  },
  get fouroversix() {
    return translate("hub.fourOverSixQuantization");
  },
  get fp_quant() {
    return translate("hub.fpQuantQuantization");
  },
};

export type UnslothSupportStatus = "supported" | "unsupported";

export interface UnslothSupport {
  status: UnslothSupportStatus;
  reason: string | null;
  /** Set when Unsloth runs this model on a dedicated page rather than in chat. The status stays "unsupported" because the chat pickers gate on it, but the UI must not call it unsupported: the Images and Video pages load it. "vllm": only the optional vLLM engine can (#11728). */
  supportedIn?: "images" | "video" | "vllm";
}

const VLLM_QUANT_METHODS: ReadonlySet<string> = new Set([
  "compressed-tensors",
  "awq",
  "gptq",
  "auto-round",
  "fbgemm_fp8",
]);
const VLLM_ROCM_REFUSED_QUANT_METHODS: ReadonlySet<string> = new Set([
  "auto-round",
  "fbgemm_fp8",
]);
const VLLM_FORMAT_KEYS: ReadonlySet<string> = new Set(["awq", "gptq"]);
// Chat only: vLLM refuses audio (_reject_unsupported_managed_kind); untagged repos count as chat.
const VLLM_CHAT_TASKS: ReadonlySet<string> = new Set(["text-generation", "image-text-to-text"]);

// Generation tasks the Images / Video pages handle. Mirrors IMAGE_GEN_TASKS and the video picker's tasks; image-to-video is included for LTX-2.3.
const IMAGE_PAGE_TASKS: ReadonlySet<string> = new Set([
  "text-to-image",
  "image-to-image",
  "image-text-to-image",
]);
const VIDEO_PAGE_TASKS: ReadonlySet<string> = new Set([
  "text-to-video",
  "image-to-video",
  "image-text-to-video",
]);

// Video page repos whose Hub card names no pipeline task.
const VIDEO_PAGE_REPOS: ReadonlySet<string> = new Set([
  "nvidia/cosmos3-nano",
  "nvidia/cosmos3-edge",
  // NVIDIA's ModelOpt FP8 builds of the same pipelines.
  "nvidia/cosmos3-nano-fp8",
  "nvidia/cosmos3-edge-fp8",
]);

/** Which Unsloth page runs this pipeline task, if any. */
export function studioPageForTask(
  pipelineTag?: string | null,
): "images" | "video" | undefined {
  const tag = pipelineTag?.toLowerCase().trim();
  if (!tag) return undefined;
  if (IMAGE_PAGE_TASKS.has(tag)) return "images";
  if (VIDEO_PAGE_TASKS.has(tag)) return "video";
  return undefined;
}

export function excludedFormatTagsForDevice(
  deviceType?: string | null,
): ReadonlySet<string> {
  return deviceType?.toLowerCase() === "mac"
    ? EXCLUDED_TAGS_MLX
    : EXCLUDED_TAGS_GPU;
}

function normalizeQuantMethod(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.toLowerCase().trim();
  return trimmed.length > 0 ? trimmed : null;
}

function repoLeaf(modelId: string): string {
  const parts = modelId.trim().split("/").filter(Boolean);
  return parts.at(-1) ?? modelId;
}

// Export-format tags alone must not hide a repo: native checkpoints often ship ONNX/TFLite exports too.
const EXPORT_FORMAT_TAGS: ReadonlySet<string> = new Set([
  "onnx",
  "openvino",
  "tflite",
  "coreml",
]);

function detectUnsupportedFormatKey(
  modelId: string | null | undefined,
  lowerTags: ReadonlySet<string>,
  excludedFormats: ReadonlySet<string>,
): string | null {
  const hasNativeWeights = lowerTags.has("pytorch") || lowerTags.has("safetensors");
  for (const tag of lowerTags) {
    if (hasNativeWeights && EXPORT_FORMAT_TAGS.has(tag)) continue;
    if (FORMAT_TAG_LABEL[tag]) {
      if (excludedFormats.has(tag)) return tag;
      continue;
    }
    const alias = FORMAT_ALIAS_TAGS[tag];
    if (alias && excludedFormats.has(alias)) return alias;
  }
  if (modelId) {
    // Mirrors the backend's looks_like_mlx_repo heuristic.
    if (excludedFormats.has("mlx") && modelId.trim().toLowerCase().startsWith("mlx-community/")) return "mlx";
    const name = repoLeaf(modelId);
    for (const { key, pattern } of FORMAT_NAME_PATTERNS) {
      if (excludedFormats.has(key) && pattern.test(name)) return key;
    }
  }
  return null;
}

export function classifyUnslothSupport({
  modelId,
  pipelineTag,
  tags,
  libraryName,
  deviceType,
  quantMethod,
  vllmAvailable = false,
  vllmPlatform,
}: {
  modelId?: string | null;
  pipelineTag?: string | null;
  tags?: readonly string[] | null;
  libraryName?: string | null;
  deviceType?: string | null;
  quantMethod?: string | null;
  vllmAvailable?: boolean;
  vllmPlatform?: string | null;
}): UnslothSupport {
  const pipeline = pipelineTag?.toLowerCase().trim() || null;
  const lowerTags = new Set(
    (tags ?? []).map((tag) => tag.toLowerCase().trim()).filter(Boolean),
  );
  const library = libraryName?.toLowerCase().trim() || null;
  const formatTags = excludedFormatTagsForDevice(deviceType);
  const normalizedQuant = normalizeQuantMethod(quantMethod);
  const vllmRuns = vllmAvailable && (!pipeline || VLLM_CHAT_TASKS.has(pipeline));

  // GGUF runs through llama.cpp, so the HF quant_method must not disqualify it.
  const isGguf =
    lowerTags.has("gguf") ||
    library === "gguf" ||
    (modelId ? /(?:^|[-_.])gguf$/i.test(repoLeaf(modelId)) : false);

  if (normalizedQuant && !isGguf) {
    if (Object.hasOwn(UNSUPPORTED_QUANT_METHODS, normalizedQuant)) {
      const reason = translate("hub.detectedQuantization", {
        v0: UNSUPPORTED_QUANT_METHODS[normalizedQuant],
      });
      // vLLM excuses only the quantization; any other rejection keeps the old answer.
      if (
        vllmRuns &&
        VLLM_QUANT_METHODS.has(normalizedQuant) &&
        !(vllmPlatform === "rocm" && VLLM_ROCM_REFUSED_QUANT_METHODS.has(normalizedQuant))
      ) {
        const rest = classifyUnslothSupport({ modelId, pipelineTag, tags, libraryName, deviceType, vllmAvailable });
        if (rest.status === "supported" || rest.supportedIn === "vllm") {
          return { status: "unsupported", reason, supportedIn: "vllm" };
        }
      }
      return { status: "unsupported", reason };
    }
  }

  if (pipeline && UNSUPPORTED_PIPELINE_TAGS.has(pipeline)) {
    return {
      status: "unsupported",
      reason: translate("hub.pipelineTask2", { v0: pipeline }),
      supportedIn: studioPageForTask(pipeline),
    };
  }
  const videoPage =
    modelId && VIDEO_PAGE_REPOS.has(modelId.trim().toLowerCase())
      ? { supportedIn: "video" as const }
      : {};
  for (const tag of lowerTags) {
    if (UNSUPPORTED_LIBRARY_TAGS.has(tag)) {
      return {
        status: "unsupported",
        reason: translate("hub.libraryTag", { v0: tag }),
        ...videoPage,
      };
    }
  }
  if (library && UNSUPPORTED_LIBRARY_TAGS.has(library)) {
    return {
      status: "unsupported",
      reason: translate("hub.libraryTag", { v0: library }),
      ...videoPage,
    };
  }
  const formatKey = detectUnsupportedFormatKey(modelId, lowerTags, formatTags);
  if (formatKey) {
    const label =
      FORMAT_TAG_LABEL[formatKey] ??
      translate("hub.formatWeights", { v0: formatKey.toUpperCase() });
    const reason = translate("hub.detectedFormat", { v0: label });
    // AWQ / GPTQ must be the only format objection, else tag order would decide.
    if (
      vllmRuns &&
      !isGguf &&
      VLLM_FORMAT_KEYS.has(formatKey) &&
      !detectUnsupportedFormatKey(
        modelId,
        lowerTags,
        new Set([...formatTags].filter((tag) => !VLLM_FORMAT_KEYS.has(tag))),
      )
    ) {
      return { status: "unsupported", reason, supportedIn: "vllm" };
    }
    return { status: "unsupported", reason };
  }
  return { status: "supported", reason: null };
}
