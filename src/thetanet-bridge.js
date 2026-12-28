// Runs on ThetaNet pages. ThetaTema posts its theme here; only the same page can send it,
// and the theme is stored in extension storage in this browser.
(() => {
  window.addEventListener("message", async (event) => {
    if (event.source !== window || event.origin !== location.origin) return;
    const message = event.data;
    if (message?.source !== "thetanet" || message.type !== "thetatema:apply") return;
    try {
      const theme = ThetaTemaValidate.check(message.theme);
      await chrome.storage.local.set({ theme, enabled: true });
      window.postMessage({ source: "thetanet-extension", type: "thetatema:saved", name: theme.name }, location.origin);
    } catch {
      // No answer is sent for an invalid theme; ThetaTema then tells the user the extension did not respond.
    }
  });
})();
