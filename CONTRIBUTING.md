# Contributing

Thanks for helping. Bug reports, missed formats and false positives are all useful.

## Use fake data only

Never put real personal data or working keys in issues, tests, screenshots, commits or
pull requests. They are public, and deleting them later may not remove every copy.

- **Emails:** use `example.com`, such as `a@example.com`.
- **Cards:** use published test numbers, such as `4111 1111 1111 1111`.
- **Phone numbers, BVN and NIN:** use obviously made-up digits, such as `08031234567`.
- **API keys:** build them from pieces in tests, as `test/detect.test.ts` does, so that
  secret scanners don't flag them.

To report something that was missed or wrongly flagged, describe the format and give a
fake example. Don't paste the original text.

If you post a real key by mistake, revoke it straight away.

## Making a change

1. Run `npm install`.
2. Make your change:
   - `src/detect.ts`: detection rules. No page access.
   - `src/composer.ts`: everything that depends on Claude.ai's markup.
   - `src/notice.ts` and `src/content.ts`: the notice, the badge and the wiring.
3. For detection changes, add tests for what should match and what should not.
4. Run `npm run build` and `npm test`.
5. Reload the extension in `chrome://extensions`, refresh claude.ai and try it.

## Please keep

- No network requests, and no logging or storing of prompt text.
- No extra permissions or runtime dependencies without discussing it in an issue first.
- Never block, delay or change typing or sending.
