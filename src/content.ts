import { isComposerEmpty, readComposerText } from "./composer";
import { detect, summarize, type PiiType } from "./detect";
import { hideNotice, onDismiss, showNotice } from "./notice";

const DEBOUNCE_MS = 300;

const COLOURS = {
  none: { background: "#6b7280", color: "#fff" },
  yellow: { background: "#facc15", color: "#000" },
  red: { background: "#b91c1c", color: "#fff" },
};

const badge = document.createElement("div");
badge.id = "pii-guard-badge";
badge.textContent = "PII Guard";
badge.style.cssText = `
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 2147483647;
  padding: 4px 8px;
  border-radius: 6px;
  font: 12px/1.4 system-ui, sans-serif;
  pointer-events: none;
`;
// On <html>, not <body>, so the page's own re-renders don't remove it.
document.documentElement.append(badge);

let present = new Set<PiiType>();
// Types already dismissed for this prompt. Forgotten when the composer is cleared.
const dismissed = new Set<PiiType>();

onDismiss(() => {
  for (const type of present) dismissed.add(type);
  hideNotice();
});

// Privacy: the prompt text must never be logged, stored or sent.
function refresh(): void {
  timer = undefined;
  const text = readComposerText();
  const matches = detect(text ?? "");
  const { level, label, list } = summarize(matches);
  Object.assign(badge.style, COLOURS[level]);
  badge.textContent =
    text === null ? "PII Guard: no prompt box" : label ? `PII Guard: ${label}` : "PII Guard";

  present = new Set(matches.map((m) => m.type));
  if ([...present].some((type) => !dismissed.has(type))) {
    showNotice(`This prompt contains ${list}. Remove before sending?`, COLOURS[level]);
  } else {
    hideNotice();
  }
}

let timer: number | undefined;

// Typing: wait for a pause.
document.addEventListener(
  "input",
  () => {
    clearTimeout(timer);
    timer = window.setTimeout(refresh, DEBOUNCE_MS);
  },
  { capture: true, passive: true },
);

// Editor-handled pastes, sending, chat switches and re-renders may not fire
// "input", so watch the DOM too. This doesn't restart a pending timer, or a
// streaming reply would postpone the refresh until it finished.
new MutationObserver(() => {
  // Handled at once: after sending, the next prompt may be under way before the
  // debounced refresh runs, and would inherit this one's notice or dismissal.
  if (isComposerEmpty()) {
    dismissed.clear();
    hideNotice();
  }
  timer ??= window.setTimeout(refresh, DEBOUNCE_MS);
}).observe(document.body, { childList: true, characterData: true, subtree: true });

refresh();
