const STYLE_ID = "azn-style";

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) return;

  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .azn-chip {
      display: inline-flex;
      align-items: baseline;
      vertical-align: baseline;
      gap: 6px;
      font: inherit;
      color: inherit;
      letter-spacing: inherit;
    }
      
    .azn-chip,
    .azn-chip * {
      line-height: inherit;
    }
    .azn-chip::after {
      content: " | ";
      opacity: 0.6;
      margin-right: 6px;
    }


    .azn-label--empty {
      opacity: 0.75;
      font-style: italic;
      visibility: collapse;
    }

    .azn-edit {
      cursor: pointer;
      opacity: 0.75;
      user-select: none;
    }
    .azn-edit:hover { opacity: 1; }

    .azn-input {
      font-size: 12px;
      line-height: 16px;
      padding: 2px 6px;
      border-radius: 6px;
      border: 1px solid rgba(0,0,0,0.25);
      min-width: 180px;
    }
    .azn-btn {
      font-size: 12px;
      line-height: 16px;
      padding: 2px 6px;
      border-radius: 6px;
      border: 1px solid rgba(0,0,0,0.2);
      background: rgba(255,255,255,0.8);
      cursor: pointer;
    }
    .azn-btn:hover { background: rgba(255,255,255,1); }
  `;
  document.head.appendChild(style);
}

export function renderNicknameChip(opts: {
  anchorEl: HTMLElement;
  resourceId: string;
  nickname?: string;
  editable?: boolean;
  onSaved?: () => void;
  saveNickname?: (resourceId: string, nickname: string) => Promise<void>;
}) {
  if (!opts.editable && !(opts.nickname || "").trim()) {
    return;
  }

  ensureStyles();

  const { anchorEl } = opts;

  if (anchorEl.querySelector(":scope > .azn-chip")) return;

  const chip = document.createElement("span");
  chip.className = "azn-chip";
  chip.dataset.aznChip = "1";

  const label = document.createElement("span");
  label.className = "azn-label";

  const hasNickname = Boolean((opts.nickname || "").trim());
  label.textContent = hasNickname ? String(opts.nickname).trim() : "\u00A0";

  if (!hasNickname) label.classList.add("azn-label--empty");

  const edit = document.createElement("span");
  edit.className = "azn-edit";
  edit.textContent = "✎";
  edit.title = hasNickname ? "Edit nickname" : "Add nickname";

  if (opts.editable) {
    edit.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      chip.replaceWith(
        makeEditor({
          resourceId: opts.resourceId,
          nickname: hasNickname ? String(opts.nickname).trim() : "",
          onSaved: opts?.onSaved,
          saveNickname: opts?.saveNickname,
        }),
      );
    });
  } else {
    edit.style.display = "none";
  }

  chip.appendChild(label);
  chip.appendChild(edit);

  anchorEl.prepend(chip);
  anchorEl.classList.add("azn-has-chip");
}

function makeEditor(opts: {
  resourceId: string;
  nickname: string;
  onSaved?: () => void;
  saveNickname?: (resourceId: string, nickname: string) => Promise<void>;
}) {
  const wrap = document.createElement("span");
  wrap.className = "azn-chip";
  wrap.dataset.aznChip = "1";

  const input = document.createElement("input");
  input.className = "azn-input";
  input.value = opts.nickname || "";
  input.placeholder = "Nickname…";

  const saveBtn = document.createElement("button");
  saveBtn.className = "azn-btn";
  saveBtn.textContent = "Save";

  const cancelBtn = document.createElement("button");
  cancelBtn.className = "azn-btn";
  cancelBtn.textContent = "Cancel";

  wrap.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
  });

  async function save() {
    const value = String(input.value || "").trim();
    await opts.saveNickname?.(opts.resourceId, value);
    wrap.remove();
    opts.onSaved?.();
  }

  function cancel() {
    wrap.remove();
    opts.onSaved?.();
  }

  saveBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    save();
  });

  cancelBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    cancel();
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") save();
    if (e.key === "Escape") cancel();
    e.stopPropagation();
  });

  wrap.appendChild(input);
  wrap.appendChild(saveBtn);
  wrap.appendChild(cancelBtn);

  setTimeout(() => input.focus(), 0);

  return wrap;
}
