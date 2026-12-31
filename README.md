# PII Guard

A Chrome extension (Manifest V3) that will warn you about personal data in your
prompts before you send them.

**Status:** scaffold only. It shows a grey badge on https://claude.ai. It does not
detect anything yet, makes no network requests, and requests no extra permissions.

## Build

Requires Node.js and npm.

```sh
npm install
npm run build
```

This type-checks the code and writes `dist/content.js`.

## Load in Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and select this folder (the one with `manifest.json`).
4. Open or refresh https://claude.ai. The badge appears at the bottom right.

After a code change, run `npm run build`, click the reload icon on the extension's
card, then refresh the claude.ai tab.
