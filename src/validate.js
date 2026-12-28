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
      const optional = ["logo", "mention", "verified", "highlight-muted"];
      const keys = [...names, ...optional.filter(key => Object.hasOwn(values, key))];
      if (Object.keys(values).length !== keys.length) throw new Error("tokens");
      tokens[mode] = {};
      for (const name of keys) {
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
    // Theta still mixes semantic tokens with Tailwind palette utilities.
    const shared = {
      "feed-edge": "border", quote: "muted", "placeholder-foreground": "subtle-foreground",
      "control-muted": "primary-solid", "control-muted-knob": "primary-solid-foreground",
      "new-dot": "accent", "search-mark": "primary-muted", "ident-ink": "foreground",
      info: "primary", "info-muted": "primary-muted", "info-muted-foreground": "primary",
      "info-border": "border-strong",
    };
    const aliases = Object.fromEntries(Object.entries(shared).map(([key, token]) => [key, `var(--${token})`]));
    function shades(mode) {
      const palette = {};
      for (const hue of ["violet", "purple", "indigo"]) {
        for (const shade of [50,100,200,300,400,500,600,700,800,900,950]) {
          const weight = mode === "light" ? shade : 1000 - shade;
          palette[`color-${hue}-${shade}`] = weight >= 400 ? "var(--primary)" :
            `color-mix(in srgb, var(--primary) ${weight / 10}%, var(--surface))`;
        }
      }
      return palette;
    }
    const rules = (mode) => {
      const tokens = theme.tokens[mode];
      // Older Retro exports copied the green accent into the badge setting.
      const retro = mode === "dark" ? "#9fe0b8" : "#2f6b4f";
      const oldRetro = tokens.surface === (mode === "dark" ? "#3a2517" : "#fffaf0") &&
        tokens.verified === retro && tokens.accent === retro && tokens.primary === (mode === "dark" ? "#ffb36b" : "#b5470f");
      return Object.entries({
      ...aliases, ...shades(mode), logo: "var(--foreground)", "ident-ink": "var(--logo)",
      "highlight-muted": "var(--primary-muted)", ...theme.tokens[mode],
      "tn-verified": oldRetro ? tokens.primary : tokens.verified ?? tokens.primary,
      highlight: "color-mix(in srgb, var(--highlight-muted) 85%, var(--foreground))",
    }).map(([name, value]) => `  --${name}: ${value};`).join("\n");
    };
    return `:root:not(.dark):not(.high-contrast) {\n  color-scheme: light;\n${rules("light")}\n}\n` +
      `:root.dark:not(.high-contrast) {\n  color-scheme: dark;\n${rules("dark")}\n}\n` +
      `@media (forced-colors: none) {
        :root:not(.high-contrast) a.group > img[src="/favicon.png"][alt="Theta"]:has(+ span[role="img"][aria-label="Theta"]) {
          display: none !important;
        }
        :root:not(.high-contrast) a.group > img[src="/favicon.png"] + span[role="img"][aria-label="Theta"] {
          display: block !important;
          background-color: var(--logo) !important;
          mask: url("/favicon.png") center / contain no-repeat;
        }
        :root:not(.high-contrast) a.group > img[src="/favicon.png"][alt="Theta"] ~ span.text-foreground {
          color: var(--logo) !important;
        }
      }
      :root:not(.high-contrast) :is(button[aria-controls^="feedbackmenu"], [data-floating-feedback] > button) {
        background: var(--primary-solid) !important;
        color: var(--primary-solid-foreground) !important;
        border-color: var(--primary-solid);
      }
      :root:not(.high-contrast) button[aria-controls^="feedbackmenu"]:is(:hover, [aria-expanded="true"]) {
        background: var(--primary-solid-hover) !important;
      }
      :root:not(.high-contrast) button[aria-controls^="feedbackmenu"] svg { color: inherit; }
      :root:not(.high-contrast) [id^="feedbackmenu"] {
        background: var(--surface);
        color: var(--foreground);
        border-color: var(--border);
      }
      :root:not(.high-contrast) [id^="feedbackmenu"] :is(button,a):is(:hover,:focus-visible) {
        background: var(--primary-muted);
        color: var(--primary-muted-foreground);
      }
      :root:not(.high-contrast) [role="dialog"] textarea {
        background-color: var(--surface-2);
        color: var(--foreground);
        border-color: var(--border);
        caret-color: var(--primary);
      }
      :root:not(.high-contrast) [role="dialog"] textarea:focus {
        --tw-ring-color: var(--ring);
        border-color: var(--ring);
      }
      :root:not(.high-contrast) [role="dialog"] textarea::placeholder { color: var(--placeholder-foreground); }
      :root:not(.high-contrast) :is(.bg-violet-400,.bg-violet-500,.bg-violet-600) {
        background-color: var(--primary-solid);
        color: var(--primary-solid-foreground);
      }
      :root:not(.high-contrast) [role="dialog"] button[class*="hover:bg-violet-"]:hover,
      :root:not(.high-contrast) [class~="bg-violet-50/50"],
      :root.dark:not(.high-contrast) :is([class*="dark:bg-violet-9"], [class*="dark:bg-purple-9"]) {
        background-color: var(--primary-muted);
      }
      :root:not(.high-contrast) :is(.prose, [data-cooked], [data-bubble-of], [role="textbox"], .text-content.text-gray-600, [role="dialog"] .text-gray-800) {
        color: var(--foreground) !important;
      }
      :root:not(.high-contrast) :is(.mention, .theta-mention, a[data-user-id]) {
        color: var(--mention, var(--primary)) !important;
        background-color: var(--surface) !important;
      }
      :root:not(.high-contrast) :is(
        .text-info:has(svg), svg.text-info, .text-info-muted-foreground:has(svg),
        .text-success-muted-foreground:has(svg), [title]:has(> svg[stroke-width="2.75"]),
        span.inline-flex:has(> svg > path[d^="M3.85 8.62"]),
        span.border-primary-muted:has(svg > path[d^="M3.85 8.62"])
      ) {
        color: var(--tn-verified) !important;
        background-color: var(--surface) !important;
        border-color: var(--tn-verified) !important;
      }
      :root:not(.high-contrast) :is(.text-info-muted-foreground,.text-success-muted-foreground,.text-info) > svg {
        color: var(--tn-verified) !important;
      }
      :root:not(.high-contrast) span.rounded-full.ring-surface.bg-primary:has(> svg[stroke-width="2.5"]) {
        background-color: var(--tn-verified) !important;
        color: var(--surface) !important;
      }
      :root:not(.high-contrast) :is(.unread-flash, .bg-highlight-muted) {
        background-color: var(--highlight-muted);
      }`;
  }

  return { names, check, parse, css };
})();
