import type { Strategy } from "../core/runner";
import { reconcileNicknameRender } from "./reconcile";

export const resourceTitleStrategy: Strategy = {
  id: "resource-title",
  async run({ ctx, nicknames }) {
    const rid = ctx.getCurrentResourceId();
    if (!rid) return;

    const nickname = nicknames[ctx.canonicalizeResourceId(rid)] ?? "";
    const desiredLabel = nickname.trim() ? nickname.trim() : "";

    // Blade header = fxs-blade-header, h2 in there
    const bladeHeaders = document.querySelectorAll(".fxs-blade-header");
    if (bladeHeaders.length === 0) return;

    for (const bladeHeader of bladeHeaders) {
      const heading = bladeHeader?.querySelector<HTMLElement>("h2");
      if (!heading || !heading.textContent?.trim()) return;

      const result = reconcileNicknameRender({
        anchorEl: heading,
        desiredLabel,
      });

      if (result.action === "skip") return;

      ctx.renderNicknameChip({
        anchorEl: heading,
        resourceId: rid,
        nickname, // can be empty => renderer will show "Add nickname"
        editable: true, // title-only editing
        onSaved: () => {
          // Force a rerun signal (any tiny mutation works)
          heading.dataset.aznPing = String(Date.now());
        },
        saveNickname: ctx.saveNickname,
      });
    }
  },
};
