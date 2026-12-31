(() => {
  const host = document.createElement("div");
  const root = host.attachShadow({ mode: "closed" });
  root.innerHTML = `<style>
    :host{all:initial;font:15px/1.45 system-ui;font-family:inherit;color-scheme:light;
      --paper:var(--surface,Canvas);--ink:var(--foreground,CanvasText);--brand:var(--primary-solid,#006962);
      --on:var(--primary-solid-foreground,white);--edge:var(--border,color-mix(in srgb,var(--ink) 18%,var(--paper)));
      --soft:var(--surface-2,color-mix(in srgb,var(--ink) 6%,var(--paper)));
      --right:24px;--bottom:calc(24px + env(safe-area-inset-bottom))}
    :host([dark]){color-scheme:dark}
    *{box-sizing:border-box}
    button,textarea{font:inherit;color:inherit;background:transparent;border:0;padding:0}
    button,.avatar,p:not(.mine):before{display:grid;place-items:center;flex:none;border-radius:50%;width:36px;height:36px}
    button{cursor:pointer;transition:transform .18s}
    button:hover{background:var(--soft)}button:disabled{cursor:wait;opacity:.65}
    :focus-visible{outline:2px solid var(--ring,var(--ink));outline-offset:2px}
    #open,dialog{position:fixed;inset:auto var(--right) var(--bottom) auto;z-index:999999;box-shadow:0 8px 32px #0003}
    #open,.avatar,p:not(.mine):before,button[type=submit],p.mine{color:var(--on);background:var(--brand)}
    #open{width:56px;height:56px}#open:hover,button[type=submit]:hover{transform:scale(1.06)}
    #open[aria-expanded=true] svg,#open[aria-expanded=false] span{display:none}
    #open span,#close{font:26px system-ui}
    dialog{bottom:calc(var(--bottom) + 70px);margin:0;width:min(370px,100vw - 2 * var(--right));height:min(540px,100dvh - var(--bottom) - 82px);
      border:1px solid var(--edge);border-radius:20px;overflow:hidden;padding:0;background:var(--paper);color:var(--ink)}
    dialog[open]{display:flex;flex-direction:column;animation:enter .2s ease-out}
    header,form{display:flex;gap:10px;align-items:center}
    header{padding:16px;background:linear-gradient(120deg,var(--primary-muted,var(--soft)),var(--paper));border-bottom:1px solid var(--edge)}
    .avatar{width:40px;height:40px;font-size:21px}
    header div{flex:1}strong{font-size:16px}header small{display:block}
    #clear{width:auto;border-radius:10px;padding:0 6px;font-size:13px}
    section{flex:1;overflow:auto;overscroll-behavior:contain;padding:4px 16px 16px;scrollbar-color:var(--border-strong,auto) transparent}
    p{position:relative;width:fit-content;max-width:84%;margin:14px 0 0 36px;padding:11px 14px;border-radius:16px 16px 16px 4px;background:var(--soft);overflow-wrap:anywhere;white-space:pre-wrap}
    p:not(.mine):before{content:'✦';position:absolute;left:-36px;bottom:0;width:28px;height:28px}
    p.mine{margin-left:auto;border-radius:16px 16px 4px 16px}
    a{display:block;color:inherit;font-weight:600;margin-top:8px;text-underline-offset:3px}
    small,[role=status]{font-size:12px;color:var(--muted-foreground,var(--ink))}
    [role=status]:not(:empty){padding:6px 16px}
    [role=status].waiting:before{content:'● ● ●';display:inline-block;margin-right:8px;animation:pulse 1s infinite alternate}
    footer{padding:12px 14px;border-top:1px solid var(--edge)}
    footer small{display:block;margin:8px 2px 0}
    form{border:1px solid var(--edge);background:var(--soft);padding:6px 6px 6px 14px;border-radius:22px;align-items:flex-end}
    form:focus-within{border-color:var(--ring,var(--brand))}
    textarea{resize:none;flex:1;min-width:0;line-height:22px;padding:7px 0;max-height:100px;outline:none!important;field-sizing:content}
    textarea::placeholder{color:var(--muted-foreground,var(--ink))}
    @keyframes enter{from{transform:translateY(12px);opacity:0}}
    @keyframes pulse{from{opacity:.35}to{opacity:1}}
    @media(max-width:700px){:host{--right:10px;--bottom:calc(76px + env(safe-area-inset-bottom))}dialog{height:min(540px,100dvh - var(--bottom) - 138px)}header{gap:5px;padding:10px}textarea{font-size:16px}}
    @media(max-height:600px){dialog[open]{inset:6px var(--right) auto auto;height:calc(100dvh - 12px);z-index:1000000}header,footer{padding:6px 10px}}
    @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
  </style>
  <button id="open" aria-haspopup="dialog" aria-expanded="false" aria-controls="panel">
    <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg><span>×</span>
  </button>
  <dialog id="panel" aria-labelledby="name"><header><span class="avatar" aria-hidden="true">✦</span>
    <div><strong id="name">ThetaAssistent</strong><small></small></div><button id="clear"></button><button id="close">×</button></header>
  <section><p id="hello"></p><article role="log"></article></section><div role="status"></div>
  <footer><form><textarea rows="1" required maxlength="600" autocomplete="off"></textarea><button type="submit">
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 16 16" fill="currentColor"><path d="M14 8L2 2l2.5 6L2 14l12-6z"/></svg>
  </button></form><small></small></footer></dialog>`;
  const el = s => root.querySelector(s);
  const dialog = el("dialog"), log = el("article"), input = el("textarea"), send = el("[type=submit]");
  const trigger = el("#open"), history = el("section");
  function updateTrigger() {
    trigger.ariaExpanded = String(dialog.open);
    trigger.title = trigger.ariaLabel = dialog.open ? labels.assistantClose : labels.assistantOpen;
  }
  const status = el('[role="status"]');
  let lang, labels, generation = 0;
  let cancel, position = 0;
  function showStatus() {
    status.textContent = position ? labels.assistantQueue.replace("{n}",position) : labels.assistantWait;
  }
  function request(question) {
    return new Promise((resolve,reject) => {
      const port = chrome.runtime.connect({name:"theta-question"});
      cancel = () => { port.disconnect(); reject(); };
      port.onDisconnect.addListener(() => { void chrome.runtime.lastError; reject(); });
      port.onMessage.addListener(item => {
        if (item.type === "ping") return;
        if (item.type === "queue" || item.type === "processing") {
          position = item.position || 0;
          showStatus();
          return;
        }
        resolve(item);
        port.disconnect();
      });
      port.postMessage({question,lang});
    });
  }
  function localize(value) {
    lang = ["da","en"].includes(value) ? value : chrome.i18n.getUILanguage().startsWith("en") ? "en" : "da";
    labels = tnLanguages[lang];
    host.lang = lang;
    el("header small").textContent = labels.assistantSubtitle;
    el("footer small").textContent = labels.assistantPrivacy;
    el("#hello").textContent = labels.assistantHello;
    updateTrigger();
    el("#close").ariaLabel = labels.assistantClose;
    el("#clear").textContent = labels.assistantClear;
    input.ariaLabel = input.placeholder = labels.assistantAsk;
    send.title = send.ariaLabel = labels.assistantSend;
    if (send.disabled) showStatus();
  }
  localize();
  chrome.storage.local.get("lang").then(({lang}) => localize(lang));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.lang) localize(changes.lang.newValue);
  });
  const sync = () => host.toggleAttribute("dark", document.documentElement.classList.contains("dark"));
  new MutationObserver(sync).observe(document.documentElement, { attributes:true, attributeFilter:["class"] });
  sync();
  function clear() {
    generation++;
    cancel?.();
    cancel = null;
    position = 0;
    log.replaceChildren();
    input.value = status.textContent = "";
    status.classList.remove("waiting");
    send.disabled = false;
  }
  el("#clear").onclick = () => { clear(); input.focus(); };
  function closePanel() {
    dialog.close();
    clear();
    updateTrigger();
    trigger.focus({preventScroll:true});
  }
  trigger.onclick = () => {
    if (dialog.open) return closePanel();
    dialog.show();
    updateTrigger();
    input.focus({preventScroll:true});
  };
  el("#close").onclick = closePanel;
  root.addEventListener("keydown", event => {
    event.stopPropagation();
    if (event.isComposing) return;
    if (event.key === "Escape" && dialog.open) closePanel();
    if (event.target === input && event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      el("form").requestSubmit();
    }
  });
  function line(text, mine = false) {
    const p = document.createElement("p");
    p.textContent = text;
    if (mine) p.className = "mine";
    log.append(p);
    history.scrollTop = history.scrollHeight;
    return p;
  }
  el("form").onsubmit = async event => {
    event.preventDefault();
    const question = input.value.trim(), current = generation;
    if (!question || send.disabled) return;
    line(question, true);
    input.value = "";
    send.disabled = true;
    status.classList.add("waiting");
    status.textContent = labels.assistantConnecting;
    history.scrollTop = history.scrollHeight;
    try {
      const result = await request(question);
      if (current !== generation) return;
      if (result?.error === 429) return line(labels.assistantBusy);
      if (typeof result?.answer !== "string" || !Array.isArray(result.sources)) throw Error();
      const p = line(result.answer);
      for (const {title,url} of result.sources) {
        if (!/^https:\/\/app\.theta\.dk\/om\/(faq|brugervejledning)(#[\w-]+)?$/.test(url) &&
            !["https://app.theta.dk/om","https://app.theta.dk/privatlivspolitik","https://om.theta.dk/projektbeskrivelse/","https://om.theta.dk/","https://flyt.theta.dk/"].includes(url)) continue;
        const a = document.createElement("a");
        Object.assign(a,{href:url,target:"_blank",rel:"noopener noreferrer",textContent:title});
        p.append(a);
      }
      history.scrollTop = Math.min(history.scrollHeight,history.scrollTop + p.getBoundingClientRect().top - history.getBoundingClientRect().top - 12);
    } catch {
      if (current === generation) line(labels.assistantError);
    } finally {
      if (current === generation) { cancel = null; position = 0; send.disabled = false; status.textContent = ""; status.classList.remove("waiting"); }
    }
  };
  document.body.append(host);
})();
