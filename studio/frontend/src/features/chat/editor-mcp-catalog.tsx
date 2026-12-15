// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026-present the Unsloth AI Inc. team. All rights reserved. See /studio/LICENSE.AGPL-3.0

import type { ReactNode } from "react";
import type { EditorMcpId } from "./api/mcp-servers-api";
import { translate } from "@/i18n";

const strong = (text: string) => <strong className="font-medium text-foreground">{text}</strong>;

type EditorCopy = {
  name: string;
  duplicate: RegExp;
  consent: string;
  // Runs arbitrary code in the app, outside Unsloth's sandbox (Figma is read-only, Roblox Luau is Roblox-sandboxed).
  sandboxWarning?: boolean;
  link: { label: string; url: string };
  // Section of the MCP engines docs page with the app's install steps.
  guide: string;
  steps: ReactNode[];
  portHint: string;
  // Unreal: optional EngineWire project folder, read for its capability token.
  projectField?: boolean;
  // Unreal: Unsloth's level-save toolset, installed into the project (Epic's toolsets cannot save a level).
  installTools?: boolean;
  noPort?: boolean;
  more?: boolean;
};

export const EDITOR_MCP: Record<EditorMcpId, EditorCopy> = {
  unity: {
    get name() {
      return translate("chat.unity");
    },
    duplicate: /unity/i,
    consent: "Allow editing your Unity project, running menu items and C# code in the Editor. Results may be sent to your model provider. Cancelling may not undo changes.",
    link: { label: translate("chat.getMcpForUnity"), url: "https://github.com/CoplayDev/unity-mcp" },
    guide: "unity",
    steps: [
      <>{translate("chat.inTextUnityOpen")}{strong("Window → Package Manager")}, click {strong("+ → Add package from git URL")} and paste <code className="break-all">https://github.com/CoplayDev/unity-mcp.git?path=/MCPForUnity#main</code>.</>,
      <>{translate("browser.suggestedMenu.open")}{strong("Window → MCP for Unity")}, keep the transport on {strong("HTTP")} and start the server.</>,
    ],
    get portHint() {
      return translate("chat.matchTheHttpPortInMcp");
    },
    sandboxWarning: true,
    more: true,
  },
  unreal: {
    get name() {
      return translate("chat.unrealEngine");
    },
    duplicate: /unreal/i,
    get consent() {
      return translate("chat.allowChangingLevelsAssetsAndBlueprints");
    },
    link: { label: translate("chat.unrealMcpDocs"), url: "https://dev.epicgames.com/documentation/unreal-engine/unreal-mcp-in-unreal-editor" },
    guide: "unreal-engine",
    steps: [
      <>{translate("chat.useUnrealEngine58Or")}{strong("Edit → Plugins")}, turn on {strong(translate("chat.unrealMcp"))} and {strong(translate("chat.allToolsets"))}, then restart the editor.</>,
      <>In {strong("Edit → Editor Preferences → General → Model Context Protocol")}, turn on {strong(translate("chat.autoStartServer"))} and restart. It listens on port 8000. Using the community {strong("EngineWire")} plugin instead? Set port 3000 and your project folder in Advanced settings.</>,
    ],
    portHint: "Match the Server Port Number in Editor Preferences → Model Context Protocol.",
    sandboxWarning: true,
    projectField: true,
    installTools: true,
  },
  godot: {
    get name() {
      return translate("chat.godot");
    },
    duplicate: /godot/i,
    get consent() {
      return translate("chat.allowEditingScenesScriptsAndProject");
    },
    sandboxWarning: true,
    link: { label: translate("chat.getGodotMcpNative"), url: "https://github.com/yurineko73/Godot-MCP-Native" },
    guide: "godot",
    steps: [
      <>{translate("chat.inTextGodot4OpenThe")}{strong("AssetLib")} tab ({strong(translate("chat.assetStore"))} in Godot 4.7), search {strong(translate("chat.godotMcpNative"))}, then download and install it.</>,
      <>{translate("chat.enableItIn")}{strong("Project → Project Settings → Plugins")}.</>,
      <>{translate("chat.openThe")}{strong("MCP")} tab at the top of the editor, keep the transport on {strong("HTTP")} and click {strong(translate("desktopStartup.startServer"))}. Tick {strong(translate("chat.autoStart"))} to start it with the editor next time.</>,
    ],
    get portHint() {
      return translate("chat.matchThePortInGodotS");
    },
    more: true,
  },
  figma: {
    name: "Figma",
    duplicate: /figma/i,
    get consent() {
      return translate("chat.allowReadingYourOpenFigmaDesign");
    },
    link: { label: translate("chat.figmaMcpServerGuide"), url: "https://help.figma.com/hc/en-us/articles/39216419318551-Get-started-with-the-Figma-MCP-server" },
    guide: "figma",
    steps: [
      <>{translate("chat.openADesignFileInThe")}{strong(translate("chat.figmaDesktopApp"))} (needs a Dev or Full seat).</>,
      <>{translate("chat.withTextNothingSelectedSwitchTo")}{strong(translate("chat.devMode"))} and click {strong(translate("chat.enableDesktopMcpServer"))} in the right sidebar.</>,
    ],
    get portHint() {
      return translate("chat.theFigmaDesktopServerUsesPort");
    },
    more: true,
  },
  roblox: {
    get name() {
      return translate("chat.robloxStudio");
    },
    duplicate: /roblox/i,
    get consent() {
      return translate("chat.allowReadingAndChangingYourOpen");
    },
    link: { label: translate("chat.robloxStudioMcpDocs"), url: "https://create.roblox.com/docs/studio/mcp" },
    guide: "roblox-studio",
    steps: [
      <>{translate("chat.openRobloxStudioOnWindows")}</>,
      <>{translate("browser.suggestedMenu.open")}{strong("Assistant → … → Manage MCP Servers")} and turn on {strong(translate("chat.enableStudioAsMcpServer"))}.</>,
    ],
    portHint: "Unsloth starts Roblox Studio's own MCP launcher; there is no port.",
    noPort: true,
    more: true,
  },
};
