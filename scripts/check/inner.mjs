// Walks through Work, a project, About, Contact, a legal page, the services menu and Norm like a visitor.
// Usage: PORT=3211 PART=menu|work|about|contact node scripts/check/inner.mjs <width> [story|light]
import { chromium } from "playwright";
const [w = "1340", theme = "story"] = process.argv.slice(2),
  W = +w,
  phone = W < 760,
  base = `http://localhost:${process.env.PORT || 3211}`,
  part = process.env.PART || "";
const b = await chromium.launch({ channel: "chrome" });
const c = await b.newContext({
  viewport: { width: W, height: phone ? 780 : 627 },
  isMobile: phone,
  hasTouch: phone,
});
await c.addInitScript((t) => localStorage.setItem("lynorm-theme", t), theme);
const p = await c.newPage();
let bad = 0;
const say = (what, ok, more = "") => {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${more !== "" ? `  (${more})` : ""}`);
};
p.on("pageerror", (e) => say("no script error", false, e.message.slice(0, 160)));
p.on(
  "console",
  (m) => m.type() === "error" && say("no console error", false, m.text().slice(0, 160)),
);
const open = async (path) => {
  await p.goto(base + path, { waitUntil: "load" });
  await p.waitForTimeout(1500);
};
const to = async (sel, off = 0) => {
  await p
    .locator(sel)
    .first()
    .evaluate(
      (e, o) =>
        scrollTo({
          top: e.getBoundingClientRect().top + scrollY + innerHeight * o,
          behavior: "instant",
        }),
      off,
    );
  await p.waitForTimeout(900);
};
const press = (l) => (phone ? l.tap() : l.click());

if (!part || part === "menu") {
  await open("/work");
  if (phone) {
    await press(p.locator(".head-menu"));
    await p.waitForTimeout(900);
    say(
      "phone menu lists the pages",
      await p
        .locator('dialog[open] a[href="/services"], [role="dialog"] a[href="/services"]')
        .first()
        .isVisible(),
    );
    await p.keyboard.press("Escape");
    await p.waitForTimeout(700);
  } else {
    const links = p.locator('.ns a[href^="/services/"]');
    await p.locator('.ns a[href="/services"]').first().hover();
    await p.waitForTimeout(700);
    say(
      "hover opens all seven services",
      (await links.count()) === 7 && (await links.first().isVisible()),
    );
    await links.nth(4).hover();
    await p.waitForTimeout(400);
    const href = await links.nth(4).getAttribute("href");
    await links.nth(4).click();
    await p.waitForURL("**" + href, { timeout: 8000 });
    await p.waitForTimeout(1200);
    say("a service in the list opens its page", new URL(p.url()).pathname === href, href);
    await p.mouse.move(W / 2, 500);
    await p.waitForTimeout(900);
    say("the list closes when the pointer leaves", !(await links.first().isVisible()));
    await p.locator(".ns button").focus();
    await p.keyboard.press("Enter");
    await p.waitForTimeout(500);
    say(
      "the arrow opens it from the keyboard",
      (await p.locator(".ns button").getAttribute("aria-expanded")) === "true" &&
        (await links.first().isVisible()),
    );
    await p.keyboard.press("Tab");
    say(
      "Tab goes into the list",
      await p.evaluate(() =>
        Boolean(
          document.activeElement?.closest(".ns") &&
          document.activeElement.getAttribute("href")?.startsWith("/services/"),
        ),
      ),
    );
    await p.keyboard.press("Escape");
    await p.waitForTimeout(500);
    say("Escape closes it", !(await links.first().isVisible()));
  }
  const place = () => p.locator(".peek").getAttribute("data-place");
  await open("/about");
  await p.waitForTimeout(2600);
  say("Norm looks out", (await place()) === "peek");
  await p.evaluate(() => scrollBy(0, 260));
  // A slow computer tells the page about the scroll a little later.
  const gone = await p
    .locator('.peek[data-place="hide"]')
    .waitFor({ state: "attached", timeout: 1000 })
    .then(() => "hide", place);
  await p.waitForTimeout(1500);
  say(
    "he hides while the page moves and comes back",
    gone === "hide" && (await place()) === "peek",
    `${gone}, ${await place()}`,
  );
  const h = await p.locator(".peek-hit").boundingBox();
  if (!phone) {
    await p.mouse.move(h.x + h.width * 0.4, h.y + h.height * 0.5, { steps: 4 });
    await p.waitForTimeout(700);
    say(
      "a pointer brings him out",
      (await p.locator(".peek").getAttribute("data-near")) === "true",
    );
    await p.mouse.click(h.x + h.width * 0.4, h.y + h.height * 0.5);
  } else await p.touchscreen.tap(h.x + h.width * 0.4, h.y + h.height * 0.5);
  await p.waitForTimeout(1600);
  say("a click opens his answers", await p.locator("#ask-input").isVisible());
  await p.fill("#ask-input", "do you make online stores");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(1500);
  say(
    "he answers",
    (await p.locator(".say").count()) >= 2,
    (await p.locator(".say").last().innerText()).slice(0, 70),
  );
  await p.keyboard.press("Escape");
  await p.waitForTimeout(700);
  say(
    "Escape closes him",
    !(await p
      .locator("#ask-input")
      .isVisible()
      .catch(() => false)),
  );
}
if (!part || part === "work") {
  await open("/work");
  await to("text=By type of work");
  const cards = p.locator(".cols .pj, .cols article, .cols a[href^='/work/']");
  const all = await cards.count();
  await press(p.locator("a, button", { hasText: /^Video$/ }).first());
  await p.waitForTimeout(1200);
  const some = await cards.count();
  say("the filter shows only one type", some > 0 && some < all, `${all} then ${some}`);
  await p.reload();
  await p.waitForTimeout(1500);
  say("the filter survives a refresh", (await cards.count()) === some, p.url().replace(base, ""));
  const first = p.locator(".cols a[href^='/work/']").first(),
    href = await first.getAttribute("href");
  await first.scrollIntoViewIfNeeded();
  await press(first);
  await p.waitForURL("**" + href, { timeout: 8000 });
  await p.waitForTimeout(1500);
  say("a card opens its project", (await p.locator("h1").count()) === 1, href);
  await to(".sv-next");
  const next = p.locator(".sv-next a, a.sv-next").first();
  const nh = await next.getAttribute("href");
  await press(next);
  await p.waitForURL("**" + nh, { timeout: 8000 });
  say("the door opens the next project", true, nh);
  await p.goBack();
  await p.waitForTimeout(1200);
  say("back returns", new URL(p.url()).pathname === href);
}
if (!part || part === "about") {
  await open("/about");
  await to(".sq", 0.05);
  const from = +(await p.locator(".sq-num span").innerText()),
    t0 = await p.locator(".sq").getAttribute("data-square");
  await to(".sq", 1.1);
  const till = +(await p.locator(".sq-num span").innerText());
  say(
    "scrolling turns the corner to 90",
    from < 90 &&
      till === 90 &&
      t0 === "false" &&
      (await p.locator(".sq").getAttribute("data-square")) === "true",
    `${from} to ${till}`,
  );
  await to(".va-list", 0.6);
  const tops = await p.locator(".va-list li").evaluateAll((l) =>
    l.map((e) => {
      const h = e.querySelector("h3"),
        n = e.nextElementSibling;
      return !n || n.getBoundingClientRect().top >= h.getBoundingClientRect().bottom - 2;
    }),
  );
  say("no slab covers the name of the one before", tops.every(Boolean), tops.join(" "));
  say("both founders are there", (await p.locator(".fo-name").count()) === 2);
}
if (!part || part === "contact") {
  await open("/contact");
  const wa = await p
      .locator(".cw a[href*='wa.me']")
      .evaluateAll((l) => l.map((e) => new URL(e.href).pathname)),
    tel = await p.locator(".cw a[href^='tel:']").evaluateAll((l) => l.map((e) => e.href));
  say(
    "both numbers on WhatsApp and call",
    wa.join() === "/923207308858,/923106211049" &&
      tel.join() === "tel:+923207308858,tel:+923106211049",
    wa.concat(tel).join(" "),
  );
  await to(".ct-call", -0.1);
  await press(p.locator(".ct-days button").nth(2));
  await press(p.locator(".ct-hours button").nth(10));
  await p.waitForTimeout(400);
  const words = await p.locator(".ct-ask .btn").innerText();
  await press(p.locator(".ct-ask .btn"));
  await p.waitForTimeout(900);
  const note = await p.locator("dialog[open] textarea").inputValue();
  say("the picked time is in the call request", /6 pm/.test(words) && /at 6 pm/.test(note), note);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(700);
  await to(".wu", -0.05);
  await p.locator(".wu select").selectOption("Video Editing");
  await p.waitForTimeout(500);
  say(
    "the plate follows the chosen service",
    (await p.locator('.wu-stage [data-on="true"] p').innerText()) === "Video Editing",
  );
  await p.locator(".wu button.btn-main").scrollIntoViewIfNeeded();
  await press(p.locator(".wu button.btn-main"));
  await p.waitForTimeout(500);
  say(
    "an empty form explains what is missing",
    (await p.locator(".wu .err").count()) >= 2,
    (await p.locator(".wu .err").allInnerTexts()).join(" / "),
  );
  await p.locator('.wu [name="email"]').fill("not-an-email");
  await p.locator('.wu [name="name"]').fill("Test Visitor");
  await press(p.locator(".wu button.btn-main"));
  await p.waitForTimeout(400);
  say(
    "a wrong email is caught",
    (await p.locator('.wu [name="email"]').getAttribute("aria-invalid")) === "true",
  );
  await p.reload();
  await p.waitForTimeout(1500);
  say(
    "typing survives a refresh",
    (await p.locator('.wu [name="name"]').inputValue()) === "Test Visitor",
  );
  await open("/terms");
  if (!phone) {
    await to(".prose");
    await press(p.locator(".toc a").nth(5));
    await p.waitForTimeout(1600);
    say(
      "the index jumps to its part",
      (await p.locator('.toc a[aria-current="true"]').innerText()) ===
        (await p.locator(".toc a").nth(5).innerText()),
      await p.locator('.toc a[aria-current="true"]').innerText(),
    );
  }
}
await b.close();
console.log(`${w} ${theme} ${part || "all"}: ${bad} wrong`);
process.exitCode = bad ? 1 : 0;
