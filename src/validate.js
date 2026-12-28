// Shared by the content scripts and the popup. Loaded as a plain script, so it defines one global.
var ThetaTemaValidate = (() => {
  const names = [
    "background", "ground", "surface", "surface-2", "muted", "border", "border-strong",
    "foreground", "muted-foreground", "subtle-foreground", "primary", "primary-hover",
    "primary-foreground", "primary-muted", "primary-muted-foreground", "primary-solid",
    "primary-solid-hover", "primary-solid-foreground", "primary-strong",
    "primary-strong-foreground", "accent", "ring",
  ];
  const modes = ["light", "dark"];
  const colour = /^#[0-9a-f]{6}$/i;
  const maxName = 60;
  const maxText = 20 * 1024;

  function check(data) {
    if (!data || typeof data !== "object") throw new Error("format");
    if (data.format !== "thetatema" || data.version !== 1) throw new Error("format");
    if (typeof data.name !== "string" || !data.name.trim() || data.name.length > maxName) throw new Error("name");
    if (!data.tokens || typeof data.tokens !== "object") throw new Error("tokens");
    const tokens = {};
    for (const mode of modes) {
      const values = data.tokens[mode];
      if (!values || typeof values !== "object" || Array.isArray(values)) throw new Error("tokens");
      if (Object.keys(values).length !== names.length) throw new Error("tokens");
      tokens[mode] = {};
      for (const name of names) {
        if (!Object.hasOwn(values, name) || typeof values[name] !== "string" || !colour.test(values[name])) {
          throw new Error("colour");
        }
        tokens[mode][name] = values[name].toLowerCase();
      }
    }
    return { format: "thetatema", version: 1, name: data.name.trim(), tokens };
  }

  function parse(text) {
    if (typeof text !== "string" || text.length > maxText) throw new Error("size");
    return check(JSON.parse(text));
  }

  // Only validated hex values reach the stylesheet, so the file cannot inject CSS.
  // Theta's high-contrast mode is left alone, as its own rules must win there.
  function css(theme) {
    const rules = (mode) => Object.entries(theme.tokens[mode]).map(([name, value]) => `  --${name}: ${value};`).join("\n");
    return `:root:not(.dark):not(.high-contrast) {\n  color-scheme: light;\n${rules("light")}\n}\n` +
      `.dark:not(.high-contrast) {\n  color-scheme: dark;\n${rules("dark")}\n}\n`;
  }

  return { names, check, parse, css };
})();
