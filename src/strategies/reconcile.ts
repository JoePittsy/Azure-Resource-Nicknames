export type ReconcileResult =
  | { action: "skip"; reason: "editing" | "match" }
  | { action: "render"; reason: "missing" | "mismatch" };

export function reconcileNicknameRender(opts: {
  anchorEl: HTMLElement;
  desiredLabel: string;
}): ReconcileResult {
  const { anchorEl, desiredLabel } = opts;

  if (anchorEl.querySelector(".azn-input")) {
    return { action: "skip", reason: "editing" };
  }

  const existingChip =
    anchorEl.querySelector<HTMLElement>(":scope > .azn-chip");

  if (!existingChip) {
    return { action: "render", reason: "missing" };
  }

  const existingLabelEl =
    existingChip.querySelector<HTMLElement>(".azn-label") ??
    existingChip.querySelector<HTMLElement>("span");

  const existingLabel = (existingLabelEl?.textContent || "").trim();

  if (existingLabel === desiredLabel) {
    return { action: "skip", reason: "match" };
  }

  existingChip.remove();
  return { action: "render", reason: "mismatch" };
}
