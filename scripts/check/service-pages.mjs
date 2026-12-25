// Uses the service pages like a visitor: node scripts/check/service-pages.mjs <width> <story|light> [slug,slug]
import { chromium } from "playwright";
const all = [
  "web-development",
  "ai-automation",
  "video-editing",
  "digital-marketing",
  "social-media-management",
  "software-development",
  "graphic-design",
];
const [w = "1280", theme = "story", only = all.join()] = process.argv.slice(2),
  W = +w,
  H = W < 760 ? 780 : W < 1080 ? 1024 : W === 1340 ? 627 : 720,
  touch = W < 1080,
  base = `http://localhost:${process.env.PORT || 3211}/services/`;
const b = await chromium.launch({ channel: "chrome" }),
  bad = [];
let page = "";
const say = (n, ok, more = "") => {
  if (!ok) bad.push(`${page}: ${n}`);
  if (!ok) console.log("FAIL", page, n, more);
};
const open = async (opt = {}) => {
  const c = await b.newContext({
    viewport: { width: W, height: H },
    hasTouch: touch,
    isMobile: touch,
    ...opt,
  });
  if (opt.javaScriptEnabled !== false)
    await c.addInitScript((t) => {
      localStorage.setItem("lynorm-theme", t);
      localStorage.setItem("lynorm-tier", "off");
      localStorage.setItem("lynorm-cookies", "no");
    }, theme);
  const p = await c.newPage();
  p.setDefaultTimeout(9000);
  p.on("pageerror", (e) => bad.push(`${page}: page error ${e.message}`));
  p.on("console", (m) => {
    if (m.type() === "error") bad.push(`${page}: console ${m.text().slice(0, 160)}`);
  });
  return p;
};
const demo = {
  "digital-marketing": async (p, press) => {
    await press(p.locator(".mk .switch button").nth(1));
    await p.waitForTimeout(1900);
    say(
      "the ad example takes over",
      (await p.locator(".mk-1 .mk-name").innerText()) === "They see an ad" &&
        (await p.locator(".mk-3 .bub").first().innerText()).includes("green one"),
    );
  },
  "social-media-management": async (p, press) => {
    say("the first post is already approved", await p.locator(".wk-text .btn").isDisabled());
    for (const i of [1, 2, 3, 4]) {
      await press(p.locator(".wk-days button").nth(i));
      await press(p.locator(".wk-text .btn"));
      await p.waitForTimeout(120);
    }
    say(
      "approving every post finishes the week",
      (await p.locator(".wk-note").innerText()).startsWith("The week is approved"),
      await p.locator(".wk-note").innerText(),
    );
  },
  "software-development": async (p, press) => {
    const cut = () => p.locator(".sh-frame").evaluate((e) => +e.style.getPropertyValue("--cut"));
    await press(p.locator(".sh .switch button").first());
    say("the spreadsheet can fill the frame", (await cut()) === 100);
    const r = await p.locator(".sh-in").boundingBox();
    if (touch) {
      await p.touchscreen.tap(r.x + r.width * 0.2, r.y + r.height / 2);
      await p.waitForTimeout(200);
    } else {
      await p.mouse.move(r.x + r.width * 0.95, r.y + r.height / 2);
      await p.mouse.down();
      await p.mouse.move(r.x + r.width * 0.2, r.y + r.height / 2, { steps: 6 });
      await p.mouse.up();
    }
    say("the line follows the hand", (await cut()) < 40, await cut());
    await p.locator(".sh input").focus();
    const was = await cut();
    await p.keyboard.press("ArrowRight");
    say("the arrow keys move it", (await cut()) === was + 1);
  },
  "graphic-design": async (p, press) => {
    const look = () =>
      p
        .locator(".lk")
        .evaluate(
          (e) => e.style.getPropertyValue("--k-dark") + e.querySelector("path").getAttribute("d"),
        );
    const was = await look();
    await press(p.locator(".lk .switch button").nth(2));
    await press(p.locator(".lk-colors button").nth(1));
    const now = await look();
    say(
      "mark and colors change on every piece",
      now !== was &&
        now.startsWith("#17342c") &&
        (await p
          .locator(".lk-board path")
          .evaluateAll((l) => new Set(l.map((x) => x.getAttribute("d"))).size)) === 2,
    );
    say(
      "every piece keeps its words inside",
      await p.locator(".lk .slab").evaluateAll((l) =>
        l.every((e) => {
          const o = e.getBoundingClientRect();
          return [...e.children].every((x) => {
            const r = x.getBoundingClientRect();
            return (
              r.left >= o.left - 1 &&
              r.right <= o.right + 1 &&
              r.top >= o.top - 1 &&
              r.bottom <= o.bottom + 1
            );
          });
        }),
      ),
    );
  },
  "web-development": async (p, press) => {
    await press(p.locator(".site-tabs button").nth(1));
    await p.waitForTimeout(300);
    say(
      "the second website opens",
      (await p.locator(".demo-live a").getAttribute("aria-label")).includes("Focus TV"),
    );
  },
  "ai-automation": async (p, press) => {
    await press(p.locator(".ai-tools .switch button").nth(1));
    await p.waitForTimeout(400);
    say(
      "the refund example opens",
      (await p.locator(".wf-bar b").innerText()) === "Refund workflow",
    );
  },
  "video-editing": async (p) => {
    await p.locator(".film-range").focus();
    await p.keyboard.press("ArrowRight");
    say("the film has its slider", (await p.locator(".film video").count()) === 1);
  },
};
for (const slug of only.split(",")) {
  page = slug;
  const p = await open(),
    press = (l) => (touch ? l.tap() : l.click());
  const to = async (q, off = 0, t = 700) => {
    await p.evaluate(
      ([x, o]) =>
        scrollTo({
          top: document.querySelector(x).getBoundingClientRect().top + scrollY + o * innerHeight,
          behavior: "instant",
        }),
      [q, off],
    );
    await p.waitForTimeout(t);
  };
  await p.goto(base + slug);
  await p.waitForTimeout(900);
  say(
    "the opening fits on the first screen",
    await p
      .locator(".sv-head .btn")
      .evaluate((e) => e.getBoundingClientRect().bottom < innerHeight),
  );
  say(
    "the opening picture stays clear of the words",
    await p.evaluate(() => {
      const a = document.querySelector(".sv-still").getBoundingClientRect();
      return [
        ...document.querySelectorAll(".sv-head h1 span span, .sv-head .lead, .sv-head .btn"),
      ].every((e) => {
        const g = document.createRange();
        g.selectNodeContents(e);
        return [...g.getClientRects()].every(
          (r) => r.right <= a.left + 60 || r.top >= a.bottom - 6,
        );
      });
    }),
  );
  await press(p.locator(".sv-head .btn"));
  await p.waitForTimeout(900);
  say("the button opens the talk panel", (await p.locator("#talk-title").innerText()).length > 4);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(600);
  await to(".sv-demo", 0.05, 900);
  await demo[slug](p, press);
  // Walk along the plates. Each one has to be whole on the screen at some moment, with its words uncovered.
  const walk = await p.evaluate(async () => {
    const el = document.querySelector(".rl"),
      plates = [...el.querySelectorAll(".rl-plate")],
      seen = plates.map(() => false),
      top = el.getBoundingClientRect().top + scrollY,
      room = el.offsetHeight - innerHeight;
    for (let k = 0; k <= 24; k++) {
      scrollTo({ top: top + (room * k) / 24, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 70));
      plates.forEach((e, i) => {
        const r = e.getBoundingClientRect(),
          t = e.querySelector("p").getBoundingClientRect();
        if (r.left >= -1 && r.right <= innerWidth + 1 && r.top >= 0 && t.bottom <= innerHeight) {
          const hit = document.elementFromPoint(t.left + 4, t.bottom - 4);
          if (hit && e.contains(hit)) seen[i] = true;
        }
      });
    }
    const edge = el.nextElementSibling.querySelector(".edge")?.getBoundingClientRect(),
      last = plates.at(-1).querySelector("p").getBoundingClientRect();
    return {
      on: el.dataset.on,
      seen,
      clear: !edge || edge.top >= last.bottom - 2,
      spill: plates
        .filter((e) => {
          const h = e.querySelector("h3").getBoundingClientRect(),
            t = e.querySelector("p").getBoundingClientRect(),
            r = e.getBoundingClientRect();
          return t.top < h.bottom + 6 || t.bottom > r.bottom || h.right > r.right || h.top < r.top;
        })
        .map((e) => e.innerText.slice(0, 20)),
    };
  });
  say("every plate can be read", walk.seen.every(Boolean), JSON.stringify(walk.seen));
  say("the next section does not cover the last plate", walk.clear);
  say("words fit on the plates", !walk.spill.length, walk.spill.join());
  say(
    "the picture is whole",
    await p.locator(".rl-pic").evaluate((e) => {
      const i = e.querySelector("img");
      return (
        i.naturalWidth > 0 &&
        Math.abs(e.offsetWidth / e.offsetHeight - i.naturalWidth / i.naturalHeight) < 0.03
      );
    }),
  );
  await to(".suits .btn", -0.6);
  say(
    "the lines are lit once read",
    await p
      .locator(".fit li")
      .evaluateAll((l) => l.every((e) => +getComputedStyle(e).getPropertyValue("--p") > 0.4)),
    await p
      .locator(".fit li")
      .evaluateAll((l) => l.map((e) => getComputedStyle(e).getPropertyValue("--p")).join()),
  );
  await to(".stair", W < 900 ? -0.1 : -0.15);
  say(
    "every step has risen",
    W < 900 ||
      (await p
        .locator(".stair li")
        .evaluateAll((l) =>
          l.every((e) => Math.abs(new DOMMatrix(getComputedStyle(e).transform).m42) < 1),
        )),
  );
  say(
    "steps keep clear of the title",
    await p.evaluate(() => {
      const rects = (e) => {
          const o = [],
            t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT),
            g = document.createRange();
          while (t.nextNode()) {
            g.selectNodeContents(t.currentNode);
            o.push(...g.getClientRects());
          }
          return o;
        },
        a = rects(document.querySelector("#st-title"));
      return [...document.querySelectorAll(".stair h3")].every((e) =>
        rects(e).every((r) =>
          a.every((q) => r.top >= q.bottom - 2 || r.left >= q.right || r.bottom <= q.top),
        ),
      );
    }),
  );
  await to(".faq", -0.3);
  await press(p.locator(".faq summary").nth(1));
  await p.waitForTimeout(600);
  say(
    "a question opens and the other closes",
    (await p.locator(".faq details[open]").count()) === 1 &&
      (await p
        .locator(".faq details")
        .nth(1)
        .evaluate((e) => e.open)),
  );
  say(
    "no sideways scrolling",
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
  );
  await p.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 60));
    }
  });
  await p.waitForTimeout(500);
  const gone = await p.evaluate(() =>
    [...document.querySelectorAll("main img")]
      .filter((i) => i.complete && !i.naturalWidth)
      .map((i) => i.src),
  );
  say("every picture loads", !gone.length, gone.join());
  await to(".sv-next", -0.2);
  await p.reload();
  await p.waitForTimeout(700);
  say("a refresh keeps the page working", (await p.locator("h1").count()) === 1);
  await to(".sv-next", -0.2);
  await press(p.locator(".sv-next"));
  await p.waitForURL((u) => !u.pathname.endsWith(slug));
  say("the next service opens", p.url().endsWith(all[(all.indexOf(slug) + 1) % 7]), p.url());
  await p.context().close();
}
if (only.includes("web-development")) {
  for (const [name, opt] of [
    ["reduced motion", { reducedMotion: "reduce" }],
    ["no JavaScript", { javaScriptEnabled: false }],
  ]) {
    page = name;
    const p = await open(opt);
    await p.goto(base + "web-development");
    await p.waitForTimeout(700);
    const r = await p
      .evaluate(() => ({
        wide: document.documentElement.scrollWidth <= innerWidth + 1,
        plates: [...document.querySelectorAll(".rl-plate")].every((e) => {
          const r = e.getBoundingClientRect();
          return r.left >= 0 && r.right <= innerWidth + 1 && r.height > 100;
        }),
        steps: [...document.querySelectorAll(".stair li")].every((e) => {
          const t = getComputedStyle(e).transform;
          return t === "none" || Math.abs(new DOMMatrix(t).m42) < 1;
        }),
      }))
      .catch((e) => ({ error: e.message }));
    say("plates and steps all show", r.wide && r.plates && r.steps, JSON.stringify(r));
    await p.context().close();
  }
}
await b.close();
console.log(
  bad.length ? `${bad.length} problems\n${bad.join("\n")}` : `all good at ${W} ${theme}: ${only}`,
);
process.exit(bad.length ? 1 : 0);
