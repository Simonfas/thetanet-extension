// Keep extension styles outside the DOM that Theta hydrates on startup.
(() => {
  const sheet = new CSSStyleSheet();
  let pinned = false;
  let previousDark = false;
  const system = matchMedia("(prefers-color-scheme: dark)");
  function syncMode(fallback) {
    const root = document.documentElement;
    if (!root) return;
    let dark = fallback;
    if (pinned) dark = true;
    else {
      try {
        const choice = localStorage.getItem("theta-theme");
        if (choice === "system") dark = system.matches;
        if (choice === "dark" || choice === "light") dark = choice === "dark";
      } catch { /* Respect Theta's class if storage is unavailable. */ }
    }
    if (typeof dark === "boolean" && root.classList.contains("dark") !== dark)
      root.classList.toggle("dark", dark);
  }

  const sync = () => syncMode();
  const observer = new MutationObserver(sync);
  function attach() {
    observer.disconnect();
    if (!document.documentElement) return;
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    sync();
  }
  new MutationObserver(attach).observe(document, { childList: true });
  attach();
  system.addEventListener("change", sync);
  window.addEventListener("storage", event => {
    if (event.key === "theta-theme") sync();
  });
  window.addEventListener("pageshow", sync);

  function apply({ theme, enabled, keepDark }) {
    const wasPinned = pinned;
    pinned = keepDark === true;
    if (!wasPinned && pinned) previousDark = document.documentElement.classList.contains("dark");
    syncMode(wasPinned && !pinned ? previousDark : undefined);
    sheet.replaceSync(theme && enabled !== false
      ? ThetaTemaValidate.css(ThetaTemaValidate.check(theme)) : "");
    if (!document.adoptedStyleSheets.includes(sheet)) document.adoptedStyleSheets.push(sheet);
  }

  const read = () => chrome.storage.local.get(["theme", "enabled", "keepDark"]).then(apply).catch(() => sheet.replaceSync(""));

  read();
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && (changes.theme || changes.enabled || changes.keepDark)) read();
  });
})();
