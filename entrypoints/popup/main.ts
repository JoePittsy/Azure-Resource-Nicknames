import "./style.css";

import { loadNicknames, saveNickname } from "../../src/core/storage";

type Row = { resourceId: string; nickname: string };

async function setEnabledAllTabs(enabled: boolean) {
  const tabs = await browser.tabs.query({});
  for (const tab of tabs) {
    if (!tab.id || !tab.url) continue;
    if (!tab.url.includes("portal.azure.com")) continue;

    browser.tabs
      .sendMessage(tab.id, {
        type: "azn:setEnabled",
        enabled,
      })
      .catch(() => {
        // tab may not have content script (ignore)
      });
  }
}

const state = {
  enabled: true,
};

const toggleBtn = el("button", {
  class: "toggleBtn",
  onclick: async () => {
    state.enabled = !state.enabled;
    toggleBtn.disabled = true;
    await setEnabledAllTabs(state.enabled);
    updateToggle();
    toggleBtn.disabled = false;
  },
});

function updateToggle() {
  toggleBtn.textContent = state.enabled
    ? "Nicknames enabled"
    : "Nicknames disabled";

  toggleBtn.classList.toggle("off", !state.enabled);
}

updateToggle();

function getSubscriptionId(resourceId: string): string {
  const parts = resourceId.split("/").filter(Boolean);
  const i = parts.findIndex((p) => p.toLowerCase() === "subscriptions");
  return i !== -1 && parts[i + 1] ? parts[i + 1] : "unknown";
}

type Group = { subscriptionId: string; rows: Row[] };

function groupBySubscription(rows: Row[]): Group[] {
  const map = new Map<string, Row[]>();
  for (const r of rows) {
    const sub = getSubscriptionId(r.resourceId);
    const list = map.get(sub) ?? [];
    list.push(r);
    map.set(sub, list);
  }

  // Sort within groups
  for (const [, list] of map) {
    list.sort((a, b) => a.resourceId.localeCompare(b.resourceId));
  }

  // Sort groups
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([subscriptionId, rows]) => ({ subscriptionId, rows }));
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, any> = {},
  children: Array<Node | string> = [],
) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else if (k === "value") (node as any).value = v;
    else if (k.startsWith("on") && typeof v === "function") {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else {
      node.setAttribute(k, String(v));
    }
  }
  for (const c of children)
    node.append(typeof c === "string" ? document.createTextNode(c) : c);
  return node;
}

function sortRows(map: Record<string, string>): Row[] {
  return Object.entries(map)
    .map(([resourceId, nickname]) => ({ resourceId, nickname }))
    .sort((a, b) => a.resourceId.localeCompare(b.resourceId));
}

function shortId(id: string) {
  const parts = id.split("/").filter(Boolean);
  const tail = parts.slice(-4).join("/");
  return parts.length > 6 ? `…/${tail}` : id;
}

function resourceNameFromId(id: string) {
  const parts = id.split("/").filter(Boolean);
  return parts.length ? parts[parts.length - 1] : id;
}

async function main() {
  const root = document.getElementById("app")!;
  root.replaceChildren();

  const state = {
    rows: [] as Row[],
    filter: "",
  };

  const header = el("div", { class: "hdr" }, [
    el("div", { class: "title", text: "Azure Resource Nicknames" }),
    el("div", {
      class: "subtitle",
      text: "Edit nicknames (Enter to save, Esc to revert)",
    }),
  ]);

  const search = el("input", {
    class: "search",
    placeholder: "Search…",
    oninput: (e: Event) => {
      state.filter = (e.target as HTMLInputElement).value.trim().toLowerCase();
      renderList();
    },
  }) as HTMLInputElement;

  const list = el("div", { class: "list" });
  const empty = el("div", { class: "empty", text: "No nicknames yet." });

  root.append(header, toggleBtn, search, list);
  async function refresh() {
    const map = await loadNicknames();
    state.rows = sortRows(map);
    renderList();
  }

  function renderGroup(subscriptionId: string, rows: Row[]) {
    const details = el("details", { class: "group", open: true });
    const summary = el("summary", { class: "groupHdr" }, [
      el("span", {
        class: "groupTitle",
        text: `Subscription ${subscriptionId}`,
      }),
      el("span", { class: "groupCount", text: String(rows.length) }),
    ]);

    const body = el("div", { class: "groupBody" });
    for (const r of rows) body.append(renderRow(r));

    details.append(summary, body);
    return details;
  }

  function renderList() {
    list.replaceChildren();

    const filtered = state.filter
      ? state.rows.filter(
          (r) =>
            r.resourceId.toLowerCase().includes(state.filter) ||
            r.nickname.toLowerCase().includes(state.filter),
        )
      : state.rows;

    if (filtered.length === 0) {
      list.append(empty);
      return;
    }

    const groups = groupBySubscription(filtered);

    for (const g of groups) {
      list.append(renderGroup(g.subscriptionId, g.rows));
    }
  }

  function renderRow(row: Row) {
    const id = row.resourceId;
    const original = row.nickname;

    const name = resourceNameFromId(id);
    const subtitleText = shortId(id);

    const title = el("input", {
      class: "titleInput",
      value: original,
      placeholder: "(unnamed)",
    }) as HTMLInputElement;

    const subtitle = el("div", {
      class: "subtitleRow",
      text: `${name} • ${subtitleText}`,
      title: id,
    });

    const delBtn = el("button", {
      class: "iconBtn iconDanger",
      title: "Delete nickname",
      onclick: async (e: Event) => {
        e.preventDefault();
        delBtn.disabled = true;
        const doDelete = confirm(
          `Delete nickname for resource?\n\n${id}\n\nThis action cannot be undone.`,
        );
        if (!doDelete) {
          delBtn.disabled = false;
          return;
        }
        try {
          await saveNickname(id, "");
          await refresh();
        } finally {
          delBtn.disabled = false;
        }
      },
      text: "🗑",
    }) as HTMLButtonElement;

    async function commitIfChanged() {
      const next = title.value.trim();
      const prev = (original || "").trim();
      if (next === prev) return;
      await saveNickname(id, next);
      await refresh();
    }

    title.addEventListener("keydown", async (e) => {
      if (e.key === "Enter") {
        await commitIfChanged();
        title.blur();
      }
      if (e.key === "Escape") {
        title.value = original;
        title.blur();
      }
    });

    title.addEventListener("blur", () => {
      // fire-and-forget to keep blur snappy
      void commitIfChanged();
    });

    const actions = el("div", { class: "rowActions" }, [delBtn]);

    return el("div", { class: "rowCompact" }, [
      el("div", { class: "rowMain" }, [title, subtitle]),
      actions,
    ]);
  }

  await refresh();
}

main().catch((e) => console.error("[azn popup] error", e));
