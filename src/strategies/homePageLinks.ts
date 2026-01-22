import type { Strategy } from "../core/runner";
import { reconcileNicknameRender } from "./reconcile";

export const homePageLinksStrategy: Strategy = {
  id: "recent-links",
  async run({ ctx, nicknames }) {
    const visibleElements = [
      ...document.querySelectorAll<HTMLElement>("[data-resourceid]"),
    ].filter((el) => el.offsetParent !== null);

    for (const el of visibleElements) {
      const rid = el.dataset.resourceid;
      if (!rid) continue;
      const nickname = nicknames[ctx.canonicalizeResourceId(rid)] ?? "";
      const desiredLabel = nickname.trim() ? nickname.trim() : "";
      const result = reconcileNicknameRender({
        anchorEl: el.firstChild as HTMLElement,
        desiredLabel,
      });
      if (result.action === "skip") continue;
      ctx.renderNicknameChip({
        anchorEl: el.firstChild as HTMLElement,
        resourceId: rid,
        nickname,
      });
    }
  },
};
