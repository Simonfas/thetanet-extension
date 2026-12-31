chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (sender.origin !== "https://app.theta.dk" || sender.frameId !== 0 ||
      message?.type !== "theta-question" || typeof message.question !== "string" ||
      message.question.length > 600 || !["da", "en"].includes(message.lang)) return;
  const { question, lang } = message;
  fetch("https://assistant.thetanet.dk/api/assistant", {
    method: "POST", credentials: "omit", redirect: "error", cache: "no-store",
    referrerPolicy: "no-referrer", signal: AbortSignal.timeout(90000),
    headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question, lang })
  }).then(async r => r.ok ? reply(await r.json()) : reply({ error: r.status }))
    .catch(() => reply({ error: 503 }));
  return true;
});
