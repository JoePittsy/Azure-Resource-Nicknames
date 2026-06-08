import { loadNicknames, saveNickname } from "./storage";
import { getCurrentResourceId } from "./resourceId";
import { renderNicknameChip } from "../ui/chip";
import { canonicalizeResourceId } from "./canonicalizeResourceId";

export type Context = {
  loadNicknames: () => Promise<Record<string, string>>;
  saveNickname: (resourceId: string, nickname: string) => Promise<void>;
  getCurrentResourceId: () => string | null;
  canonicalizeResourceId: (resourceId: string) => string;
  renderNicknameChip: (opts: {
    anchorEl: HTMLElement;
    resourceId: string;
    nickname?: string;
    editable?: boolean;
    onSaved?: () => void;
    saveNickname?: (resourceId: string, nickname: string) => Promise<void>;
  }) => void;
};

export function createContext(): Context {
  return {
    loadNicknames,
    saveNickname,
    getCurrentResourceId,
    canonicalizeResourceId,
    renderNicknameChip,
  };
}
