import { defineConfig } from "wxt";

export default defineConfig({
  manifest: {
    name: "Azure Resource Nicknames",
    description:
      "A browser extension that allows users to assign and manage custom nicknames for their Azure resources in the Azure Portal.",
    version: "1.0.0",
    host_permissions: [
      "https://portal.azure.com/*",
      "https://*.reactblade.portal.azure.net/*",
    ],
    permissions: ["storage"],
  },
});
