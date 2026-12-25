// Uses the opening of every page with mouse and keyboard: node scripts/check/heroes.mjs <width> <story|light> [name,name]
import { chromium } from "playwright";
const S = "/services/",
  all = [
    "/work",
    "/services",
    S + "web-development",
    S + "ai-automation",
    S + "video-editing",
    S + "digital-marketing",
    S + "social-media-management",
    S + "software-development",
    S + "graphic-design",
    "/about",
    "/contact",
    "/questions",
  ];
const [w = "1280", theme = "story", only = all.join()] = process.argv.slice(2),
  W = +w,
  H = W < 760 ? 740 : W < 1080 ? 1100 : 680,
  base = `http://localhost:${process.env.PORT || 3211}`,
  bad = [];
let page = "";
const say = (n, ok, more = "") => {
  if (!ok) bad.push(`${page}: ${n}`);
  console.log(ok ? "ok  " : "FAIL", page, n, more);
};
/** The mean difference of two pictures of the same place, 0 to 255. */
const differ = async (a, b) => {
  const { default: sharp } = await import("sharp"),
    raw = (x) => sharp(x).resize(160).greyscale().raw().toBuffer(),
    [x, y] = await Promise.all([raw(a), raw(b)]);
  return x.reduce((s, v, i) => s + Math.abs(v - y[i]), 0) / x.length;
};
const b = await chromium.launch({
  channel: "chrome",
  ignoreDefaultArgs: ["--enable-unsafe-swiftshader", "--headless"],
  args: ["--headless=new"],
});
// Names work too, such as work or web-development: Git Bash rewrites a leading slash.
for (const name of only.split(",")) {
  page = all.find((x) => x === name || x.endsWith("/" + name)) || name;
  const c = await b.newContext({ viewport: { width: W, height: H } });
  await c.addInitScript((t) => {
    localStorage.setItem("lynorm-theme", t);
    localStorage.setItem("lynorm-cookies", "no");
  }, theme);
  const p = await c.newPage();
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => bad.push(`${page}: page error ${e.message}`));
  p.on("console", (m) => {
    if (m.type() === "error") bad.push(`${page}: console ${m.text().slice(0, 160)}`);
  });
  await p.goto(base + page);
  await p.waitForTimeout(3500);
  say(
    "the title is whole on the first screen",
    await p.locator("h1").evaluate((e) => {
      const g = document.createRange();
      g.selectNodeContents(e);
      return [...g.getClientRects()].every(
        (r) => r.left >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1,
      );
    }),
  );
  say(
    "nothing is wider than the screen",
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  const scene = p.locator("[data-hero] canvas").first(),
    drawn = await scene.count();
  if (drawn) {
    const box = await scene.boundingBox(),
      clip = {
        x: Math.max(0, box.x),
        y: Math.max(0, box.y),
        width: Math.min(W, box.width),
        height: Math.min(H - Math.max(0, box.y), box.height),
      },
      still = await p.screenshot({ clip });
    await p.mouse.move(clip.x + clip.width * 0.3, clip.y + clip.height * 0.4);
    await p.mouse.move(clip.x + clip.width * 0.6, clip.y + clip.height * 0.6, { steps: 8 });
    await p.waitForTimeout(500);
    const d = await differ(still, await p.screenshot({ clip }));
    say("the scene moves", d > 0.15, d.toFixed(2));
  }
  if (page === "/work" && drawn) {
    // Looks for a picture in the passage and opens it.
    let hit = false;
    for (let y = 0.3; y < 0.9 && !hit; y += 0.12)
      for (let x = 0.05; x < 1 && !hit; x += 0.1) {
        await p.mouse.move(W * x, H * y);
        await p.waitForTimeout(90);
        hit = await scene.evaluate((e) => e.style.cursor === "pointer");
      }
    say("a picture answers the pointer", hit);
    await p.mouse.down();
    await p.mouse.up();
    await p.waitForTimeout(2500);
    say(
      "a press opens the picture",
      p.url() !== base + page || (await p.evaluate(() => scrollY > 200)),
      p.url(),
    );
  }
  if (page === "/services" && W >= 900) {
    const at = await scene.boundingBox();
    let lit = 0;
    for (const [x, y] of [
      [0.35, 0.3],
      [0.5, 0.45],
      [0.4, 0.6],
      [0.6, 0.3],
    ]) {
      await p.mouse.click(at.x + at.width * x, at.y + at.height * y);
      await p.waitForTimeout(1600);
      lit = Math.max(lit, await p.locator(".vm-list a[data-out='true']").count());
    }
    say("a box that falls lights its line", lit === 1);
  }
  if (page.endsWith("web-development") && W >= 900) {
    const grip = p.locator(".bw-grip"),
      wide = () => p.locator(".bw").evaluate((e) => e.getBoundingClientRect().width);
    await grip.focus();
    await p.keyboard.press("Home");
    await p.waitForTimeout(700);
    const small = await wide();
    await p.keyboard.press("End");
    await p.waitForTimeout(700);
    const big = await wide();
    say("the keyboard changes the width", big > small + 200, `${small} ${big}`);
    const r = await grip.boundingBox();
    await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
    await p.mouse.down();
    await p.mouse.move(r.x - 300, r.y, { steps: 6 });
    await p.mouse.up();
    await p.waitForTimeout(700);
    say("so does the mouse", (await wide()) < big - 200, await wide());
  }
  if (page.endsWith("graphic-design") && W >= 900) {
    let hit = null;
    for (let y = 0.1; y < 0.8 && !hit; y += 0.03)
      for (let x = 0.05; x < 0.6 && !hit; x += 0.02) {
        await p.mouse.move(W * x, H * y);
        if (await scene.evaluate((e) => /grab|move|pointer/.test(e.style.cursor)))
          hit = [W * x, H * y];
      }
    say("a point of the outline can be found", !!hit, String(hit));
    if (hit) {
      const was = await p.screenshot();
      await p.mouse.down();
      await p.mouse.move(hit[0] + 90, hit[1] + 60, { steps: 6 });
      const d = await differ(was, await p.screenshot());
      await p.mouse.up();
      say("dragging it bends the letter", d > 0.1, d.toFixed(2));
    }
  }
  await c.close();
}
await b.close();
console.log(bad.length ? "\nFAILED\n" + bad.join("\n") : "\nall good");
process.exit(bad.length ? 1 : 0);
