// Uses the Services page like a visitor: node scripts/check/services.mjs <width> <story|light>
import { chromium } from "playwright";
const [w = "1280", theme = "story"] = process.argv.slice(2),
  W = +w,
  H = W < 760 ? 780 : W < 1080 ? 1024 : 720,
  touch = W < 1080,
  base = `http://localhost:${process.env.PORT || 3211}/services`;
const b = await chromium.launch({ channel: "chrome" }),
  bad = [];
const say = (n, ok, more = "") => {
  if (!ok) bad.push(n);
  console.log(ok ? "ok  " : "FAIL", n, more);
};
const open = async (opt = {}) => {
  const c = await b.newContext({
    viewport: { width: W, height: H },
    hasTouch: touch,
    isMobile: touch,
    ...opt,
  });
  await c.addInitScript((t) => {
    localStorage.setItem("lynorm-theme", t);
    localStorage.setItem("lynorm-tier", "off");
    localStorage.setItem("lynorm-cookies", "no");
  }, theme);
  const p = await c.newPage();
  p.setDefaultTimeout(9000);
  p.on("pageerror", (e) => bad.push("page error: " + e.message));
  p.on("console", (m) => {
    if (m.type() === "error") bad.push("console: " + m.text().slice(0, 160));
  });
  return p;
};
const p = await open(),
  press = (l) => (touch ? l.tap() : l.click());
await p.goto(base);
await p.waitForTimeout(1500);
// How much of an element is really on top, not covered by a scene, a button or the header.
const free = (q) =>
  p.locator(q).evaluateAll((l) =>
    l.every((e) => {
      const r = e.getBoundingClientRect();
      return [0.04, 0.5, 0.96].every((f) => {
        const t = document.elementFromPoint(r.left + r.width * f, r.top + r.height / 2);
        return t && (e.contains(t) || t.contains(e));
      });
    }),
  );
say(
  "all seven services are linked from the opening",
  (await p.locator(".vm-list a[href^='/services/']").count()) === 7,
);
if (W >= 1080)
  say(
    "the seven links are on the first screen and nothing covers them",
    (await free(".vm-list a")) &&
      (await p.locator(".vm-list").evaluate((e) => e.getBoundingClientRect().bottom < innerHeight)),
  );
/** Follows an address such as /services#ai-automation from another page. */
const jump = (id) => p.evaluate((x) => (location.hash = x), id);
const top = (slug) =>
  p
    .locator(`[aria-labelledby="sx-${slug}"]`)
    .evaluate((e) => Math.round(e.getBoundingClientRect().top));
await jump("ai-automation");
await p.waitForTimeout(2600);
say(
  "an address brings its scene",
  Math.abs(await top("ai-automation")) < 12,
  await top("ai-automation"),
);
say(
  "its first part is described",
  (await p.locator(".sx-2 .sx-say p[data-on='true']").count()) === 1,
);
await press(p.locator(".sx-2 .sx-subs button").nth(3));
await p.waitForTimeout(500);
say(
  "another part shows its own line",
  (await p.locator(".sx-2 .sx-say p[data-on='true']").innerText()).startsWith(
    "Search your documents",
  ),
);
const to = async (q, off = 0) => {
  await p.evaluate(
    ([x, o]) =>
      scrollTo({
        top: document.querySelector(x).getBoundingClientRect().top + scrollY + o * innerHeight,
        behavior: "instant",
      }),
    [q, off],
  );
  await p.waitForTimeout(900);
};
// Read every scene to its end before the next one covers it.
await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
await p.waitForTimeout(400);
const seen = await p.evaluate(async () => {
  const out = { 1: 0, 2: 0, 3: 0 },
    end = document.querySelector(".doors-sec").getBoundingClientRect().top + scrollY;
  for (let y = 0; y < end; y += innerHeight * 0.1) {
    scrollTo({ top: y, behavior: "instant" });
    await new Promise((r) => setTimeout(r, 40));
    for (const n of [1, 2, 3]) {
      const a = document.querySelector(`.sx-${n} .ch-act a`),
        r = a.getBoundingClientRect(),
        t = document.elementFromPoint(r.left + 20, r.top + r.height / 2);
      if (r.top > 0 && r.bottom < innerHeight && t && a.contains(t)) out[n]++;
    }
  }
  return out;
});
say(
  "the buttons of every scene can be reached",
  Object.values(seen).every((n) => n > 1),
  JSON.stringify(seen),
);
if (!touch) {
  await p.locator(".sx-1 .ch-act a").first().focus();
  await p.waitForTimeout(500);
  say("the keyboard brings a covered scene back", await free(".sx-1 .ch-act a"));
}
await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
await p.waitForTimeout(500);
await jump("software-development");
await p.waitForTimeout(3000);
const door = () => p.locator('.door[data-open="true"] .door-top').innerText();
say(
  "an address opens its door",
  (await door()).trim() === "Software Development" &&
    (await p.locator('.door[data-open="true"]').count()) === 1,
  await door(),
);
if (touch) await press(p.locator(".door").nth(1).locator("button"));
else await p.locator(".door").nth(3).hover();
await p.waitForTimeout(1500);
say(
  touch ? "a tap opens another" : "the pointer opens another",
  (await door()).trim() === (touch ? "Social Media Management" : "Graphic Design"),
  await door(),
);
say(
  "only the open one can be reached with the keyboard",
  (await p.locator(".door-body[inert]").count()) === 3,
);
say(
  "the open door shows its picture and text",
  await p.locator('.door[data-open="true"]').evaluate((d) => {
    const i = d.querySelector("img"),
      t = d.querySelector(".door-text"),
      r = t.getBoundingClientRect(),
      o = d.getBoundingClientRect();
    return (
      i.naturalWidth > 0 &&
      getComputedStyle(t).opacity === "1" &&
      r.right <= o.right + 2 &&
      r.bottom <= o.bottom + 2 &&
      i.getBoundingClientRect().height > 90
    );
  }),
);
if (W >= 1080)
  say(
    "names on closed doors fit",
    await p.locator('.door:not([data-open="true"])').evaluateAll((l) =>
      l.every((d) => {
        const s = d.querySelector(".door-top span").getBoundingClientRect(),
          o = d.getBoundingClientRect();
        return s.top >= o.top + 4 && s.left >= o.left && s.right <= o.right;
      }),
    ),
  );
await to(".fx", -0.2);
const names = [];
for (const i of [1, 4, 6]) {
  await press(p.locator(".fx-ask").nth(i));
  await p.waitForTimeout(800);
  names.push(await p.locator(".fx-name").innerText());
}
say(
  "each problem names its service",
  names.join() === "AI Automation,Social Media Management,Graphic Design",
  names.join(", "),
);
await press(p.locator(".fx-out .btn-main"));
await p.waitForTimeout(1000);
say(
  "the button opens the talk panel for that service",
  (await p.locator("#talk-title").innerText()).includes("graphic design"),
);
await p.keyboard.press("Escape");
await p.waitForTimeout(600);
say(
  "the answer keeps its words and buttons inside",
  await p.locator(".fx-face").evaluate((f) => {
    const o = f.getBoundingClientRect();
    return [...f.querySelectorAll("p, h3, a, button")].every((e) => {
      const r = e.getBoundingClientRect();
      return r.right <= o.right - 8 && r.bottom <= o.bottom;
    });
  }),
);
if (W >= 900)
  say(
    "the picture covers no words",
    await p.locator(".fx-out").evaluate((f) => {
      const o = f.querySelector(".fx-plate").getBoundingClientRect();
      return [...f.querySelectorAll(".fx-face p, .fx-face h3")].every((e) => {
        const g = document.createRange();
        g.selectNodeContents(e);
        return [...g.getClientRects()].every(
          (r) => r.right < o.left || r.left > o.right || r.top > o.bottom || r.bottom < o.top,
        );
      });
    }),
  );
say(
  "pictures are shown whole",
  await p.locator(".door[data-open='true'] .door-pic, .fx-pic").evaluateAll((l) =>
    l.every((e) => {
      const i = e.querySelector("img");
      return Math.abs(e.offsetWidth / e.offsetHeight - i.naturalWidth / i.naturalHeight) < 0.04;
    }),
  ),
);
say(
  "no sideways scroll",
  await p.evaluate(() => document.documentElement.scrollWidth <= visualViewport.width + 1),
);
await p.reload();
await p.waitForTimeout(1200);
say("refresh in the middle", (await p.locator(".fx").count()) === 1);
await p.goto(base + "#graphic-design");
await p.reload();
await p.waitForTimeout(1500);
say("a shared link opens its door", (await door()).trim() === "Graphic Design");
const q = await open({ reducedMotion: "reduce" });
await q.goto(base);
await q.waitForTimeout(900);
say(
  "reduced motion: plain sections, nothing stuck",
  await q
    .locator(".sx-scene")
    .evaluateAll((l) => l.every((e) => getComputedStyle(e).position === "relative")),
);
const n = await open({ javaScriptEnabled: false });
await n.goto(base);
await n.waitForTimeout(500);
say(
  "without JavaScript the services are still links",
  (await n.locator('main a[href^="/services/"]').count()) >= 7,
);
await b.close();
console.log(bad.length ? `\n${bad.length} to fix:\n` + bad.join("\n") : "\nall good", W, theme);
