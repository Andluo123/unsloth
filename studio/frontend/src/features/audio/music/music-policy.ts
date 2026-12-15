// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

// No app imports: the node test runner loads this directly.

import type {
  AudioOptionScalar,
  AudioTextRunRequest,
  AudioSourceSelection,
} from "../audio-run-request";
import { sourceRefOf } from "../audio-run-request";
import { MUSIC_EDIT_DEFAULT_STRENGTH } from "./music-edit-rules";
import type {
  MusicCapabilities,
  MusicEditDraft,
  MusicMode,
  MusicModeRule,
  MusicSfxDraft,
  MusicSongDraft,
} from "./music-types";
import { translate } from "@/i18n";

export const MUSIC_MODE_LABELS: Record<MusicMode, string> = {
  get song() {
    return translate("audio.song");
  },
  get sfx() {
    return translate("audio.soundEffect");
  },
  get edit() {
    return translate("shell.sections.edit");
  },
};

export const MUSIC_MODE_HINTS: Record<MusicMode, string> = {
  get song() {
    return translate("audio.aSongOrAnInstrumentalFrom");
  },
  get sfx() {
    return translate("audio.aShortSoundFromADescription");
  },
  get edit() {
    return translate("audio.changePartOfAClipExtend");
  },
};

export function musicModeLabel(rule: MusicModeRule): string {
  return rule.id === "song" && rule.instrumental === "always"
    ? translate("audio.instrumental")
    : MUSIC_MODE_LABELS[rule.id];
}

export function musicModeHint(rule: MusicModeRule): string {
  return rule.id === "song" && rule.instrumental === "always"
    ? translate("audio.musicWithoutVocalsFromADescription")
    : MUSIC_MODE_HINTS[rule.id];
}

export const MUSIC_MAX_VARIATIONS = 4;

export function effectiveMusicMode(
  capabilities: MusicCapabilities,
  picked: MusicMode,
): MusicModeRule {
  return (
    capabilities.modes.find((rule) => rule.id === picked) ??
    capabilities.modes[0]
  );
}

/** A clip sent to edit stays in view even when the model cannot edit; Edit then says to load one that can. */
export function withWaitingEdit(
  capabilities: MusicCapabilities,
  editWaiting: boolean,
): MusicCapabilities {
  if (!editWaiting || capabilities.modes.some((rule) => rule.id === "edit")) {
    return capabilities;
  }
  return { modes: [...capabilities.modes, { id: "edit" }] };
}

const SECTION_NAMES = [
  "Intro",
  "Verse",
  "Pre-chorus",
  "Chorus",
  "Bridge",
  "Outro",
] as const;

export interface SectionTag {
  name: string;
  tag: string;
}

export function sectionTags(
  sectionCase: MusicModeRule["section_case"],
): SectionTag[] {
  return SECTION_NAMES.map((name) => ({
    name,
    tag:
      sectionCase === "title"
        ? `[${name.replace(/(^|-)([a-z])/g, (_m, dash: string, ch: string) => dash + ch.toUpperCase())}]`
        : `[${name.toLowerCase()}]`,
  }));
}

export function insertSectionTag(
  text: string,
  cursor: number,
  tag: string,
): { text: string; cursor: number } {
  const at = Math.max(0, Math.min(cursor, text.length));
  const before = text.slice(0, at);
  const after = text.slice(at);
  const lead =
    before.length === 0
      ? ""
      : before.endsWith("\n\n")
        ? ""
        : before.endsWith("\n")
          ? "\n"
          : "\n\n";
  const tail = after.startsWith("\n") ? "" : "\n";
  const inserted = `${lead}${tag}${tail}`;
  return {
    text: before + inserted + after,
    cursor: before.length + lead.length + tag.length + 1,
  };
}

export interface InstrumentalChoice {
  shown: boolean;
  enabled: boolean;
  value: boolean;
  reason: string | null;
}

export function instrumentalChoice(
  rule: MusicModeRule,
  picked: boolean,
): InstrumentalChoice {
  switch (rule.instrumental) {
    case "toggle":
      return { shown: true, enabled: true, value: picked, reason: null };
    case "always":
      return {
        shown: false,
        enabled: false,
        value: true,
        reason: translate("audio.thisTextModelMakesInstrumentalsOnly"),
      };
    case "never":
      return {
        shown: true,
        enabled: false,
        value: false,
        reason: translate("audio.thisTextModelAlwaysSingsTheLyrics"),
      };
    default:
      return { shown: false, enabled: false, value: false, reason: null };
  }
}

export function lyricsShown(
  rule: MusicModeRule,
  instrumental: boolean,
): boolean {
  if (rule.id !== "song") return false;
  if (rule.lyrics === "unused" || rule.lyrics === undefined) return false;
  return !instrumental;
}

export function durationLabel(rule: MusicModeRule): string {
  return rule.duration?.approximate
    ? translate("audio.lengthSecondsApproximate")
    : translate("audio.lengthSeconds");
}

export function musicDurationFor(
  rule: MusicModeRule,
  picked: number | null,
): number | null {
  const duration = rule.duration;
  if (!duration) return null;
  if (picked === null || !Number.isFinite(picked)) return duration.default;
  return Math.min(duration.max, Math.max(duration.min, picked));
}

export function variationsMax(rule: MusicModeRule): number | null {
  const variations = rule.variations;
  if (!variations || variations.max < 2) return null;
  return Math.min(variations.max, MUSIC_MAX_VARIATIONS);
}

export function variationsFor(rule: MusicModeRule, picked: number): number {
  const max = variationsMax(rule);
  if (max === null) return 1;
  return Math.max(1, Math.min(max, Math.floor(picked) || 1));
}

export function reloadNotice(
  rule: MusicModeRule,
  variations: number,
  modelName: string | null,
): string | null {
  const rules = rule.variations;
  if (!rules || rules.how !== "batch" || variations <= rules.loaded)
    return null;
  const name = modelName?.trim() || "the model";
  return translate("audio.reloadsToMakeVariationsAtOnce2", { v0: name, v1: variations });
}

export const MUSIC_EXAMPLES = {
  description: [
    {
      get label() {
        return translate("audio.acousticPop");
      },
      get text() {
        return translate("audio.upbeatAcousticPopBrightFemaleVocals");
      },
    },
    {
      label: "Lo-fi hip hop",
      get text() {
        return translate("audio.loFiHipHopBeatWarm");
      },
    },
    {
      get label() {
        return translate("audio.orchestral");
      },
      get text() {
        return translate("audio.epicOrchestralTrailerMusicBigDrums");
      },
    },
  ],
  instrumental: [
    {
      label: "Lo-fi",
      get text() {
        return translate("audio.warmLoFiHipHopBeat");
      },
    },
    {
      get label() {
        return translate("audio.house");
      },
      get text() {
        return translate("audio.upliftingHouseMusicWithBrightSynths");
      },
    },
    {
      get label() {
        return translate("audio.orchestral");
      },
      get text() {
        return translate("audio.epicOrchestralTrailerMusicBigDrums");
      },
    },
  ],
  lyrics: [
    {
      get label() {
        return translate("audio.riverSong");
      },
      text: "Sunlight on the river, golden in the morning\nWe walk along the water, singing as we go\n\nOh, oh, the river runs\nOh, oh, into the sun",
    },
  ],
  sfx: [
    { label: translate("audio.rain"), text: translate("audio.heavyRainOnATinRoof") },
    { label: translate("audio.footsteps"), text: translate("audio.footstepsOnGravelSlowWalk") },
    { label: translate("audio.creakyDoor"), text: translate("audio.aDoorCreakingOpenInAn") },
  ],
  edit: [
    "Same melody with a saxophone lead",
    "Softer, with only piano and strings",
  ],
} as const;

export function exampleLyrics(
  sectionCase: MusicModeRule["section_case"],
  text: string,
): string {
  const [verse, chorus] = text.split("\n\n");
  const tags = sectionTags(sectionCase);
  const tag = (name: string) => tags.find((item) => item.name === name)?.tag;
  return chorus
    ? `${tag(translate("audio.verse"))}\n${verse}\n\n${tag(translate("audio.chorus"))}\n${chorus}`
    : `${tag(translate("audio.verse"))}\n${verse}`;
}

export interface MusicInputs {
  rule: MusicModeRule;
  description: string;
  lyrics: string;
  song: MusicSongDraft;
  sfx: MusicSfxDraft;
  edit: MusicEditDraft;
  editProblem?: string | null;
}

export function musicBlocker(inputs: MusicInputs): string | null {
  const { rule } = inputs;
  if (rule.id === "song") {
    const instrumental = instrumentalChoice(
      rule,
      inputs.song.instrumental,
    ).value;
    const description = inputs.description.trim();
    const lyrics = inputs.lyrics.trim();
    if (rule.description === "required" && !description)
      return translate("audio.describeTheMusicThisModelNeeds");
    if (rule.lyrics === "required" && !instrumental && !lyrics)
      return translate("audio.writeTheLyricsThisModelSings");
    if (!description && (!lyrics || instrumental))
      return instrumental
        ? translate("audio.describeTheMusicYouWant")
        : translate("audio.describeTheMusicOrWriteLyrics");
    return null;
  }
  if (rule.id === "sfx") {
    return inputs.sfx.prompt.trim() ? null : translate("audio.describeTheSoundYouWant");
  }
  return inputs.editProblem ?? null;
}

export function buildMusicRunRequest(
  inputs: MusicInputs & {
    options?: Record<string, AudioOptionScalar>;
    seed?: number | null;
  },
): AudioTextRunRequest {
  const { rule } = inputs;
  const base = {
    workflow: "music" as const,
    options: inputs.options,
    seed: inputs.seed ?? null,
  };
  if (rule.id === "song") {
    const instrumental = instrumentalChoice(
      rule,
      inputs.song.instrumental,
    ).value;
    const sendLyrics = lyricsShown(rule, instrumental);
    return {
      ...base,
      text: inputs.description.trim(),
      music: {
        mode: "song",
        lyrics: sendLyrics ? inputs.lyrics : null,
        instrumental: rule.instrumental === "toggle" ? instrumental : false,
        duration_s: musicDurationFor(rule, inputs.song.durationS),
        variations: variationsFor(rule, inputs.song.variations),
      },
    };
  }
  if (rule.id === "sfx") {
    return {
      ...base,
      text: inputs.sfx.prompt.trim(),
      music: {
        mode: "sfx",
        duration_s: musicDurationFor(rule, inputs.sfx.durationS),
        variations: variationsFor(rule, inputs.sfx.variations),
      },
    };
  }
  const edit = inputs.edit;
  const action = edit.action ?? rule.actions?.[0] ?? "repaint";
  const usesRanges = action === "repaint" || action === "inpaint";
  return {
    ...base,
    text: edit.prompt.trim(),
    music: {
      mode: "edit",
      source: editSourceRef(edit.source),
      duration_s: action === "continue" ? musicDurationFor(rule, null) : null,
      edit: {
        action,
        ranges: usesRanges ? edit.ranges : [],
        // Send the value the slider shows; the runtime defaults (1.0) differ.
        strength:
          action === "cover" || action === "restyle"
            ? (edit.strength ?? MUSIC_EDIT_DEFAULT_STRENGTH[action] ?? null)
            : null,
        extend_s: action === "extend" ? edit.extendS : null,
      },
    },
  };
}

function editSourceRef(source: AudioSourceSelection | null) {
  if (!source || source.kind === "voice") return null;
  return sourceRefOf(source);
}

/** The id one run's takes share, as the server expects it: 32 lowercase hex digits. */
export function newMusicGroupId(): string {
  // Not randomUUID: Unsloth on a LAN address is not a secure context.
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

/** Sequential variations go one request per take, so Stop keeps the finished takes. Later takes
 *  reuse take 1's seed (the server offsets it by take); batch and single takes stay one request. */
export async function runMusicTakes<
  R extends {
    clips: readonly { seed?: number | null }[];
    audio?: { seed?: number | null } | null;
  },
>({
  request,
  count,
  how,
  run,
  onTake,
  onStatus,
  signal,
  groupId,
}: {
  request: AudioTextRunRequest;
  count: number;
  how: "batch" | "sequential" | null;
  run: (request: AudioTextRunRequest) => Promise<R>;
  onTake: (response: R) => Promise<void>;
  onStatus: (status: string) => void;
  signal?: AbortSignal;
  groupId?: string;
}): Promise<void> {
  if (how !== "sequential" || count <= 1 || !request.music) {
    await onTake(await run(request));
    return;
  }
  const group = groupId ?? newMusicGroupId();
  let seed: number | null = null;
  for (let take = 1; take <= count; take++) {
    if (signal?.aborted) return;
    onStatus(`Take ${take} of ${count}…`);
    const response = await run({
      ...request,
      ...(seed !== null ? { seed } : {}),
      music: { ...request.music, variations: 1 },
      take,
      group_id: group,
    });
    if (take === 1)
      seed = response.clips[0]?.seed ?? response.audio?.seed ?? null;
    await onTake(response);
  }
}
