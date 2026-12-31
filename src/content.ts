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
  background: #6b7280;
  color: #fff;
  font: 12px/1.4 system-ui, sans-serif;
  pointer-events: none;
`;
// On <html>, not <body>, so the page's own re-renders don't remove it.
document.documentElement.append(badge);
