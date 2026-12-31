(() => {
  const cardSelector = ".bg-surface.rounded-card, article";
  const thread = ".mx-gutter.border-t.space-y-3";
  const options = { fold: false, warn: false };
  const defaultLang = chrome.i18n.getUILanguage().startsWith("en") ? "en" : "da";
  let lang = defaultLang;
  const opened = new WeakSet();
  const buttons = new WeakMap();
  const originals = new WeakMap();

  function refresh(card) {
    const button = buttons.get(card);
    if (!button || !card.contains(button)) return;
    const heading = card.querySelector(":scope > h2.sr-only, :scope > h3.sr-only");
    const total = heading || card.querySelector(":scope > a.mx-gutter.border-t");
    const count = total?.textContent.match(/\d+(?:[.,\u00a0\u202f]\d{3})*/)?.[0]
      ?? card.querySelectorAll(`:scope > ${thread} [data-bubble-of]`).length;
    const text = `${tnLanguages[lang].comments} (${count})`;
    if (!originals.has(button)) originals.set(button, button.getAttribute("aria-label"));
    if (button.dataset.tnComments !== text) button.dataset.tnComments = text;
    if (button.getAttribute("aria-label") !== text) button.setAttribute("aria-label", text);
    card.toggleAttribute("data-tn-closed", !opened.has(card));
  }

  function isComment(button) {
    if (originals.has(button)) return true;
    const label = button.getAttribute("aria-label") || button.textContent;
    return /^(kommenter|kommentér|comment)$/i.test(label.trim()) ||
      !!button.querySelector('svg path[d^="M21 15a2 2 0 0 1-2 2H7"]');
  }

  function mark(card, button, open) {
    if (open) opened.add(card);
    else opened.delete(card);
    card.toggleAttribute("data-tn-closed", !open);
    button.setAttribute("aria-expanded", String(open));
    buttons.set(card, button);
    refresh(card);
  }

  function scan(root) {
    for (const button of root.querySelectorAll("button")) {
      if (!isComment(button)) continue;
      const card = button.closest(cardSelector);
      if (card && buttons.get(card) !== button) mark(card, button, opened.has(card));
    }
  }

  // Theta reveals targeted replies itself, including grouped notifications.
  // Open the enclosing card before scrolling, once per visit and card.
  let visit, revealed, pendingId;
  function revealComment() {
    if (!options.fold) return;
    if (visit !== location.href) {
      visit = location.href;
      revealed = null;
      pendingId = /^#kommentar-(\d+)(?:,\d+)*$/.exec(location.hash)?.[1];
    }
    if (!pendingId || revealed?.isConnected) return;
    const target = document.getElementById(`kommentar-${pendingId}`) ||
      document.querySelector(`[data-bubble-of="${pendingId}"]`);
    const card = target?.closest(cardSelector);
    const button = card && buttons.get(card);
    if (!button) return;
    revealed = card;
    mark(card, button, true);
    const id = pendingId;
    requestAnimationFrame(() => {
      if (revealed !== card || !opened.has(card) || pendingId !== id || !card.isConnected) return;
      const bubble = card.querySelector(`[data-bubble-of="${id}"]`) || target;
      bubble.scrollIntoView({block:"center", inline:"nearest", behavior:"instant"});
    });
  }
  window.navigation?.addEventListener("currententrychange", revealComment);
  window.addEventListener("hashchange", revealComment);
  window.addEventListener("popstate", revealComment);
  window.addEventListener("click", event => {
    if (!options.fold || !pendingId || event.button || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target.closest("a[href]");
    if (link?.href === location.href && link.target !== "_blank") {
      revealed = null;
      revealComment();
    }
  }, true);

  const observer = new MutationObserver(records => {
    const changed = new Set();
    for (const record of records) {
      const target = record.target.nodeType === 1 ? record.target : record.target.parentElement;
      const card = target?.closest(cardSelector);
      if (card && buttons.has(card)) changed.add(card);
      for (const node of record.addedNodes) {
        if (node.nodeType !== 1 || !node.isConnected) continue;
        if (node.closest("button")) scan(node.closest("button").parentElement);
        else scan(node);
      }
    }
    changed.forEach(refresh);
    revealComment();
  });

  function setFold(on) {
    if (on) {
      scan(document);
      observer.observe(document, { childList: true, characterData: true, subtree: true });
    } else {
      observer.disconnect();
      visit = revealed = pendingId = null;
      for (const card of document.querySelectorAll(cardSelector)) {
        const button = buttons.get(card);
        if (button) {
          button.removeAttribute("aria-expanded");
          delete button.dataset.tnComments;
          const original = originals.get(button);
          if (original == null) button.removeAttribute("aria-label");
          else button.setAttribute("aria-label", original);
          originals.delete(button);
        }
        buttons.delete(card);
        opened.delete(card);
        card.removeAttribute("data-tn-closed");
      }
    }
  }

  let active;
  function confirmLink(url, newTab) {
    if (active?.open) return;
    const host = document.createElement("div");
    const shadow = host.attachShadow({mode:"open"});
    // Static markup only. Never interpolate a destination or link text into HTML.
    shadow.innerHTML = `<style>
      dialog { --bg:#fff; --fg:#19172e; --edge:#cccadd; --soft:#f3f1fa; --action:#6230d8; --ink:white;
        color-scheme:light; box-sizing:border-box; width:min(400px,calc(100vw - 32px));
        padding:24px; border:1px solid var(--border,var(--edge)); border-radius:18px;
        background:var(--surface,var(--bg)); color:var(--foreground,var(--fg));
        font:15px/1.5 system-ui,sans-serif; box-shadow:0 16px 70px #0004; }
      :host-context(.dark) dialog {color-scheme:dark; --bg:#191927; --fg:#fafaff; --edge:#53536a;
        --soft:#29293c; --action:#bba2ff; --ink:#191927}
      dialog::backdrop {background:rgb(8 10 25 / 58%)}
      small {font-weight:600;color:var(--primary,var(--action))}
      h2 {margin:6px 0 12px;font-size:21px}
      b {display:block;overflow-wrap:anywhere;padding:12px;border-radius:10px;
        background:var(--surface-2,var(--soft));font-size:17px}
      p {margin:14px 0 22px}
      footer {display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end}
      button {font:inherit;font-weight:600;padding:9px 14px;cursor:pointer;border-radius:10px;
        background:transparent;color:inherit;border:1px solid var(--border,var(--edge))}
      button:last-child {background:var(--primary-solid,var(--action));color:var(--primary-solid-foreground,var(--ink));border-color:transparent}
      button:hover {text-decoration:underline}
      button:focus-visible {outline:2px solid var(--ring,var(--action));outline-offset:3px}
    </style><dialog aria-labelledby="title" aria-describedby="domain hint">
      <small>ThetaNet Extension</small><h2 id="title"></h2><b id="domain" dir="ltr"></b>
      <p id="hint"></p><footer><button autofocus></button><button></button></footer>
    </dialog>`;
    const dialog = active = shadow.querySelector("dialog");
    const [cancel, proceed] = dialog.querySelectorAll("button");
    const words = tnLanguages[lang];
    dialog.lang = lang;
    dialog.querySelector("h2").textContent = words.visitDomain;
    dialog.querySelector("b").textContent = url.host;
    dialog.querySelector("p").textContent = words.domainHint;
    cancel.textContent = words.cancelLink;
    proceed.textContent = words.followLink;
    cancel.onclick = () => dialog.close();
    dialog.onclick = event => event.stopPropagation();
    dialog.onclose = () => host.remove();
    proceed.onclick = event => {
      if (!event.isTrusted || !dialog.open) return;
      dialog.close();
      window.open(url.href, newTab ? "_blank" : "_self", "noopener,noreferrer");
    };
    document.body.append(host);
    dialog.showModal();
  }

  function handle(event) {
    if (event.type === "auxclick" && event.button !== 1) return;
    const target = event.target;
    const link = target.closest("a[href]");
    if (options.warn && link && (link.closest(`${cardSelector}, .prose, [data-cooked]`) ||
        link.matches('[rel~="ugc"]') || location.pathname.startsWith("/profil/"))) {
      let url;
      try { url = new URL(link.getAttribute("href"), document.baseURI); }
      catch { return; }
      if (["https:", "http:"].includes(url.protocol) && url.origin !== location.origin) {
        event.preventDefault();
        event.stopImmediatePropagation();
        confirmLink(url, link.target === "_blank" || event.button === 1 ||
          event.ctrlKey || event.metaKey || event.shiftKey);
      }
      return;
    }
    if (!options.fold || event.type !== "click") return;
    const button = target.closest("button");
    const card = button?.closest(cardSelector);
    const toggle = card && buttons.get(card);
    if (!toggle) return;
    if (button === toggle) {
      const open = !opened.has(card);
      mark(card, toggle, open);
      // Inline threads only need revealing. Keep Theta's navigation for count-only cards.
      if (!open || card.querySelector(`:scope > ${thread}, :scope > .mx-gutter.border-t.flex.items-start, form .theta-rich-text-input`)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        toggle.focus({ preventScroll: true });
      }
    } else if (button.parentElement.matches(thread)) {
      mark(card, toggle, true);
    }
  }

  window.addEventListener("click", handle, true);
  window.addEventListener("auxclick", handle, true);
  function update(values) {
    const previous = lang;
    lang = ["da", "en"].includes(values.lang) ? values.lang : defaultLang;
    if (options.fold !== !!values.fold) setFold(!!values.fold);
    else if (values.fold && previous !== lang) document.querySelectorAll(cardSelector).forEach(refresh);
    options.fold = !!values.fold;
    revealComment();
    options.warn = !!values.warn;
  }
  const keys = ["fold", "warn", "lang"];
  const read = () => chrome.storage.local.get(keys).then(update);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && keys.some(key => key in changes)) read();
  });
  read();
  window.addEventListener("pageshow", () => {
    if (options.fold) scan(document);
    read();
  });
})();
