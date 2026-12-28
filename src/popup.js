const root = document.documentElement;
const text = key => tnLanguages[root.lang][key];
const message = document.getElementById("message");
const current = document.getElementById("current");
const themeName = document.getElementById("themeName");
const enabled = document.getElementById("enabled");

const language = document.getElementById("language");
function translate(lang) {
  root.lang = lang;
  language.textContent = lang === "en" ? "Dansk" : "English";
  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = text(element.dataset.i18n);
  }
}
language.onclick = () => {
  translate(root.lang === "da" ? "en" : "da");
  chrome.storage.local.set({ lang: root.lang });
};
document.getElementById("appearance").onclick = () => {
  root.dataset.mode = root.dataset.mode === "dark" ? "light" : "dark";
  chrome.storage.local.set({ mode: root.dataset.mode });
};

async function render() {
  const { theme, enabled: on, fold, warn, keepDark } = await chrome.storage.local.get(["theme", "enabled", "fold", "warn", "keepDark"]);
  document.getElementById("keepDark").checked = !!keepDark;
  document.getElementById("fold").checked = !!fold;
  document.getElementById("warn").checked = !!warn;
  current.hidden = !theme;
  if (theme) {
    themeName.textContent = theme.name;
    enabled.checked = on !== false;
  }
}

for (const key of ["fold", "warn", "keepDark"]) {
  document.getElementById(key).addEventListener("change", event => {
    chrome.storage.local.set({ [key]: event.target.checked });
  });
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

chrome.storage.local.get(["lang", "mode"]).then(async ({ lang, mode }) => {
  translate(lang || (chrome.i18n.getUILanguage().startsWith("en") ? "en" : "da"));
  root.dataset.mode = mode || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  await render();
  document.body.hidden = false;
});
