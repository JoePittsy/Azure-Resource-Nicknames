export type ReconcileResult =
  | { action: "skip"; reason: "editing" | "match" }
  | { action: "render"; reason: "missing" | "mismatch" };

export function reconcileNicknameRender(opts: {
  anchorEl: HTMLElement;
  desiredLabel: string; // what should be shown as the label text ('' allowed)
}): ReconcileResult {
  const { anchorEl, desiredLabel } = opts;

  // If editor is present, do nothing (don't fight the user)
  if (anchorEl.querySelector(".azn-input")) {
    return { action: "skip", reason: "editing" };
  }

  const existingChip =
    anchorEl.querySelector<HTMLElement>(":scope > .azn-chip");

  // No chip: we should render
  if (!existingChip) {
    return { action: "render", reason: "missing" };
  }

  // Prefer .azn-label if present; fallback to first span
  const existingLabelEl =
    existingChip.querySelector<HTMLElement>(".azn-label") ??
    existingChip.querySelector<HTMLElement>("span");

  const existingLabel = (existingLabelEl?.textContent || "").trim();

  // Matches desired: do nothing
  if (existingLabel === desiredLabel) {
    return { action: "skip", reason: "match" };
  }

  // Mismatch: remove and re-render
  existingChip.remove();
  return { action: "render", reason: "mismatch" };
}
