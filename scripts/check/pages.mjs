// Opens every page at one width and reports overflow, console errors, missing files, unloaded pictures and accessibility problems.
// Usage: PORT=3211 node scripts/check/pages.mjs <width> [story|light] [axe]
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
const [w = "1280", theme = "story", axe] = process.argv.slice(2);
const base = `http://localhost:${process.env.PORT || 3211}`;
const axeSrc = axe ? readFileSync("node_modules/axe-core/axe.min.js", "utf8") : "";
const pages = [
  "/",
  "/services",
  "/services/web-development",
  "/services/ai-automation",
  "/services/video-editing",
  "/services/digital-marketing",
  "/services/social-media-management",
  "/services/software-development",
  "/services/graphic-design",
  "/work",
  "/work?type=video",
  "/work/school-software",
  "/work/food-point",
  "/work/lead-engine",
  "/work/university-of-sahiwal",
  "/work/korrin-tiles",
  "/work/low-tide",
  "/work/long-table",
  "/work/norrelby",
  "/about",
  "/contact",
  "/questions",
  "/privacy",
  "/terms",
  "/nope",
];
const b = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const phone = +w < 760;
const c = await b.newContext({
  viewport: { width: +w, height: phone ? 780 : 800 },
  isMobile: phone,
  hasTouch: phone,
  bypassCSP: Boolean(axe),
});
await c.addInitScript((t) => {
  localStorage.setItem("lynorm-theme", t);
  localStorage.setItem("lynorm-tier", "off");
}, theme);
let bad = 0;
async function visit(path) {
  const p = await c.newPage();
  p.setDefaultNavigationTimeout(60000);
  const log = [];
  p.on(
    "console",
    (m) =>
      ["error", "warning"].includes(m.type()) &&
      !(path === "/nope" && /404/.test(m.text())) &&
      // Notes of the graphics driver and of a computer without a loudspeaker
      !/GL Driver Message|AudioContext encountered/.test(m.text()) &&
      log.push(m.text().slice(0, 200)),
  );
  p.on("pageerror", (e) => log.push("ERR " + e.message.slice(0, 200)));
  p.on(
    "response",
    (r) =>
      r.status() >= 400 &&
      path !== "/nope" &&
      log.push(`${r.status()} ${r.url().replace(base, "")}`),
  );
  await p.goto(base + path, { waitUntil: "load" });
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 700) {
    await p.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), y);
    await p.waitForTimeout(60);
  }
  await p.waitForTimeout(500);
  const r = await p.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out = {
      over: document.documentElement.scrollWidth - vw,
      h1: document.querySelectorAll("h1").length,
      title: document.title,
      wide: [],
      pics: [],
      small: [],
      cut: [],
    };
    document.querySelectorAll("main *, footer *").forEach((e) => {
      const s = getComputedStyle(e);
      const b = e.getBoundingClientRect();
      if (
        b.width &&
        b.right > vw + 2 &&
        s.position !== "absolute" &&
        !e.closest(
          "svg, .hero h1, [data-cursor-drag], .stage, .dials, .edge, .peek, .rev-stage, .trail, .slab, .stage-top, .film, .door, .dv-view, .sx-pic, .rc-slot, .site",
        )
      )
        out.wide.push(e.className || e.tagName);
      if (
        /^(H1|H2|H3|P|A|BUTTON|DT|DD)$/.test(e.tagName) &&
        e.scrollWidth > e.clientWidth + 3 &&
        s.display !== "inline" &&
        e.clientWidth &&
        !e.closest(".vh, .ways, .svc-list, .hero h1, .wf-node, .dials") &&
        !e.classList.contains("vh")
      )
        out.cut.push(`${e.tagName}.${e.className}: ${e.textContent.slice(0, 30)}`);
    });
    document.querySelectorAll("img").forEach((i) => {
      if (
        i.getBoundingClientRect().width &&
        (!i.complete || !i.naturalWidth) &&
        i.loading !== "lazy"
      )
        out.pics.push(i.src);
    });
    document.querySelectorAll("button, .btn, .field input, .field select").forEach((e) => {
      const b = e.getBoundingClientRect();
      if (b.width && b.height && (b.height < 24 || b.width < 24) && !e.closest(".vh, p"))
        out.small.push(
          `${e.className || e.tagName} ${Math.round(b.width)}x${Math.round(b.height)}`,
        );
    });
    for (const k of ["wide", "cut", "small", "pics"]) out[k] = [...new Set(out[k])].slice(0, 5);
    return out;
  });
  let ax = [];
  if (axe) {
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await p.addScriptTag({ content: axeSrc });
    ax = await p.evaluate(async () =>
      (
        await window.axe.run(document, {
          runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"],
        })
      ).violations.map(
        (v) =>
          `${v.impact} ${v.id} x${v.nodes.length}: ${v.nodes[0].target} ${(v.nodes[0].any[0]?.message || "").slice(0, 140)}`,
      ),
    );
  }
  const issues = {
    ...(r.over > 0 && { over: r.over }),
    ...(r.h1 !== 1 && { h1: r.h1 }),
    ...Object.fromEntries(
      ["wide", "cut", "small", "pics"].filter((k) => r[k].length).map((k) => [k, r[k]]),
    ),
    ...(log.length && { log: [...new Set(log)].slice(0, 5) }),
    ...(ax.length && { ax }),
  };
  if (Object.keys(issues).length) {
    bad++;
    console.log(path, JSON.stringify(issues, null, 1));
  }
  await p.close();
}
// PART=1/2 runs every other page, PART=2/2 the rest.
const [part, of] = (process.env.PART || "1/1").split("/").map(Number);
const mine = pages.filter((_, i) => i % of === part - 1);
for (let i = 0; i < mine.length; i += 2) await Promise.all(mine.slice(i, i + 2).map(visit));
console.log(`${w} ${theme}: ${mine.length} pages, ${bad} with something to look at`);
// Chrome can take minutes to close on a busy computer.
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 3000))]);
process.exit(0);
