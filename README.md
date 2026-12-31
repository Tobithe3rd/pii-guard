# PII Guard

A Chrome extension (Manifest V3) that will warn you about personal data in your
prompts before you send them.

**Status:** early. On https://claude.ai it reads the prompt box and shows a character
count in a grey badge. It does not detect anything yet. The text is never logged,
stored or sent, and the extension requests no extra permissions.

If the badge says "no prompt box" while one is visible, Claude.ai's markup has
probably changed: update the selectors in `src/composer.ts`.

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
