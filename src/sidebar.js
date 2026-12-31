(() => {
  const keys = ["hideTips", "hideFeedback"];
  let version = 0;
  async function refresh() {
    const request = ++version;
    let values = {};
    try {
      values = await chrome.storage.local.get(keys);
    } catch {
      // Restore Theta's defaults when extension storage is unavailable.
    }
    if (request !== version) return;
    const root = document.documentElement;
    if (!root) return;
    root.toggleAttribute("data-tn-show-tips", !values.hideTips);
    root.toggleAttribute("data-tn-show-feedback", !values.hideFeedback);
  }
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && keys.some(key => key in changes)) refresh();
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) refresh();
  });
  if (document.documentElement) refresh();
  else {
    const observer = new MutationObserver(() => {
      if (!document.documentElement) return;
      observer.disconnect();
      refresh();
    });
    observer.observe(document, { childList: true });
  }
})();
