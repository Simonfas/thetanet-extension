// Runs on app.theta.dk. Applies the saved theme as one style element; nothing leaves the browser.
(() => {
  const styleId = "thetanet-tema";

  function apply({ theme, enabled }) {
    let style = document.getElementById(styleId);
    if (!theme || enabled === false) {
      style?.remove();
      return;
    }
    if (!style) {
      style = document.createElement("style");
      style.id = styleId;
      (document.head || document.documentElement).appendChild(style);
    }
    style.textContent = ThetaTemaValidate.css(ThetaTemaValidate.check(theme));
  }

  const read = () => chrome.storage.local.get(["theme", "enabled"]).then(apply).catch(() => {});

  read();
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && (changes.theme || changes.enabled)) read();
  });
})();
