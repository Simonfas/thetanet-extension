(() => {
  // Theta owns the conversation ID and its router. Use only its full-view action.
  const fullView = new Set(["Åbn i fuld visning", "Open in full view", "Tamakkiisumik ammaruk"]);
  let pending = false;
  document.addEventListener("click", event => {
    if (!event.isTrusted || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const row = event.target.closest?.("[data-conversation-list] > div > button");
    const panel = row?.closest(".absolute.top-full");
    if (!panel?.querySelector('a[href="/beskeder"]') ||
        !panel.querySelector('a[href="/beskeder/ny"]')) return;
    const toggle = row.parentElement.querySelector(':scope > [data-conversation-menu] button[aria-haspopup="menu"]');
    if (!toggle?.id || toggle.disabled) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (pending) return;
    pending = true;
    const observer = new MutationObserver(check);
    const timer = setTimeout(() => finish(null), 450);
    function finish(action) {
      observer.disconnect();
      clearTimeout(timer);
      pending = false;
      if (!row.isConnected) return;
      if (action) return action.click();
      // Fall back to the original click if Theta changes its menu.
      if (toggle.getAttribute("aria-expanded") === "true") toggle.click();
      row.click();
    }
    function check() {
      if (!row.isConnected) return finish(null);
      const menu = document.getElementById(toggle.getAttribute("aria-controls") || "");
      if (menu?.getAttribute("role") !== "menu" ||
          menu.getAttribute("aria-labelledby") !== toggle.id) return;
      const action = [...menu.querySelectorAll('[role="menuitem"]:not(:disabled):not([aria-disabled="true"])')]
        .find(item => fullView.has(item.textContent.trim()));
      if (action) finish(action);
    }
    observer.observe(document.body, {subtree:true, childList:true, attributes:true, attributeFilter:["aria-controls"]});
    if (toggle.getAttribute("aria-expanded") !== "true") toggle.click();
    check();
  }, true);
})();
