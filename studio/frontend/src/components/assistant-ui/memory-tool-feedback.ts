
import { translate } from "@/i18n";// SPDX-License-Identifier: AGPL-3.0-only
export function memoryToolFeedback({
  phase,
  forgetting,
  project,
  resultText,
}: {
  phase: "approval" | "running" | "cancelled" | "settled";
  forgetting: boolean;
  project: boolean;
  resultText: string;
}) {
  const idle = { detail: "", canManage: false };
  if (phase === "approval")
    return { ...idle, label: translate("assistantUi.waitingForYourApproval") };
  if (phase === "running") {
    return { ...idle, label: forgetting ? "Forgetting…" : "Remembering…" };
  }
  if (phase === "cancelled") {
    return {
      ...idle,
      label: translate("assistantUi.cancelled"),
      detail: translate("assistantUi.theUpdateWasnTCompleted"),
    };
  }
  if (resultText.startsWith("Memory updated:")) {
    return {
      detail: "",
      canManage: true,
      label: forgetting
        ? project
          ? translate("assistantUi.forgottenForThisProject")
          : translate("assistantUi.forgotten")
        : project
          ? translate("assistantUi.savedForThisProject")
          : translate("assistantUi.savedForFutureChats"),
    };
  }
  if (resultText.startsWith("Memory unchanged: no ")) {
    return { detail: "", canManage: true, label: "No matching memory" };
  }
  if (resultText.startsWith("Memory unchanged:")) {
    return {
      detail: "",
      canManage: true,
      label: forgetting ? translate("assistantUi.alreadyForgotten") : translate("assistantUi.alreadyRemembered"),
    };
  }
  const label = forgetting
    ? translate("assistantUi.couldnTForgetThisMemory")
    : translate("assistantUi.couldnTSaveThisMemory");
  if (resultText.startsWith("Error: Memory is full.")) {
    return {
      label,
      detail: translate("assistantUi.yourMemoryIsFullRemoveA"),
      canManage: true,
    };
  }
  if (resultText.startsWith("Error: Memory changed.")) {
    return {
      label,
      detail: translate("assistantUi.yourSavedMemoriesChangedTryAgain"),
      canManage: true,
    };
  }
  if (resultText === "Error: Memory is unavailable for this chat.") {
    return { ...idle, label, detail: translate("assistantUi.memoryIsnTAvailableInThis") };
  }
  if (
    resultText === "Error: Choose personal or the current project memory." ||
    resultText === "Error: Project is unavailable."
  ) {
    return {
      ...idle,
      label,
      detail: "Open a chat in the relevant project to remember this there.",
    };
  }
  return { ...idle, label, detail: translate("assistantUi.nothingWasChangedTryAgain") };
}
