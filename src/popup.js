const text = (key) => chrome.i18n.getMessage(key);
const message = document.getElementById("message");
const current = document.getElementById("current");
const themeName = document.getElementById("themeName");
const enabled = document.getElementById("enabled");

document.documentElement.lang = chrome.i18n.getUILanguage().startsWith("en") ? "en" : "da";
for (const element of document.querySelectorAll("[data-i18n]")) {
  element.textContent = text(element.dataset.i18n);
}

async function render() {
  const { theme, enabled: on } = await chrome.storage.local.get(["theme", "enabled"]);
  current.hidden = !theme;
  if (theme) {
    themeName.textContent = theme.name;
    enabled.checked = on !== false;
  }
}

enabled.addEventListener("change", () => {
  chrome.storage.local.set({ enabled: enabled.checked });
});

document.getElementById("remove").addEventListener("click", async () => {
  await chrome.storage.local.remove(["theme", "enabled"]);
  message.textContent = text("removed");
  render();
});

document.getElementById("file").addEventListener("change", async (event) => {
  const input = event.target;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  try {
    if (file.size > 20 * 1024) throw new Error("size");
    const theme = ThetaTemaValidate.parse(await file.text());
    await chrome.storage.local.set({ theme, enabled: true });
    message.textContent = text("saved");
    render();
  } catch {
    message.textContent = text("invalidFile");
  }
});

render();
