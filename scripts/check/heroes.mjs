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
    "/refund",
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
  if (page === "/work") {
    const name = () => p.locator(".sf-now strong").textContent(),
      first = await name();
    await p.getByRole("button", { name: "Next project" }).click();
    await p.waitForTimeout(900);
    const second = await name();
    say("the next button brings another project", second !== first, `${first}, ${second}`);
    await p.getByRole("button", { name: "Previous project" }).click();
    await p.waitForTimeout(1200);
    say("the previous button goes back", (await name()) === first);
    const r = await p.locator(".sf-row").boundingBox(),
      mid = [r.x + r.width / 2, r.y + r.height / 2];
    await p.mouse.move(...mid);
    await p.mouse.down();
    await p.mouse.move(mid[0] - r.width * 0.45, mid[1], { steps: 8 });
    await p.mouse.up();
    await p.waitForTimeout(1300);
    say(
      "the shelf can be dragged and opens nothing",
      p.url() === base + page && (await name()) !== first,
    );
    // A picture that already faces the visitor opens.
    await p.mouse.click(...mid);
    await p.waitForTimeout(3000);
    say(
      "a press opens the picture in front",
      p.url() !== base + page || (await p.evaluate(() => scrollY > 200)),
      p.url(),
    );
  }
  if (page === "/services")
    say("the seven services are listed", (await p.locator(".sx-index a").count()) === 7);
  if (page.endsWith("web-development")) {
    const open = () =>
      p.locator(".wx-set").evaluate((e) => +getComputedStyle(e).getPropertyValue("--open"));
    say("the page comes apart", (await open()) > 0.9, await open());
    await p.evaluate(() => scrollTo({ top: innerHeight * 0.7, behavior: "instant" }));
    await p.waitForTimeout(1500);
    say("scrolling puts it together", (await open()) < 0.1, await open());
  }
  if (page.endsWith("video-editing")) {
    const place = () =>
      p.locator(".ve-run").evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).m41);
    const a = await place();
    await p.waitForTimeout(700);
    say("the timeline runs", (await place()) !== a);
    const seen = new Set();
    for (let i = 0; i < 30 && seen.size < 2; i++) {
      seen.add(await p.locator(".ve-screen video[data-on='true']").getAttribute("src"));
      await p.waitForTimeout(250);
    }
    say("the screen cuts to the other clip", seen.size === 2);
    const d = await p.locator(".ve-desk").boundingBox();
    if (d.y + d.height / 2 < H) {
      const x0 = W * 0.6,
        y0 = d.y + d.height / 2;
      await p.mouse.move(x0, y0);
      await p.mouse.down();
      await p.waitForTimeout(150);
      const from = await place();
      await p.mouse.move(x0 + 60, y0, { steps: 5 });
      await p.waitForTimeout(250);
      const by = (await place()) - from;
      say("the timeline follows the hand", Math.abs(by - 60) < 4 || by < -400, by.toFixed(1));
      await p.mouse.up();
    }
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
