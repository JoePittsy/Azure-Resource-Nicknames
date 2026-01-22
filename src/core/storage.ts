import { storage } from "#imports"; // WXT auto-imports
import { canonicalizeResourceId } from "./canonicalizeResourceId";

const STORAGE_KEY = "aznNicknames";

export async function loadNicknames(): Promise<Record<string, string>> {
  const result = await storage.getItem<Record<string, string>>(
    `local:${STORAGE_KEY}`,
  );
  return result ?? {};
}

export async function saveNickname(
  resourceId: string,
  nickname: string,
): Promise<void> {
  const key = `local:${STORAGE_KEY}`;
  const map = (await loadNicknames()) || {};

  const norm = canonicalizeResourceId(resourceId);

  if (!nickname.trim()) {
    delete map[norm];
  } else {
    map[norm] = nickname.trim();
  }

  await storage.setItem(key, map);
}
