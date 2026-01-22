import { defineConfig } from "wxt";

// See https://wxt.dev/api/config.html
export default defineConfig({
  manifest: {
    host_permissions: [
      "https://portal.azure.com/*",
      "https://*.reactblade.portal.azure.net/*",
    ],
    permissions: ["storage"],
  },
});
