import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "src", "validate.js"), "utf8");
const { ThetaTemaValidate } = (() => {
  const context = vm.createContext({});
  vm.runInContext(source, context);
  return { ThetaTemaValidate: context.ThetaTemaValidate };
})();

function sample(name = "Havfrue") {
  const names = ThetaTemaValidate.names;
  const light = Object.fromEntries(names.map(key => [key, "#0e7c7b"]));
  const dark = Object.fromEntries(names.map(key => [key, "#5fe3d6"]));
  return { format: "thetatema", version: 1, name, tokens: { light, dark } };
}

test("A valid ThetaTema is accepted and its colours are lower case", () => {
  const data = sample();
  data.tokens.light.primary = "#0E7C7B";
  const theme = ThetaTemaValidate.check(data);
  assert.equal(theme.name, "Havfrue");
  assert.equal(theme.tokens.light.primary, "#0e7c7b");
});

test("A checked theme can be checked again, as stored theme is read back", () => {
  const once = ThetaTemaValidate.check(sample());
  assert.deepEqual(ThetaTemaValidate.check(once), once);
});

test("Other formats, versions and names are rejected", () => {
  assert.throws(() => ThetaTemaValidate.check({ ...sample(), format: "other" }));
  assert.throws(() => ThetaTemaValidate.check({ ...sample(), version: 2 }));
  assert.throws(() => ThetaTemaValidate.check({ ...sample(), name: "   " }));
  assert.throws(() => ThetaTemaValidate.check({ ...sample(), name: "x".repeat(61) }));
  assert.throws(() => ThetaTemaValidate.check(null));
});

test("Missing or extra tokens are rejected", () => {
  const missing = sample();
  delete missing.tokens.dark.ring;
  assert.throws(() => ThetaTemaValidate.check(missing));
  const extra = sample();
  extra.tokens.light.injected = "#000000";
  assert.throws(() => ThetaTemaValidate.check(extra));
});

test("Only six-digit hex colours are accepted, so CSS cannot be injected", () => {
  for (const value of ["red", "#fff", "url(x)", "#0e7c7b;}body{display:none", "#0e7c7bff"]) {
    const data = sample();
    data.tokens.dark.accent = value;
    assert.throws(() => ThetaTemaValidate.check(data), `${value} must be rejected`);
  }
});

test("Text that is too large or not JSON is rejected", () => {
  assert.throws(() => ThetaTemaValidate.parse("{".repeat(21 * 1024)));
  assert.throws(() => ThetaTemaValidate.parse("not json"));
  assert.equal(ThetaTemaValidate.parse(JSON.stringify(sample())).name, "Havfrue");
});

test("The stylesheet keeps Theta's high-contrast mode and only sets validated colours", () => {
  const css = ThetaTemaValidate.css(ThetaTemaValidate.check(sample()));
  assert.match(css, /:root:not\(\.dark\):not\(\.high-contrast\) \{/);
  assert.match(css, /\.dark:not\(\.high-contrast\) \{/);
  assert.match(css, /--primary: #0e7c7b;/);
  assert.match(css, /--primary: #5fe3d6;/);
  assert.doesNotMatch(css, /high-contrast\s*\{/);
});
test("Logo inherits text colour in older themes and accepts only hex overrides", () => {
  const data = sample();
  assert.match(ThetaTemaValidate.css(ThetaTemaValidate.check(data)), /--logo: var\(--foreground\)/);
  data.tokens.dark.logo = "#facade";
  assert.match(ThetaTemaValidate.css(ThetaTemaValidate.check(data)), /--logo: #facade/);
  data.tokens.dark.logo = "url(x)";
  assert.throws(() => ThetaTemaValidate.check(data));
});
test("Legacy Retro badges adopt primary while custom badges keep their own colour", () => {
  const data = sample();
  Object.assign(data.tokens.dark,{surface:"#3a2517",primary:"#ffb36b",verified:"#9fe0b8",accent:"#9fe0b8"});
  const css = () => ThetaTemaValidate.css(ThetaTemaValidate.check(data));
  assert.match(css(),/--tn-verified: #ffb36b/);
  data.tokens.dark.verified = "#ffcc88";
  assert.match(css(),/--tn-verified: #ffcc88/);
});
