chrome.runtime.onConnect.addListener(port => {
  if (port.name !== "theta-question" || port.sender?.origin !== "https://app.theta.dk" ||
      port.sender.frameId !== 0) return port.disconnect();
  const controller = new AbortController();
  port.onDisconnect.addListener(() => controller.abort());
  async function ask({question, lang}) {
    port.onMessage.removeListener(ask);
    if (typeof question !== "string" || question.length > 600 || !["da","en"].includes(lang)) return port.disconnect();
    const timer = setTimeout(() => controller.abort(), 465000);
    try {
      const response = await fetch("https://assistant.thetanet.dk/api/assistant", {
        method:"POST", credentials:"omit", redirect:"error", cache:"no-store",
        referrerPolicy:"no-referrer", signal:controller.signal,
        headers:{"Content-Type":"application/json", Accept:"application/x-ndjson"},
        body:JSON.stringify({question,lang})
      });
      if (!response.ok) return port.postMessage({error:response.status});
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      while (true) {
        const {value,done} = await reader.read();
        const lines = (buffer + (value || "")).split("\n");
        buffer = done ? "" : lines.pop();
        for (const line of lines) {
          if (!line.trim()) continue;
          const item = JSON.parse(line);
          port.postMessage(item);
          if (item.error || typeof item.answer === "string") return;
        }
        if (done) throw Error();
      }
    } catch {
      try { port.postMessage({error:503}); } catch { /* Panel closed. */ }
    } finally {
      clearTimeout(timer);
    }
  }
  port.onMessage.addListener(ask);
});
