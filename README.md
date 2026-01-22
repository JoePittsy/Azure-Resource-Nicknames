# Azure Resource Nicknames

Add friendly, human-readable nicknames to Azure resources directly in the Azure Portal.

This extension overlays display-only names in the portal UI so you can recognise resources at a glance, without renaming anything in Azure itself.

## What it does

- Shows a friendly nickname next to Azure resource names
- Works in the Azure Portal (`portal.azure.com`)
- Nicknames are stored locally in your browser
- Does **not** modify Azure resources or your subscription

## What it does not do

- It does not rename Azure resources
- It does not sync data to Azure or third-party services
- It does not require any Azure permissions

## Supported browsers

- Firefox
- Microsoft Edge (Chromium)

Built using the WebExtensions API and Manifest V3.

## Development

This project uses [WXT](https://wxt.dev) for cross-browser extension development.

```bash
pnpm install
pnpm dev
```

## Building (Firefox)

Build the zip with:

```bash
pnpm i
pnpm zip:firefox
```

Then unzip the built zip and add the following to the manifest.json:

```json
  "browser_specific_settings": {
    "gecko": {
      "id": "@azure-resource-nicknames",
      "data_collection_permissions": {
        "required": ["none"]
      }
    }
  }
```

Then re-zip
