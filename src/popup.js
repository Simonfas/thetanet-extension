const root = document.documentElement;
const text = key => tnLanguages[root.lang][key];
const message = document.getElementById("message");
const current = document.getElementById("current");
const themeName = document.getElementById("themeName");
const enabled = document.getElementById("enabled");
let palette;

function luminance(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(pair => {
    const c = parseInt(pair, 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(bg, preferred, fallback, minimum = 4.5) {
  const base = luminance(bg) + 0.05;
  for (const color of [preferred, fallback]) {
    const ratio = (luminance(color) + 0.05) / base;
    if (Math.max(ratio, 1 / ratio) >= minimum) return color;
  }
  return base > 0.229 ? "#000000" : "#ffffff";
}

function applyPalette() {
  const t = palette?.[root.dataset.mode];
  const colors = t && {
    bg: t.surface,
    fg: contrast(t.surface, t.foreground, t.primary),
    muted: contrast(t.surface, t["muted-foreground"], t.foreground),
    line: t.border,
    soft: t["primary-muted"],
    "soft-text": contrast(t["primary-muted"], t["primary-muted-foreground"], t.foreground),
    accent: contrast(t.surface, t["primary-solid"], t.primary, 3),
    ring: contrast(t.surface, t.ring, t.primary, 3),
    solid: t["primary-solid"],
    "accent-text": contrast(t["primary-solid"], t["primary-solid-foreground"], t.foreground),
    danger: contrast(t["primary-muted"], root.dataset.mode === "dark" ? "#ff92aa" : "#bb224a", t.foreground),
  };
  for (const key of ["bg","fg","muted","line","soft","soft-text","accent","ring","solid","accent-text","danger"]) {
    if (colors) root.style.setProperty(`--${key}`, colors[key]);
    else root.style.removeProperty(`--${key}`);
  }
}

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
  applyPalette();
  chrome.storage.local.set({ mode: root.dataset.mode });
};

async function render() {
  const { theme, enabled: on, fold, warn, keepDark, hideTips, hideFeedback } = await chrome.storage.local.get(["theme", "enabled", "fold", "warn", "keepDark", "hideTips", "hideFeedback"]);
  try {
    palette = theme && on !== false ? ThetaTemaValidate.check(theme).tokens : null;
  } catch {
    palette = null;
  }
  applyPalette();
  document.getElementById("hideTips").checked = !!hideTips;
  document.getElementById("hideFeedback").checked = !!hideFeedback;
  document.getElementById("keepDark").checked = !!keepDark;
  document.getElementById("fold").checked = !!fold;
  document.getElementById("warn").checked = !!warn;
  current.hidden = !theme;
  if (theme) {
    themeName.textContent = theme.name;
    enabled.checked = on !== false;
  }
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && ("theme" in changes || "enabled" in changes)) render();
});

for (const key of ["fold", "warn", "keepDark", "hideTips", "hideFeedback"]) {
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
