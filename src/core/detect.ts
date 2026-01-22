type Reason = "mutation" | "hashchange" | "click" | "keydown";

export function installChangeDetection(onChange: (reason: Reason) => void) {
  // DOM re-renders (Azure Portal SPA)
  const mo = new MutationObserver(() => onChange("mutation"));
  mo.observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  // URL hash navigation inside portal
  window.addEventListener("hashchange", () => onChange("hashchange"));

  // Optional "interaction" triggers (cheap and helps catch non-DOM signals)
  window.addEventListener("click", () => onChange("click"), true);
  window.addEventListener("keydown", () => onChange("keydown"), true);

  return () => {
    mo.disconnect();
    window.removeEventListener("hashchange", () => onChange("hashchange"));
    window.removeEventListener("click", () => onChange("click"), true);
    window.removeEventListener("keydown", () => onChange("keydown"), true);
  };
}
