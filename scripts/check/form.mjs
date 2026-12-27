// Uses the site as a visitor would: menu, contact panel, form with wrong and right input, refresh, theme, keyboard, no JavaScript.
// Start the site with a test LEADS_DIR. Usage: PORT=3211 node scripts/check/form.mjs <width>
import { chromium } from "playwright";
const w = Number(process.argv[2] || 1280),
  phone = w < 760;
const base = `http://localhost:${process.env.PORT || 3211}`;
const b = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const opt = { viewport: { width: w, height: phone ? 780 : 800 }, isMobile: phone, hasTouch: phone };
const c = await b.newContext(opt);
await c.addInitScript(() => localStorage.setItem("lynorm-tier", "off"));
const p = await c.newPage();
p.setDefaultTimeout(20000);
let fails = 0;
const ok = (name, v, extra = "") => {
  if (!v) fails++;
  console.log(v ? "ok  " : "FAIL", name, v ? "" : extra);
};
const log = [];
p.on("console", (m) => m.type() === "error" && log.push(m.text().slice(0, 200)));
p.on("pageerror", (e) => log.push(e.message));
await p.goto(base + "/");
await p.waitForTimeout(1500);
if (phone) {
  await p.getByRole("button", { name: /menu/i }).first().click();
  await p.waitForTimeout(700);
  await p.getByRole("link", { name: "About" }).first().click();
  await p.waitForURL("**/about");
  await p.waitForTimeout(2200);
  ok(
    "menu closes after choosing a page",
    !(await p.evaluate(() => document.querySelector("dialog[open]"))),
  );
} else {
  await p.getByRole("link", { name: "About" }).first().click();
  await p.waitForURL("**/about");
  await p.waitForTimeout(2200);
}
ok("page change ends at the top", (await p.evaluate(() => scrollY)) < 5);
ok(
  "curtain is gone",
  // A slow computer needs a moment longer.
  await p
    .waitForFunction(
      () => getComputedStyle(document.querySelector(".wipe")).visibility === "hidden",
      null,
      { timeout: 4000 },
    )
    .then(
      () => true,
      () => false,
    ),
);
await p.goBack();
await p.waitForTimeout(800);
ok("back button works", new URL(p.url()).pathname === "/");
// contact panel
await p.locator("[data-talk]:visible").first().click();
await p.waitForTimeout(700);
const dlg = p.locator("dialog.talk");
ok("contact panel opens", await dlg.isVisible());
ok(
  "focus is inside the panel",
  await p.evaluate(() => Boolean(document.activeElement.closest("dialog"))),
);
await p.keyboard.press("Escape");
await p.waitForTimeout(700);
ok("Escape closes it", !(await dlg.isVisible()));
ok(
  "focus returns to the button",
  await p.evaluate(() => document.activeElement.matches("[data-talk]")),
);
await p.locator("[data-talk]:visible").first().click();
await p.waitForTimeout(600);
await dlg.getByText("Write to us", { exact: true }).click();
await p.waitForTimeout(400);
const send = dlg.getByRole("button", { name: /send message/i });
await send.click();
await p.waitForTimeout(300);
ok(
  "empty form shows errors",
  (await dlg.locator(".err").count()) === 4,
  await dlg.locator(".err").allInnerTexts(),
);
ok(
  "focus goes to the first problem",
  await p.evaluate(() => document.activeElement.name === "name"),
);
await dlg.locator('[name="name"]').fill("Test Person");
await dlg.locator('[name="email"]').fill("wrong@");
await dlg.locator('[name="message"]').fill("I need a small test website please.");
await send.click();
await p.waitForTimeout(200);
ok("wrong email is explained", /incomplete/.test(await dlg.innerText()));
await p.reload();
await p.waitForTimeout(1500);
await p.evaluate(() =>
  window.dispatchEvent(new CustomEvent("lynorm:talk", { detail: { view: "form" } })),
);
await p.waitForTimeout(700);
ok(
  "refresh keeps what was typed",
  (await dlg.locator('[name="name"]').inputValue()) === "Test Person",
);
await dlg.locator('[name="email"]').fill("test@example.com");
await dlg.locator('[name="topic"]').selectOption("Web Development");
await p.route("**/api/contact", (r) => r.abort());
await send.click();
await p.waitForTimeout(700);
ok(
  "offline: message is kept and explained",
  /could not reach/i.test(await dlg.innerText()) &&
    (await dlg.locator('[name="message"]').inputValue()).length > 5,
);
await p.unroute("**/api/contact");
await dlg.getByRole("button", { name: /send message/i }).click();
await p.waitForTimeout(1500);
ok(
  "message is sent and the visitor stays on the page",
  /with us/i.test(await dlg.innerText()) && new URL(p.url()).pathname === "/",
);
ok("draft is removed", (await p.evaluate(() => sessionStorage.getItem("lynorm-draft"))) === null);
await p.keyboard.press("Escape");
await p.waitForTimeout(600);
// theme
await p.evaluate(() => window.dispatchEvent(new Event("noop")));
if (phone) {
  await p.getByRole("button", { name: /menu/i }).first().click();
  await p.waitForTimeout(700);
}
await p
  .getByRole("button", { name: /light|dark|theme/i })
  .locator("visible=true")
  .first()
  .click();
await p.waitForTimeout(400);
const t = await p.evaluate(() => document.documentElement.dataset.theme || "story");
await p.reload();
await p.waitForTimeout(800);
ok(
  `theme (${t}) is remembered`,
  t === "light" && (await p.evaluate(() => document.documentElement.dataset.theme)) === "light",
);
// work filter
await p.goto(base + "/work");
await p.waitForTimeout(900);
await p.locator(".filter").getByText("Video").click();
await p.waitForTimeout(500);
ok(
  "work filter works and is in the address",
  p.url().includes("type=video") && (await p.locator(".cols .pj").count()) === 3,
  await p.locator(".cols .pj").count(),
);
// keyboard
await p.goto(base + "/contact");
await p.waitForTimeout(800);
await p.keyboard.press("Tab");
ok(
  "first Tab offers Skip to content",
  /skip/i.test(await p.evaluate(() => document.activeElement.textContent)),
);
ok("no console errors", log.filter((l) => !/ERR_FAILED/.test(l)).length === 0, log);
// no JavaScript
const n = await (await b.newContext({ ...opt, javaScriptEnabled: false })).newPage();
await n.goto(base + "/contact");
ok(
  "without JavaScript the form cannot leak into the address",
  await n.locator('main button[class*="btn-main"]').last().isDisabled(),
);
ok(
  "without JavaScript the words are visible",
  (await n.locator("h1").innerText()).length > 5 && (await n.locator("noscript").count()) >= 0,
);
console.log(w, fails ? `${fails} FAILED` : "all good");
await b.close();
