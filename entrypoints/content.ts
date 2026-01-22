import { createRunner } from "../src/core/runner";
import { installChangeDetection } from "../src/core/detect";
import { createContext } from "../src/core/context";
import { strategies } from "../src/strategies";

export default defineContentScript({
  matches: ["https://portal.azure.com/*"],
  main() {
    const ctx = createContext();
    const runner = createRunner({ strategies, ctx });

    // Initial run
    runner.schedule("init");

    // Re-run on SPA changes
    installChangeDetection((reason) => runner.schedule(reason));

    console.log("[azn] loaded");
  },
});
