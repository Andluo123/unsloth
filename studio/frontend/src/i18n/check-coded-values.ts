// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

// Values that the code hands to the browser, or keys it looks up by name, must never go
// through translate(): a localized CSS value is invalid, a localized event.key never matches,
// and a localized route or dedupe key silently breaks lookups. This check fails the build
// on the patterns that caused exactly those bugs. Run: npm run i18n:check:code

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = fileURLToPath(import.meta.url);
const fileDir = join(here, "..");
const localesDir = join(fileDir, "locales");
const srcRoot = join(fileDir, "..");

type Violation = { file: string; line: number; rule: string; text: string };
const violations: Violation[] = [];

const SOURCE_RULES: Array<{ id: string; re: RegExp; why: string }> = [
  {
    id: "key-comparison",
    re: /\.key\s*===?\s*(?:translate|t)\(/g,
    why: "event.key is compared against a translated string, so a localized locale never matches",
  },
  {
    id: "selector",
    re: /querySelector(?:All)?\s*\(\s*(?:translate|t)\(/g,
    why: "CSS selector built from a translated string",
  },
  {
    id: "window-open",
    re: /window\.open\s*\([^;]*?(?:translate|t)\(/g,
    why: "window.open arguments (features) must stay ASCII",
  },
  {
    id: "css-property",
    re: /(?:will-change|willChange|transition|animation|font-family|fontFamily)\s*[:=][^;\n]*?(?:translate|t)\(/g,
    why: "CSS value built from a translated string",
  },
  {
    id: "protocol-compare",
    // Comparing a value the backend sent, or one stored in settings, against a translated
    // string: the comparison silently fails in every non-English locale.
    re: /(?:\bmessage|\bdetail|\bmsg|activePreset|activePresetDefinition\.name|preset\.name|\bbinding\.code|event\.code|\bname)\s*!?===\s*(?:translate|t)\(/g,
    why: "a protocol or stored value compared against a translated string",
  },
  {
    id: "stable-id",
    re: /\bid:\s*(?:translate|t)\(/g,
    why: "ids are looked up verbatim (toasts, notifications, tests)",
  },
];

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const info = statSync(full);
    if (info.isDirectory()) {
      if (entry === "locales" || entry === "node_modules" || entry === "tests") continue;
      walk(full, out);
    } else if (/\.(ts|tsx)$/.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

// The shortcut module builds both the stored chord ("Mod+Shift+KeyO") and the labels shown
// inside it, so every string here is a key name, never display copy.
const SHORTCUT_MODULE = /features[\\/]settings[\\/]lib[\\/]keyboard-shortcuts\.ts$/;

for (const file of walk(srcRoot)) {
  const text = readFileSync(file, "utf8");
  if (SHORTCUT_MODULE.test(file)) {
    const re = /\btranslate\(/g;
    let match: RegExpExecArray | null;
    while ((match = re.exec(text))) {
      violations.push({
        file: file.slice(srcRoot.length + 1),
        line: text.slice(0, match.index).split("\n").length,
        rule: "shortcut-key-name",
        text: "key names are chord parts, not display copy",
      });
    }
  }
  for (const rule of SOURCE_RULES) {
    rule.re.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = rule.re.exec(text))) {
      const line = text.slice(0, match.index).split("\n").length;
      violations.push({
        file: file.slice(srcRoot.length + 1),
        line,
        rule: rule.id,
        text: rule.why,
      });
    }
  }
}

// Values whose English form is code: a locale must keep it verbatim.
const CODE_SHAPES: RegExp[] = [
  /^(?:color-mix|linear-gradient|radial-gradient|calc|var)\(/,
  /^(?:input|textarea|select|button|div|span|body|html|p|li|h[1-6])(?:\s*,\s*(?:input|textarea|select|button|div|span|body|html|p|li|h[1-6]))+$/,
  /^[a-z][\w.-]*:\{v\d+\}$/,
  /^\/[^\s]*\{v\d+\}[^\s]*$/,
  /^[a-z][\w-]*(?:\.[a-z][\w-]*){1,}$/,
  /^[a-z-]+!$/,
  /(?:monospace|sans-serif|serif)/,
  // Model and family names are product names: "FLUX.2 Klein", "Qwen Image Edit".
  /^(?:FLUX|Qwen|Wan|SDXL|SD15|Chroma|LTX|HiDream|Hunyuan|Llama|Gemma|Mistral|Phi|DeepSeek|Moonshot|Kimi|GLM|InternVL)\b.*[A-Za-z]{2}/,
];

function isCodeValue(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  return CODE_SHAPES.some((re) => re.test(trimmed));
}

function flatten(node: unknown, prefix: string, out: Map<string, string>): void {
  if (!node || typeof node !== "object") return;
  for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
    const path = prefix ? prefix + "." + key : key;
    if (typeof value === "string") out.set(path, value);
    else flatten(value, path, out);
  }
}

const enModule = await import(pathToFileURL(join(localesDir, "en.ts")).href);
const enTree = new Map<string, string>();
flatten(enModule.en, "", enTree);

const localeFiles = readdirSync(localesDir).filter(
  (name) => name.endsWith(".ts") && name !== "en.ts" && !name.startsWith("_"),
);

for (const name of localeFiles) {
  const path = join(localesDir, name);
  const source = readFileSync(path, "utf8");
  const exportName = /export const (\w+) =/.exec(source)?.[1];
  if (!exportName) continue;
  const module = await import(pathToFileURL(path).href);
  const tree = new Map<string, string>();
  flatten(module[exportName], "", tree);
  for (const [key, value] of tree) {
    const english = enTree.get(key);
    if (english === undefined || english === value) continue;
    // Some upstream keys still hold their own path; translating those is the fix, not a bug.
    if (english === key || english === key.split(".").pop()) continue;
    if (!isCodeValue(english)) continue;
    violations.push({
      file: "i18n/locales/" + name,
      line: 0,
      rule: "code-value-translated",
      text: key + ": " + JSON.stringify(english) + " became " + JSON.stringify(value),
    });
  }
}

if (violations.length === 0) {
  console.log("No coded values routed through i18n.");
  process.exit(0);
}

console.error("Coded values routed through i18n: " + violations.length);
for (const v of violations.slice(0, 60)) {
  const where = v.line ? v.file + ":" + v.line : v.file;
  console.error("  [" + v.rule + "] " + where + "  " + v.text);
}
if (violations.length > 60) console.error("  ... and " + (violations.length - 60) + " more");
console.error("");
console.error("Keep CSS values, selectors, event keys, window.open features, ids, routes and");
console.error("i18n key paths out of translate(): build them from literals in code.");
process.exit(1);