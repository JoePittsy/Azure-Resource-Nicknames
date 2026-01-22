export function normalizeResourceId(
  id: string | null | undefined,
): string | null {
  if (!id) return null;
  return decodeURIComponent(id).trim().toLowerCase();
}

export function getCurrentResourceId(): string | null {
  // Typical:
  // https://portal.azure.com/#@tenant/resource/subscriptions/.../resourceGroups/.../providers/.../type/name/overview
  const hash = window.location.hash || "";
  const lower = hash.toLowerCase();
  const idx = lower.indexOf("/resource/");
  if (idx === -1) return null;

  const after = hash.slice(idx + "/resource/".length);

  // resourceId should start with "subscriptions/..."
  if (!after.toLowerCase().startsWith("subscriptions/")) return null;

  // Cut off blade suffixes (heuristic)
  const stopTokens = [
    "/overview",
    "/browse",
    "/quickstart",
    "/settings",
    "/blade",
    "?",
  ];
  let cut = after.length;
  for (const t of stopTokens) {
    const j = after.toLowerCase().indexOf(t);
    if (j !== -1) cut = Math.min(cut, j);
  }

  return normalizeResourceId("/" + after.slice(0, cut));
}

export function getResourceIdFromHref(href: string): string | null {
  if (!href) return null;
  const lower = href.toLowerCase();
  const idx = lower.indexOf("/resource/");
  if (idx === -1) return null;

  const after = href.slice(idx + "/resource/".length);
  if (!after.toLowerCase().startsWith("subscriptions/")) return null;

  const stopTokens = [
    "/overview",
    "/browse",
    "/quickstart",
    "/settings",
    "/blade",
    "?",
  ];
  let cut = after.length;
  for (const t of stopTokens) {
    const j = after.toLowerCase().indexOf(t);
    if (j !== -1) cut = Math.min(cut, j);
  }

  return normalizeResourceId("/" + after.slice(0, cut));
}
