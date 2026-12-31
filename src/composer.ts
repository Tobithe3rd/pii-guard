// Everything that depends on Claude.ai's markup lives in this file.
// Tried in order; the first match wins.
const COMPOSER_SELECTORS = [
  '[data-testid="chat-input"][contenteditable="true"]',
  '.ProseMirror[contenteditable="true"]',
  '[role="textbox"][contenteditable="true"]',
];

/** The composer's current text, or null if there is no composer on the page. */
export function readComposerText(): string | null {
  // Looked up on every read, so a re-rendered composer is never stale.
  for (const selector of COMPOSER_SELECTORS) {
    const composer = document.querySelector<HTMLElement>(selector);
    if (composer) return textOf(composer);
  }
  return null;
}

// One line per top-level block. innerText on the whole composer would put a
// blank line between paragraphs and report a newline for an empty composer.
function textOf(composer: HTMLElement): string {
  const blocks = [...composer.children] as HTMLElement[];
  if (blocks.length === 0) return composer.innerText;
  return blocks.map((block) => block.innerText.replace(/\n$/, "")).join("\n");
}
