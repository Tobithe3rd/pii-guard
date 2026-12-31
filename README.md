# PII Guard

A Chrome extension (Manifest V3) that will warn you about personal data in your
prompts before you send them.

**Status:** early. On https://claude.ai it checks the prompt box as you type and shows
what it found in a badge, for example "2 emails, 1 card". When it
finds something, a notice also appears above the prompt box. Dismissing the notice
hides it until a new type of personal data appears or the prompt box is cleared.
Nothing blocks sending.
The text is never logged, stored or sent, and the extension requests no extra
permissions.

| Badge | Meaning |
| --- | --- |
| Grey | Nothing found |
| Yellow | Personal: email addresses, Nigerian mobile numbers |
| Red | Sensitive: payment cards, labelled BVN or NIN, API keys with known prefixes |

Detection uses patterns, so it can miss things. A grey badge is not a guarantee.

If the badge says "no prompt box" while one is visible, Claude.ai's markup has
probably changed: update the selectors in `src/composer.ts`.

## Build

Requires Node.js and npm.

```sh
npm install
npm run build
```

This type-checks the code and writes `dist/content.js`.

## Test

```sh
npm test
```

Requires Node.js 22.18 or later, which runs TypeScript directly.

## Load in Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and select this folder (the one with `manifest.json`).
4. Open or refresh https://claude.ai. The badge appears at the bottom right.

After a code change, run `npm run build`, click the reload icon on the extension's
card, then refresh the claude.ai tab.
