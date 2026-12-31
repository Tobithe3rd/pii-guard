import { readComposerText } from "./composer";
import { detect, summarize } from "./detect";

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

// Privacy: the prompt text must never be logged, stored or sent.
function refresh(): void {
  timer = undefined;
  const text = readComposerText();
  const { level, label } = summarize(detect(text ?? ""));
  Object.assign(badge.style, COLOURS[level]);
  badge.textContent =
    text === null ? "PII Guard: no prompt box" : label ? `PII Guard: ${label}` : "PII Guard";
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
  timer ??= window.setTimeout(refresh, DEBOUNCE_MS);
}).observe(document.body, { childList: true, characterData: true, subtree: true });

refresh();
