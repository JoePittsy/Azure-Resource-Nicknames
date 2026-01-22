import type { Strategy } from "../core/runner";
import { reconcileNicknameRender } from "./reconcile";

export const resourceGroupLinksStrategy: Strategy = {
  id: "resource-group-links",
  async run({ ctx, nicknames }) {
    const visibleElements = [
      ...document.querySelectorAll<HTMLAnchorElement>(
        "a.ext-hubs-browse-resource-link",
      ),
    ];

    for (const el of visibleElements) {
      const rid = el.href;
      if (!rid) continue;
      const nickname = nicknames[ctx.canonicalizeResourceId(rid)] ?? "";
      const desiredLabel = nickname.trim() ? nickname.trim() : "";
      const result = reconcileNicknameRender({
        anchorEl: el,
        desiredLabel,
      });
      if (result.action === "skip") continue;
      ctx.renderNicknameChip({
        anchorEl: el,
        resourceId: rid,
        nickname,
      });
    }
  },
};
