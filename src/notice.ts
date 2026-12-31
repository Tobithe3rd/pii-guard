import { findComposerBox } from "./composer";

const GAP = 8;

const notice = document.createElement("div");
notice.id = "pii-guard-notice";
notice.setAttribute("role", "status"); // announced politely, never takes focus
// Opaque background, so it reads the same in light and dark themes. The z-index
// is low enough to stay under Claude.ai's dialogs.
notice.style.cssText = `
  position: fixed;
  z-index: 40;
  display: none;
  box-sizing: border-box;
  align-items: center;
  gap: 12px;
  padding: 6px 8px 6px 12px;
  border-radius: 8px;
  font: 13px/1.4 system-ui, sans-serif;
`;

const message = document.createElement("span");

const dismiss = document.createElement("button");
dismiss.type = "button";
dismiss.textContent = "Dismiss";
dismiss.style.cssText = `
  flex: none;
  padding: 2px 8px;
  border: 1px solid currentColor;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
`;
// Keeps the cursor in the prompt box when the button is clicked.
dismiss.addEventListener("mousedown", (event) => event.preventDefault());

notice.append(message, dismiss);
document.documentElement.append(notice);

let box: HTMLElement | null = null;

export function onDismiss(callback: () => void): void {
  dismiss.addEventListener("click", callback);
}

export function showNotice(text: string, colours: { background: string; color: string }): void {
  if (message.textContent !== text) message.textContent = text;
  Object.assign(notice.style, colours);
  box = null; // the composer may have been replaced since the last update
  if (notice.style.display === "none") {
    notice.style.display = "flex";
    place();
  }
}

export function hideNotice(): void {
  notice.style.display = "none";
}

// Runs every frame, but only while the notice is visible: the composer moves as
// it grows, when the sidebar opens and so on, with no single event for all that.
function place(): void {
  if (notice.style.display === "none") return;
  if (!box?.isConnected) box = findComposerBox();
  const rect = box?.getBoundingClientRect();
  const height = notice.offsetHeight;
  // With no room above, stay out of the way. The badge still shows the result.
  if (rect && rect.width > 0 && rect.top >= height + GAP) {
    notice.style.left = `${rect.left}px`;
    notice.style.maxWidth = `${rect.width}px`;
    notice.style.top = `${rect.top - height - GAP}px`;
    notice.style.visibility = "visible";
  } else {
    notice.style.visibility = "hidden";
  }
  requestAnimationFrame(place);
}
