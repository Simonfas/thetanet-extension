// Only fetch the packaged font. Restrict its coverage to emoji and joiners.
(async () => {
  const response = await fetch(chrome.runtime.getURL("NotoColorEmoji-Regular.ttf"));
  const face = new FontFace("ThetaNetEmoji", await response.arrayBuffer(), {
    unicodeRange: "U+1F000-1FAFF,U+200D,U+20E3,U+2194-21FF,U+2300-23FF,U+25A0-27BF,U+2934-2935,U+2B00-2BFF,U+FE0F,U+E0020-E007F",
  });
  document.fonts.add(await face.load());
})().catch(() => { /* Keep the system emoji fallback. */ });
