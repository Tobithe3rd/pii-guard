# PII Guard

[![CI](https://github.com/Tobithe3rd/pii-guard/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Tobithe3rd/pii-guard/actions/workflows/ci.yml)

A Chrome extension that warns you about personal data in your
[Claude](https://claude.ai) prompts before you send them.

As you type or paste, it checks the prompt box for things like email addresses, card
numbers and API keys. If it finds any, it shows a notice above the prompt box, such as
"This prompt contains 1 card and 1 email. Remove before sending?" You decide what to do.

<!-- Screenshot placeholder. Use fake data only, and crop out your account name and
     chat history. Save it as docs/screenshot.png, then replace the line below with:
     ![PII Guard warning above the Claude prompt box](docs/screenshot.png) -->
*Screenshot coming soon.*

This is an early, independent project. It is not affiliated with or endorsed by
Anthropic.

## Privacy

- **Detection runs locally**, in your browser tab.
- **Nothing is stored or sent.** The extension makes no network requests, and does not
  log or save your text. Warnings show types and counts, never the values found.
- **It warns but never blocks.** Sending works as usual, and anything you leave in the
  prompt goes to Claude when you send it.
- **Minimal access.** It runs only on `https://claude.ai/*` and requests no other
  permissions. To do its job, it reads the text in the prompt box there.

**It does not catch all personal data.** A grey badge means that no known pattern
matched, not that the prompt is safe to send.

## What it detects

| Badge | Type | What counts |
| --- | --- | --- |
| Yellow (personal) | Email addresses | Common formats |
| Yellow (personal) | Nigerian mobile numbers | Starting 070, 071, 080, 081, 090 or 091, or the same with +234. Spaces and hyphens are fine |
| Red (sensitive) | Payment cards | Known card prefix and length, and a valid Luhn checksum |
| Red (sensitive) | BVN and NIN | 11 digits with a nearby label, such as "BVN" or "NIN" |
| Red (sensitive) | API keys | Known prefixes: OpenAI, Anthropic, AWS, Google, GitHub, GitLab, Slack, Stripe, Paystack, Flutterwave, npm, Hugging Face, SendGrid |

The badge at the bottom right of the page is grey when nothing is found. Dismissing the
notice hides it until a new type of data appears or the prompt box is cleared. The badge
keeps showing the result.

## Install

You need [Node.js](https://nodejs.org) 22.18 or later. The extension is not on the
Chrome Web Store, so you build it and load it yourself.

1. Download or clone this repository, open a terminal in its folder, and run:

   ```sh
   npm install
   npm run build
   ```

2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the folder that contains `manifest.json`.
4. Open or refresh https://claude.ai. A grey "PII Guard" badge appears at the bottom
   right.

To try it, type `a@example.com` in the prompt box without sending it.

## Test

```sh
npm test
```

The tests cover detection. The badge and notice need checking by hand in the browser.

## Known limits

- It does not detect names, home addresses, dates of birth, passwords, bank account
  numbers, landlines, or phone numbers from other countries.
- A BVN or NIN without a nearby label is not flagged.
- It can flag harmless text that happens to look like personal data.
- It checks only the main prompt box, not attached files, images or edits to messages
  you have already sent.
- Results appear about 0.3 seconds after you stop typing, so a prompt sent straight away
  may go before the warning appears.
- If there is no room above the prompt box, only the badge shows the result.
- A dismissal can carry over if you switch straight to a chat with a saved draft.
- It depends on Claude.ai's page structure, which can change. If the badge says "no
  prompt box" while one is visible, `src/composer.ts` needs updating.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Please use fake data only.

## License

[MIT](LICENSE)
