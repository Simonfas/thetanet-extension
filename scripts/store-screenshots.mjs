import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sharp = createRequire(join(here, "..", "..", "package.json"))("sharp");
const out = join(here, "..", "store");
await mkdir(out, { recursive: true });

const shots = [
  {
    file: "screenshot-1-da.png",
    caption: "ThetaTema viser dit tema på app.theta.dk",
    mode: "light",
    colours: { ground: "#fff4e0", surface: "#fffaf0", ink: "#3b2314", primary: "#b5470f", accent: "#2f6b4f", border: "#b68958", chip: "#fbe3cf" },
    text: ["Velkommen til gruppen", "Her ser du dit tema på Theta.", "Deltag"],
  },
  {
    file: "screenshot-2-da.png",
    caption: "Mørkt tema følger med, så du kan vælge det, der passer dig",
    mode: "dark",
    colours: { ground: "#2a1a10", surface: "#3a2517", ink: "#ffe9c7", primary: "#ffb36b", accent: "#9fe0b8", border: "#926b48", chip: "#4d3020" },
    text: ["Velkommen til gruppen", "Her ser du dit tema på Theta.", "Deltag"],
  },
];

function svg({ caption, colours: c, text }) {
  const [title, body, button] = text;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 1280 800">
  <rect width="1280" height="800" fill="${c.ground}"/>
  <rect x="120" y="150" width="1040" height="90" rx="18" fill="${c.surface}" stroke="${c.border}" stroke-width="2"/>
  <text x="160" y="205" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="${c.ink}">Theta</text>
  <rect x="1000" y="180" width="130" height="34" rx="17" fill="${c.chip}"/>
  <text x="1065" y="204" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="${c.primary}">Gruppe</text>
  <rect x="120" y="280" width="1040" height="330" rx="22" fill="${c.surface}" stroke="${c.border}" stroke-width="2"/>
  <text x="170" y="350" font-family="Arial, sans-serif" font-size="44" font-weight="700" fill="${c.ink}">${title}</text>
  <text x="170" y="410" font-family="Arial, sans-serif" font-size="28" fill="${c.ink}">${body}</text>
  <text x="170" y="466" font-family="Arial, sans-serif" font-size="26" text-decoration="underline" fill="${c.primary}">Læs gruppens regler</text>
  <rect x="170" y="500" width="170" height="60" rx="12" fill="${c.primary}"/>
  <text x="255" y="540" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" font-weight="700" fill="${c.surface}">${button}</text>
  <rect x="360" y="508" width="110" height="44" rx="22" fill="${c.chip}"/>
  <text x="415" y="538" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="${c.accent}">Nyt</text>
  <text x="120" y="700" font-family="Arial, sans-serif" font-size="32" font-weight="700" fill="${c.ink}">${caption}</text>
</svg>`;
}

for (const shot of shots) {
  await sharp(Buffer.from(svg(shot))).flatten({ background: "#ffffff" }).removeAlpha().png().toFile(join(out, shot.file));
}
console.log("Screenshots written to", out);
