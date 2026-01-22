const GLOBAL_STYLE_ID = "azn-global-style";

function ensureGlobalStyles() {
  if (document.getElementById(GLOBAL_STYLE_ID)) return;

  const style = document.createElement("style");
  style.id = GLOBAL_STYLE_ID;
  style.textContent = `
    .azn-disabled .azn-chip {
      display: none !important;
    }
  `;
  document.head.appendChild(style);
}
export { ensureGlobalStyles };
