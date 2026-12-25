// Menu, contact panel, custom cursor, reduced motion, no 3D, and (with test IDs in the build) the cookie bar.
// Usage: node scripts/check-extra.mjs [cookies]
import { tmpdir } from "node:os";
import { chromium } from "playwright";
const SHOTS = `${tmpdir()}/lynorm-shots`,
  base = `http://localhost:${process.env.PORT || 3211}`;
const b = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
let fails = 0;
const ok = (n, v, x = "") => {
  if (!v) fails++;
  console.log(v ? "ok  " : "FAIL", n, v ? "" : JSON.stringify(x));
};
const open = async (opt, tier = "off") => {
  const c = await b.newContext(opt);
  await c.addInitScript((t) => t && localStorage.setItem("lynorm-tier", t), tier);
  const p = await c.newPage();
  p.setDefaultTimeout(15000);
  p.on("pageerror", (e) => ok("no script errors", false, e.message));
  return p;
};
const desk = { viewport: { width: 1280, height: 760 } },
  phone = { viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true };
if (process.argv[2] === "cookies") {
  const p = await open(desk);
  const asked = [];
  await p.route(/googletagmanager|google-analytics|facebook/, (r) => {
    asked.push(r.request().url());
    return r.fulfill({ status: 200, contentType: "text/javascript", body: "" });
  });
  await p.goto(base);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${SHOTS}/x-cookie.jpg`, type: "jpeg" });
  ok("nothing is loaded before a choice", asked.length === 0, asked);
  await p.getByRole("button", { name: /decline/i }).click();
  await p.waitForTimeout(800);
  await p.reload();
  await p.waitForTimeout(1500);
  ok(
    "Decline is remembered and loads nothing",
    asked.length === 0 &&
      !(await p
        .getByRole("button", { name: /decline/i })
        .isVisible()
        .catch(() => false)),
    asked,
  );
  await p.getByRole("button", { name: "Cookie choice" }).click();
  await p.waitForTimeout(500);
  await p.getByRole("button", { name: /accept/i }).click();
  await p.waitForTimeout(1500);
  ok(
    "Accept loads both tools",
    asked.some((u) => /googletag/.test(u)) && asked.some((u) => /facebook/.test(u)),
    asked,
  );
  await p.evaluate(() => {
    document.cookie = "_ga=x; path=/";
    document.cookie = "_fbp=x; path=/";
  });
  await p.getByRole("button", { name: "Cookie choice" }).click();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: /decline/i }).click();
  await p.waitForTimeout(1800);
  ok(
    "changing to Decline removes the cookies",
    !/_ga|_fbp/.test(await p.evaluate(() => document.cookie)),
    await p.evaluate(() => document.cookie),
  );
} else
  await Promise.all([
    (async () => {
      const p = await open(desk);
      await p.goto(`${base}/contact`);
      await p.waitForTimeout(1500);
      await p.mouse.move(400, 300, { steps: 4 });
      const btn = p.locator("header [data-talk]").first(),
        r = await btn.boundingBox();
      await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 8 });
      await p.waitForTimeout(1300);
      const c = await p.evaluate(() => {
        const e = document.querySelector(".cursor, .square, [data-cursor]");
        if (!e) return null;
        const q = e.getBoundingClientRect();
        return { x: q.x, y: q.y, w: q.width, h: q.height, o: getComputedStyle(e).opacity };
      });
      console.log("cursor frame", JSON.stringify(c), "button", JSON.stringify(r));
      await p.screenshot({
        path: `${SHOTS}/x-cursor.jpg`,
        type: "jpeg",
        clip: { x: 900, y: 0, width: 380, height: 160 },
      });
      await p.click("header [data-talk]");
      await p.waitForTimeout(1500);
      await p.screenshot({ path: `${SHOTS}/x-talk.jpg`, type: "jpeg" });
    })(),
    (async () => {
      const p = await open(phone);
      await p.goto(base);
      await p.waitForTimeout(1500);
      await p.getByRole("button", { name: /menu/i }).first().click();
      await p.waitForTimeout(1500);
      await p.screenshot({ path: `${SHOTS}/x-menu.jpg`, type: "jpeg" });
      await p.keyboard.press("Escape");
      await p.waitForTimeout(700);
      await p.locator("[data-talk]:visible").first().click();
      await p.waitForTimeout(1500);
      await p.screenshot({ path: `${SHOTS}/x-talk-phone.jpg`, type: "jpeg" });
    })(),
    (async () => {
      const p = await open({ ...desk, reducedMotion: "reduce" }, "full");
      await p.goto(base);
      await p.waitForTimeout(2000);
      ok(
        "reduced motion: a still picture replaces the moving scene",
        (await p.evaluate(() => document.documentElement.dataset.world)) === "still",
      );
      const hidden = await p.evaluate(() =>
        [...document.querySelectorAll('main h1, main h2, main h3, main p, main img:not([alt=""])')]
          .filter((e) => {
            const s = getComputedStyle(e);
            return (
              !e.closest(".vh, [data-show], [hidden], [aria-hidden=true]") &&
              (s.opacity === "0" || s.visibility === "hidden")
            );
          })
          .map((e) => (e.textContent || e.alt).slice(0, 40)),
      );
      ok("reduced motion: all words are visible at once", hidden.length === 0, hidden);
      await p.getByRole("link", { name: "About" }).first().click();
      await p.waitForURL("**/about");
      ok("reduced motion: pages change", true);
      ok(
        "reduced motion: no video plays by itself",
        await p.evaluate(() => [...document.querySelectorAll("video")].every((v) => v.paused)),
      );
    })(),
  ]);
if (process.argv[2] !== "cookies") {
  const n = await chromium.launch({
    channel: "chrome",
    args: ["--disable-gpu", "--disable-3d-apis", "--disable-software-rasterizer"],
  });
  const p = await n.newPage(desk);
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await p.goto(base);
  await p.waitForTimeout(2500);
  // Without a graphics card the plain renderer draws the same scene, and if that fails too the picture stays.
  const drawn = await p.evaluate(() => {
    const w = document.documentElement.dataset.world,
      c = [...document.querySelectorAll("canvas")].find(
        (x) => x.getBoundingClientRect().width > innerWidth * 0.8,
      );
    if (w === "still") return "still";
    if (w !== "live" || !c) return "nothing";
    const t = document.createElement("canvas");
    t.width = t.height = 40;
    const x = t.getContext("2d");
    x.drawImage(c, 0, 0, 40, 40);
    const d = x.getImageData(0, 0, 40, 40).data,
      s = new Set();
    for (let i = 0; i < d.length; i += 4)
      if (d[i + 3] > 200) s.add(`${d[i] >> 4},${d[i + 1] >> 4},${d[i + 2] >> 4}`);
    return s.size > 12 ? "live" : "blank";
  });
  ok(
    "no 3D support: the scene or its picture is shown",
    drawn === "still" || drawn === "live",
    drawn,
  );
  ok("no 3D support: the page still works", errs.length === 0, errs);
  await n.close();
}
console.log(fails ? `${fails} FAILED` : "all good");
await b.close();
