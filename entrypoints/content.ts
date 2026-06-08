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

    document.documentElement.classList.remove("azn-disabled");

    if (!(globalThis as any).__aznMsgListenerAdded) {
      (globalThis as any).__aznMsgListenerAdded = true;

      browser.runtime.onMessage.addListener((msg) => {
        if (msg?.type === "azn:setEnabled") {
          document.documentElement.classList.toggle(
            "azn-disabled",
            !msg.enabled,
          );
        }
        return false;
      });
    }

    console.log(
      "[azn] running in",
      location.origin,
      window.top === window ? "top" : "iframe",
    );

    const ctx = createContext();
    const runner = createRunner({ strategies, ctx });

    runner.schedule("init");
    installChangeDetection((reason) => runner.schedule(reason));

    console.log("[azn] loaded");
  },
});
