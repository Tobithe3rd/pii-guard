// Everything that depends on Claude.ai's markup lives in this file.
// Tried in order; the first match wins.
const COMPOSER_SELECTORS = [
  '[data-testid="chat-input"][contenteditable="true"]',
  '.ProseMirror[contenteditable="true"]',
  '[role="textbox"][contenteditable="true"]',
];

// Looked up on every use, so a re-rendered composer is never stale.
function findComposer(): HTMLElement | null {
  for (const selector of COMPOSER_SELECTORS) {
    const composer = document.querySelector<HTMLElement>(selector);
    if (composer) return composer;
  }
  return null;
}

/** The composer's current text, or null if there is no composer on the page. */
export function readComposerText(): string | null {
  const composer = findComposer();
  return composer && textOf(composer);
}

/** Cheap enough to call on every DOM change: unlike innerText, needs no layout. */
export function isComposerEmpty(): boolean {
  return findComposer()?.textContent?.trim() === "";
}

/**
 * The visible box around the composer, including attachments and buttons: the
 * nearest rounded ancestor that contains a button. Falls back to the composer.
 */
export function findComposerBox(): HTMLElement | null {
  const composer = findComposer();
  if (!composer) return null;
  const maxHeight = composer.offsetHeight + 400; // beyond this it's a page panel
  for (let el = composer.parentElement; el && el !== document.body; el = el.parentElement) {
    if (el.offsetHeight > maxHeight) break;
    if (el.querySelector("button") && parseFloat(getComputedStyle(el).borderTopLeftRadius) > 0) {
      return el;
    }
  }
  return composer;
}

// One line per top-level block. innerText on the whole composer would put a
// blank line between paragraphs and report a newline for an empty composer.
function textOf(composer: HTMLElement): string {
  const blocks = [...composer.children] as HTMLElement[];
  if (blocks.length === 0) return composer.innerText;
  return blocks.map((block) => block.innerText.replace(/\n$/, "")).join("\n");
}
