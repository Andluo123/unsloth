// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import {
  AiImageIcon,
  BalanceScaleIcon,
  Clock01Icon,
  CodeIcon,
  CodeSimpleIcon,
  DiceFaces03Icon,
  DocumentAttachmentIcon,
  DocumentCodeIcon,
  EqualSignIcon,
  FingerPrintIcon,
  FunctionIcon,
  GithubIcon,
  Plug01Icon,
  Parabola02Icon,
  PencilEdit02Icon,
  Plant01Icon,
  Shield02Icon,
  Tag01Icon,
  TagsIcon,
  UserAccountIcon,
} from "@hugeicons/core-free-icons";
import type {
  LlmType,
  NodeConfig,
  SamplerType,
  SeedSourceType,
} from "../types";
import {
  makeExpressionConfig,
  makeImageConfig,
  makeLlmConfig,
  makeMarkdownNoteConfig,
  makeModelConfig,
  makeModelProviderConfig,
  makeToolProfileConfig,
  makeSamplerConfig,
  makeSeedConfig,
  makeValidatorConfig,
} from "../utils";
import { translate } from "@/i18n";

export type BlockKind =
  | "sampler"
  | "llm"
  | "validator"
  | "expression"
  | "seed"
  | "note";
export type ValidatorBlockType =
  | "validator_python"
  | "validator_sql"
  | "validator_oxc"
  | "validator_json"
  | "validator_markdown";

export type BlockType =
  | SamplerType
  | LlmType
  | ValidatorBlockType
  | "expression"
  | "image"
  | "markdown_note"
  | "seed"
  | "seed_hf"
  | "seed_local"
  | "seed_unstructured"
  | "seed_github"
  | "model_provider"
  | "model_config"
  | "tool_config";

export type SeedBlockType =
  | "seed_hf"
  | "seed_local"
  | "seed_unstructured"
  | "seed_github";

type IconType = typeof CodeIcon;

export type BlockGroup = {
  kind: BlockKind;
  title: string;
  description: string;
  icon: IconType;
};

export type BlockDialogKey =
  | "seed"
  | "markdown_note"
  | "category"
  | "subcategory"
  | "uniform"
  | "gaussian"
  | "bernoulli"
  | "datetime"
  | "timedelta"
  | "uuid"
  | "person"
  | "llm"
  | "validator"
  | "model_provider"
  | "model_config"
  | "tool_config"
  | "expression"
  | "image";

export type BlockDefinition = {
  kind: BlockKind;
  type: BlockType;
  title: string;
  description: string;
  icon: IconType;
  dialogKey: BlockDialogKey;
  createConfig: (id: string, existing: NodeConfig[]) => NodeConfig;
};

export const BLOCK_GROUPS: BlockGroup[] = [
  {
    kind: "sampler",
    title: translate("recipeStudio.generatedFields"),
    description: translate("recipeStudio.createFieldsFromListsRangesAnd"),
    icon: DiceFaces03Icon,
  },
  {
    kind: "seed",
    title: translate("recipe-studio.sourceData"),
    description: translate("recipeStudio.startFromAnExistingDatasetOr"),
    icon: Plant01Icon,
  },
  {
    kind: "llm",
    title: translate("recipeStudio.aiGeneration"),
    description: translate("recipeStudio.generateContentConnectModelsAndManage"),
    icon: PencilEdit02Icon,
  },
  {
    kind: "validator",
    title: translate("recipeStudio.checks"),
    description: "Lint or filter generated code as it moves through the recipe.",
    icon: Shield02Icon,
  },
  {
    kind: "expression",
    title: translate("recipeStudio.formulas"),
    description: translate("recipeStudio.buildAFieldFromOtherFields"),
    icon: FunctionIcon,
  },
  {
    kind: "note",
    title: translate("recipeStudio.notes"),
    description: translate("recipeStudio.addMarkdownNotesToDocumentYour"),
    icon: PencilEdit02Icon,
  },
];

const BLOCK_DEFINITIONS: BlockDefinition[] = [
  {
    kind: "seed",
    type: "seed_hf",
    title: translate("recipeStudio.huggingFaceDataset"),
    description: translate("recipeStudio.useRowsFromAHuggingFace"),
    icon: Plant01Icon,
    dialogKey: "seed",
    createConfig: (id, existing) => makeSeedConfig(id, existing, "hf"),
  },
  {
    kind: "seed",
    type: "seed_local",
    title: translate("recipeStudio.csvOrJsonFile"),
    description: translate("recipeStudio.uploadCsvJsonJsonlOrParquet"),
    icon: DocumentCodeIcon,
    dialogKey: "seed",
    createConfig: (id, existing) => makeSeedConfig(id, existing, "local"),
  },
  {
    kind: "seed",
    type: "seed_unstructured",
    title: translate("recipeStudio.documentFile"),
    description: translate("recipeStudio.uploadDocumentsEbooksSpreadsheetsOrSlides"),
    icon: DocumentAttachmentIcon,
    dialogKey: "seed",
    createConfig: (id, existing) => makeSeedConfig(id, existing, "unstructured"),
  },
  {
    kind: "seed",
    type: "seed_github",
    title: translate("recipe-studio.githubRepositories"),
    description: translate("recipeStudio.crawlIssuesPullRequestsAndCommits"),
    icon: GithubIcon,
    dialogKey: "seed",
    createConfig: (id, existing) => makeSeedConfig(id, existing, "github_repo"),
  },
  {
    kind: "sampler",
    type: "category",
    title: translate("recipeStudio.category"),
    description: translate("recipeStudio.generateValuesFromAListYou"),
    icon: Tag01Icon,
    dialogKey: "category",
    createConfig: (id, existing) => makeSamplerConfig(id, "category", existing),
  },
  {
    kind: "sampler",
    type: "subcategory",
    title: translate("recipeStudio.subcategory"),
    description: translate("recipeStudio.generateValuesFromGroupsYouDefine"),
    icon: TagsIcon,
    dialogKey: "subcategory",
    createConfig: (id, existing) => makeSamplerConfig(id, "subcategory", existing),
  },
  {
    kind: "sampler",
    type: "uniform",
    title: translate("recipeStudio.randomNumber"),
    description: translate("recipeStudio.generateANumberAnywhereBetweenA"),
    icon: EqualSignIcon,
    dialogKey: "uniform",
    createConfig: (id, existing) => makeSamplerConfig(id, "uniform", existing),
  },
  {
    kind: "sampler",
    type: "gaussian",
    title: "Bell-curve number",
    description: translate("recipeStudio.generateNumbersAroundAnAverageValue"),
    icon: Parabola02Icon,
    dialogKey: "gaussian",
    createConfig: (id, existing) => makeSamplerConfig(id, "gaussian", existing),
  },
  {
    kind: "sampler",
    type: "bernoulli",
    title: "Yes/no value",
    description: translate("recipeStudio.generateABinaryResultFromA"),
    icon: EqualSignIcon,
    dialogKey: "bernoulli",
    createConfig: (id, existing) => makeSamplerConfig(id, "bernoulli", existing),
  },
  {
    kind: "sampler",
    type: "datetime",
    title: translate("recipeStudio.dateAndTime"),
    description: translate("recipeStudio.generateTimestampsInsideADateRange"),
    icon: Clock01Icon,
    dialogKey: "datetime",
    createConfig: (id, existing) => makeSamplerConfig(id, "datetime", existing),
  },
  {
    kind: "sampler",
    type: "timedelta",
    title: translate("recipeStudio.timeOffset"),
    description: translate("recipeStudio.generateATimeDifferenceFromAnother"),
    icon: Clock01Icon,
    dialogKey: "timedelta",
    createConfig: (id, existing) => makeSamplerConfig(id, "timedelta", existing),
  },
  {
    kind: "sampler",
    type: "uuid",
    title: translate("recipeStudio.uniqueId"),
    description: translate("recipeStudio.generateUniqueIdentifiers"),
    icon: FingerPrintIcon,
    dialogKey: "uuid",
    createConfig: (id, existing) => makeSamplerConfig(id, "uuid", existing),
  },
  {
    kind: "sampler",
    type: "person",
    title: translate("recipeStudio.syntheticPerson"),
    description: translate("recipeStudio.generateRealisticPersonDetails"),
    icon: UserAccountIcon,
    dialogKey: "person",
    createConfig: (id, existing) => makeSamplerConfig(id, "person", existing),
  },
  {
    kind: "llm",
    type: "text",
    title: translate("recipeStudio.aiText"),
    description: translate("recipeStudio.generateTextFromYourPrompt"),
    icon: PencilEdit02Icon,
    dialogKey: "llm",
    createConfig: (id, existing) => makeLlmConfig(id, "text", existing),
  },
  {
    kind: "llm",
    type: "image",
    title: "AI image",
    description: "Generate an image from your prompt with an image model.",
    icon: AiImageIcon,
    dialogKey: "image",
    createConfig: (id, existing) => makeImageConfig(id, existing),
  },
  {
    kind: "llm",
    type: "structured",
    title: translate("recipeStudio.aiStructuredData"),
    description: translate("recipeStudio.generateJsonThatFollowsAResponse"),
    icon: CodeIcon,
    dialogKey: "llm",
    createConfig: (id, existing) => makeLlmConfig(id, "structured", existing),
  },
  {
    kind: "llm",
    type: "code",
    title: translate("recipeStudio.aiCode"),
    description: translate("recipeStudio.generateCodeInTheLanguageYou"),
    icon: CodeSimpleIcon,
    dialogKey: "llm",
    createConfig: (id, existing) => makeLlmConfig(id, "code", existing),
  },
  {
    kind: "llm",
    type: "judge",
    title: translate("recipeStudio.aiScorer"),
    description: translate("recipeStudio.scoreOutputsAgainstYourCriteria"),
    icon: BalanceScaleIcon,
    dialogKey: "llm",
    createConfig: (id, existing) => makeLlmConfig(id, "judge", existing),
  },
  {
    kind: "llm",
    type: "model_provider",
    title: translate("recipe-studio.providerConnection"),
    description: translate("recipeStudio.chooseWhereModelRequestsGoAnd"),
    icon: Shield02Icon,
    dialogKey: "model_provider",
    createConfig: (id, existing) => makeModelProviderConfig(id, existing),
  },
  {
    kind: "llm",
    type: "model_config",
    title: translate("recipe-studio.modelPreset"),
    description: translate("recipeStudio.pickAModelAndSaveReusable"),
    icon: Plant01Icon,
    dialogKey: "model_config",
    createConfig: (id, existing) => makeModelConfig(id, existing),
  },
  {
    kind: "llm",
    type: "tool_config",
    title: translate("recipeStudio.toolAccess"),
    description: translate("recipeStudio.chooseWhichToolsAnAiStep"),
    icon: Plug01Icon,
    dialogKey: "tool_config",
    createConfig: (id, existing) => makeToolProfileConfig(id, existing),
  },
  {
    kind: "validator",
    type: "validator_python",
    title: translate("recipeStudio.pythonCheck"),
    description: translate("recipeStudio.lintGeneratedPythonAndFilterOut"),
    icon: Shield02Icon,
    dialogKey: "validator",
    createConfig: (id, existing) =>
      makeValidatorConfig(id, "code", "python", existing),
  },
  {
    kind: "validator",
    type: "validator_sql",
    title: translate("recipeStudio.sqlCheck"),
    description: translate("recipeStudio.lintGeneratedSqlAndFilterOut"),
    icon: Shield02Icon,
    dialogKey: "validator",
    createConfig: (id, existing) =>
      makeValidatorConfig(id, "code", "sql:sqlite", existing),
  },
  {
    kind: "validator",
    type: "validator_oxc",
    title: "JS/TS check",
    description: translate("recipeStudio.lintGeneratedJavascriptOrTypescriptAnd"),
    icon: Shield02Icon,
    dialogKey: "validator",
    createConfig: (id, existing) =>
      makeValidatorConfig(id, "oxc", "javascript", existing),
  },
  {
    kind: "validator",
    type: "validator_json",
    title: translate("recipeStudio.jsonCheck"),
    description: translate("recipeStudio.verifyAFieldContainsValidJson"),
    icon: Shield02Icon,
    dialogKey: "validator",
    createConfig: (id, existing) =>
      makeValidatorConfig(id, "json", "json", existing),
  },
  {
    kind: "validator",
    type: "validator_markdown",
    title: translate("recipeStudio.markdownCheck"),
    description: "Verify a field contains well-formed markdown and filter out rows that fail.",
    icon: Shield02Icon,
    dialogKey: "validator",
    createConfig: (id, existing) =>
      makeValidatorConfig(id, "markdown", "markdown", existing),
  },
  {
    kind: "expression",
    type: "expression",
    title: translate("recipeStudio.formula"),
    description: translate("recipeStudio.buildOrTransformAFieldUsing"),
    icon: FunctionIcon,
    dialogKey: "expression",
    createConfig: (id, existing) => makeExpressionConfig(id, existing),
  },
  {
    kind: "note",
    type: "markdown_note",
    title: translate("library.create.note"),
    description: translate("recipeStudio.addANoteToTheCanvas"),
    icon: PencilEdit02Icon,
    dialogKey: "markdown_note",
    createConfig: (id, existing) => makeMarkdownNoteConfig(id, existing),
  },
];

export function getBlocksForKind(kind: BlockKind): BlockDefinition[] {
  return BLOCK_DEFINITIONS.filter((block) => block.kind === kind);
}

export function getBlockDefinition(
  kind: BlockKind,
  type: BlockType,
): BlockDefinition | null {
  return (
    BLOCK_DEFINITIONS.find((block) => block.kind === kind && block.type === type) ??
    null
  );
}

export function getBlockDefinitionForConfig(
  config: NodeConfig | null,
): BlockDefinition | null {
  if (!config) {
    return null;
  }
  if (config.kind === "seed") {
    const seedType: Record<SeedSourceType, SeedBlockType> = {
      hf: "seed_hf",
      local: "seed_local",
      unstructured: "seed_unstructured",
      github_repo: "seed_github",
    };
    return getBlockDefinition("seed", seedType[config.seed_source_type ?? "hf"]);
  }
  if (config.kind === "sampler") {
    const samplerType =
      config.sampler_type === "person_from_faker" ? "person" : config.sampler_type;
    return getBlockDefinition("sampler", samplerType);
  }
  if (config.kind === "llm") {
    return getBlockDefinition("llm", config.llm_type);
  }
  if (config.kind === "validator") {
    if (config.validator_type === "json") {
      return getBlockDefinition("validator", "validator_json");
    }
    if (config.validator_type === "markdown") {
      return getBlockDefinition("validator", "validator_markdown");
    }
    if (config.validator_type === "oxc") {
      return getBlockDefinition("validator", "validator_oxc");
    }
    const isSql = config.code_lang.startsWith("sql:");
    return getBlockDefinition(
      "validator",
      isSql ? "validator_sql" : "validator_python",
    );
  }
  if (config.kind === "model_provider") {
    return getBlockDefinition("llm", "model_provider");
  }
  if (config.kind === "model_config") {
    return getBlockDefinition("llm", "model_config");
  }
  if (config.kind === "tool_config") {
    return getBlockDefinition("llm", "tool_config");
  }
  if (config.kind === "markdown_note") {
    return getBlockDefinition("note", "markdown_note");
  }
  if (config.kind === "image") {
    return getBlockDefinition("llm", "image");
  }
  return getBlockDefinition("expression", "expression");
}
