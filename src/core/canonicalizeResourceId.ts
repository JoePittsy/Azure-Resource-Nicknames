const ARM_GUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type CanonicalOpts = {
  // Collapse /providers/microsoft.web/sites/<name>/... to the parent site ID
  collapseMicrosoftWebSites?: boolean;
};

function extractArmIdFromPortalUrl(input: string): string {
  const raw = (input ?? "").trim();
  if (!raw) return "";

  // If it's a portal URL, ARM path may be in the hash
  // e.g. https://portal.azure.com/#resource/subscriptions/...
  const hashIdx = raw.indexOf("#");
  if (hashIdx !== -1) {
    const hash = raw.slice(hashIdx + 1); // everything after '#'
    // Find the start of an ARM ID inside the hash
    const m = hash.match(
      /(?:^|\/)(subscriptions\/[0-9a-f-]{36}\/resourceGroups\/[^\/]+\/providers\/.+)$/i,
    );
    if (m?.[1]) return "/" + m[1];
  }

  return raw;
}

export function canonicalizeResourceId(
  input: string,
  opts: CanonicalOpts = { collapseMicrosoftWebSites: true },
): string {
  // ✅ pull ARM id out of portal hash routes if needed
  const extracted = extractArmIdFromPortalUrl(input);
  const raw = (extracted ?? "").trim();
  if (!raw) return "";

  // strip query/hash + trailing slashes (now safe because hash has been handled)
  const clean = raw.split(/[?#]/, 1)[0].replace(/\/+$/, "");

  const segs = clean.split("/").filter(Boolean);
  if (segs.length < 6) return clean.toLowerCase();

  const s0 = segs[0]?.toLowerCase();
  const s2 = segs[2]?.toLowerCase();
  const s4 = segs[4]?.toLowerCase();
  if (s0 !== "subscriptions" || s2 !== "resourcegroups" || s4 !== "providers") {
    return clean.toLowerCase();
  }

  const sub = segs[1];
  if (!ARM_GUID_RE.test(sub)) return clean.toLowerCase();

  const rg = segs[3];
  const provider = (segs[5] ?? "").toLowerCase();
  const rest = segs.slice(6);

  const pairs: Array<{ type: string; name: string }> = [];
  for (let i = 0; i + 1 < rest.length; i += 2) {
    pairs.push({ type: rest[i].toLowerCase(), name: rest[i + 1] });
  }

  if (opts.collapseMicrosoftWebSites && provider === "microsoft.web") {
    const first = pairs[0];
    if (first?.type === "sites" && first?.name) {
      return (
        `/subscriptions/${sub.toLowerCase()}` +
        `/resourcegroups/${rg.toLowerCase()}` +
        `/providers/${provider}` +
        `/sites/${first.name.toLowerCase()}`
      );
    }
  }

  const base =
    `/subscriptions/${sub.toLowerCase()}` +
    `/resourcegroups/${rg.toLowerCase()}` +
    `/providers/${provider}`;

  const chain = pairs.map((p) => `/${p.type}/${p.name.toLowerCase()}`).join("");

  return (base + chain).toLowerCase();
}
