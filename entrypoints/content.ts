import { createRunner } from "../src/core/runner";
import { installChangeDetection } from "../src/core/detect";
import { createContext } from "../src/core/context";
import { strategies } from "../src/strategies";
import { ensureGlobalStyles } from "@/src/core/globalStyles";

export default defineContentScript({
  matches: [
    "https://portal.azure.com/*",
    "https://*.reactblade.portal.azure.net/*",
  ],
  allFrames: true,
  main() {
    ensureGlobalStyles();

    // Default: enabled (no persistence)
    document.documentElement.classList.remove("azn-disabled");

    // Avoid double-registering (dev reload / multi-init)
    if (!(globalThis as any).__aznMsgListenerAdded) {
      (globalThis as any).__aznMsgListenerAdded = true;

      browser.runtime.onMessage.addListener((msg) => {
        if (msg?.type === "azn:setEnabled") {
          document.documentElement.classList.toggle(
            "azn-disabled",
            !msg.enabled,
          );
        }
        return false; // explicit sync handler
      });
    }

    console.log(
      "[azn] running in",
      location.origin,
      window.top === window ? "top" : "iframe",
    );

    const ctx = createContext();
    const runner = createRunner({ strategies, ctx });

    // Initial run
    runner.schedule("init");

    // Re-run on SPA changes
    installChangeDetection((reason) => runner.schedule(reason));

    console.log("[azn] loaded");
  },
});
