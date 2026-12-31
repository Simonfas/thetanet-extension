const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path");
const dir = path.resolve(__dirname, "../../ThetaNet-Chrome-Extension");
const post = `<div class="bg-surface rounded-card border">
  <span class="text-xs text-subtle-foreground"><time>5 min</time>
    <span><span aria-hidden="true"> · </span><span class="whitespace-nowrap">12 kommentarer</span></span>
    <span class="sr-only">, 3 reaktioner</span><span aria-hidden="true"> · </span><span>Redigeret</span>
  </span>
  <a href="https://other.example/path">theta.dk</a>
  <button><span>Kommenter</span></button>
  <div class="mx-gutter border-t space-y-3"><div>Comment</div>
    <button onclick="this.textContent='Loaded'">More</button></div>
  <div class="mx-gutter border-t flex items-start"><form><textarea></textarea></form></div>
</div>`;

(async () => {
  const browser = await chromium.launch();
  try {
    const p = await browser.newPage({ viewport: { width: 320, height: 600 } });
    p.setDefaultTimeout(2500);
    const errors = [];
    p.on("pageerror", e => errors.push(e.message));
    await p.addInitScript(() => {
      const state = {};
      let listener;
      window.chrome = window.chrome || {};
      chrome.i18n = { getUILanguage: () => "da" };
      chrome.storage = {
        local: {
          get: async () => ({ ...state }),
          set: async patch => {
            Object.assign(state, patch);
            listener?.(Object.fromEntries(Object.entries(patch).map(([key,newValue]) => [key,{newValue}])), "local");
          }
        },
        onChanged: { addListener: fn => listener = fn }
      };
    });
    await p.goto(require("node:url").pathToFileURL(path.join(dir,"popup.html")).href);
    await p.check("#fold");
    await p.check("#warn");
    for (const mode of ["light", "dark"]) {
      await p.evaluate(m => document.documentElement.dataset.mode = m, mode);
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= 320));
      if (process.env.SHOTS) await p.screenshot({path: path.join(process.env.SHOTS, mode + ".png")});
      await p.click("#language");
    }
    await p.route("https://**/*", route => route.abort());
    await p.check("#keepDark");
    await p.addScriptTag({path:path.join(dir,"theta-theme.js")});
    await p.waitForSelector("html.dark");
    await p.evaluate(() => document.documentElement.classList.remove("dark"));
    await p.waitForSelector("html.dark");
    await p.uncheck("#keepDark");
    await p.waitForSelector("html:not(.dark)");
    await p.evaluate(() => localStorage.setItem("theta-theme", "dark"));
    await p.reload();
    await p.addScriptTag({path:path.join(dir,"theta-theme.js")});
    await p.waitForSelector("html.dark");
    await p.evaluate(() => document.documentElement.className = "theta");
    await p.waitForSelector("html.dark");
    await p.evaluate(() => {
      localStorage.setItem("theta-theme", "light");
      document.documentElement.classList.remove("dark");
    });
    await p.waitForSelector("html:not(.dark)");
    await p.check("#fold");
    await p.check("#warn");
    await p.evaluate(html => document.body.innerHTML = html, post);
    await p.addStyleTag({path:path.join(dir,"preferences.css")});
    await p.addScriptTag({path:path.join(dir,"preferences.js")});
    await p.evaluate(() => document.body.insertAdjacentHTML("beforeend", `<div class="sticky">
      <section id="tips" aria-label="Tips og nye funktioner"><button aria-pressed="true">Tips</button></section>
      <section id="feedback"><h2>Theta</h2><p>Info</p><button>Send feedback</button></section>
      <section id="other">Other</section></div>`));
    for (const [hideTips, hideFeedback] of [[false,false],[true,false],[false,true],[true,true],[false,false]]) {
      await p.evaluate(v => chrome.storage.local.set(v), {hideTips, hideFeedback});
      assert.equal(await p.isHidden("#tips"), hideTips);
      assert.equal(await p.isHidden("#feedback"), hideFeedback);
      assert(await p.isVisible("#other"));
    }
    const field = p.locator("textarea").first();
    await field.waitFor({state:"hidden"});
    const comments = count => p.getByRole("button", {name:`Kommentarer (${count})`});
    await comments(0).waitFor();
    assert.equal(await p.locator(".whitespace-nowrap").evaluate(el=>getComputedStyle(el.parentElement).clipPath),"inset(50%)");
    assert(await p.locator("time").isVisible());
    assert(await p.getByText("Redigeret").isVisible());
    const more = p.getByText("More").first();
    assert(await more.isHidden());
    assert.equal(await comments(0).textContent(), "Kommenter");
    assert.equal(await comments(0).evaluate(el=>getComputedStyle(el,"::after").content), '"Kommentarer (0)"');
    await p.evaluate(() => document.querySelector(".rounded-card").insertAdjacentHTML("beforeend", '<h3 class="sr-only">12 kommentarer</h3>'));
    await comments(12).evaluate(button => {
      button.onclick = () => document.querySelector("textarea").focus();
      document.querySelector(".space-y-3 > div").style.height = "1500px";
    });
    const before = await p.evaluate(() => scrollY);
    await comments(12).click();
    assert(await more.isVisible());
    assert.equal(await p.evaluate(() => scrollY), before);
    assert(await comments(12).evaluate(button => button === document.activeElement));
    await field.fill("draft");
    await p.evaluate(() => document.querySelector("h3").firstChild.data = "13 kommentarer");
    await comments(13).click();
    assert(await field.isHidden());
    assert(await more.isHidden());
    await comments(13).click();
    await more.click();
    assert(await p.getByText("Loaded").isVisible());
    assert.equal(await field.inputValue(), "draft");
    assert(await field.isVisible());
    await p.evaluate(html => document.body.insertAdjacentHTML("beforeend",html), post);
    await p.locator("textarea").last().waitFor({state:"hidden"});
    await comments(13).click();
    await p.evaluate(() => {
      location.hash = "kommentar-97,96";
      document.querySelectorAll(".space-y-3")[1].insertAdjacentHTML("afterbegin",
        '<div style="height:1100px"></div><div id="kommentar-97"><div data-bubble-of="97">Target</div></div>');
    });
    await p.waitForFunction(() => {
      const r = document.getElementById("kommentar-97").getBoundingClientRect();
      return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight;
    });
    assert(await field.isHidden());
    await comments(1).click();
    await p.evaluate(()=>document.body.append(document.createElement("div")));
    assert(await p.locator("#kommentar-97").isHidden());
    await p.evaluate(()=>{
      document.querySelector(".space-y-3").insertAdjacentHTML("beforeend",'<div id="kommentar-95">Other</div>');
      history.pushState(null,"","#kommentar-95");
    });
    await p.locator("#kommentar-95").waitFor({state:"visible"});
    assert(await p.locator("#kommentar-97").isHidden());
    await p.evaluate(() => {
      document.body.insertAdjacentHTML("beforeend", '<a rel="ugc" href="https://theta.dk@other.example/">Profile</a>');
      window.followed = 0;
      window.open = (...args) => window.destination = args;
      document.onclick = e => { e.preventDefault(); window.followed++; };
    });
    const dialog = p.getByRole("dialog");
    for (const lang of ["da","en"]) {
      await p.evaluate(lang => {
        localStorage.setItem("theta-theme",lang==="en"?"dark":"light");
        document.documentElement.classList.toggle("dark",lang==="en");
        return chrome.storage.local.set({lang});
      },lang);
      await p.setViewportSize({width:lang==="da"?320:1100,height:600});
      for (const action of ["cancel","escape","continue"]) {
        await p.evaluate(()=>window.destination=null);
        await p.locator("a").nth(lang==="da"?0:2).click({button:lang==="da"?"left":"middle"});
        await dialog.waitFor();
        assert.equal(await dialog.evaluate(el=>getComputedStyle(el).colorScheme),lang==="en"?"dark":"light");
        assert.equal(await dialog.locator("b").textContent(),"other.example");
        assert.equal(await dialog.locator("h2").textContent(),lang==="da"?"Tjek domænet":"Check the domain");
        assert(await dialog.locator("button").first().evaluate(b=>b.matches(":focus")));
        if(process.env.SHOTS && action==="cancel") await dialog.screenshot({path:path.join(process.env.SHOTS,lang+".png")});
        if(action==="escape") await p.keyboard.press("Escape");
        else await dialog.locator("button").nth(action==="cancel"?0:1).click();
        await dialog.waitFor({state:"hidden"});
        assert.deepEqual(await p.evaluate(()=>window.destination),action==="continue"?
          [lang==="da"?"https://other.example/path":"https://theta.dk@other.example/",lang==="da"?"_self":"_blank","noopener,noreferrer"]:null);
        assert.equal(await p.evaluate(()=>window.followed),0);
      }
    }
    await p.evaluate(() => chrome.storage.local.set({fold:false,warn:false}));
    assert(await p.locator("textarea").last().isVisible());
    assert.equal(await p.getByText("Kommenter", {exact:true}).count(), 2);
    assert.deepEqual(errors, []);
    console.log("Popup, comments, load more, dynamic posts and link confirmation passed");
  } finally { await browser.close(); }
})();
