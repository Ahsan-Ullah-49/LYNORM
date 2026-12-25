// Uses the home page like a visitor: PART=1 node scripts/check/home.mjs <width> <story|light> [tier]
// PART=1 is the top half, PART=2 the bottom half, without PART it does both.
import { chromium } from "playwright";
const [w = "1280", theme = "story", tier = "off"] = process.argv.slice(2);
const W = Number(w),
  phone = W < 760,
  base = `http://localhost:${process.env.PORT || 3211}`;
const b = await chromium.launch({
  channel: "chrome",
  args: ["--autoplay-policy=no-user-gesture-required"],
});
const c = await b.newContext({
  viewport: { width: W, height: phone ? 780 : 760 },
  hasTouch: phone,
  isMobile: phone,
});
await c.addInitScript(
  ([t, r]) => {
    localStorage.setItem("lynorm-theme", t);
    localStorage.setItem("lynorm-tier", r);
  },
  [theme, tier],
);
const p = await c.newPage();
p.setDefaultTimeout(9000);
const part = process.env.PART || "";
const bad = [],
  say = (n, ok, more = "") => {
    if (!ok) bad.push(n);
    console.log(ok ? "ok  " : "FAIL", n, more);
  };
p.on("pageerror", (e) => bad.push("page error: " + e.message));
p.on("console", (m) => {
  if (m.type() === "error") bad.push("console: " + m.text().slice(0, 160));
});
const press = (l) => (phone ? l.tap() : l.click());
const see = async (q, off = 0) => {
  await p.evaluate(
    ([s, o]) =>
      window.scrollTo(
        0,
        document.querySelector(s).getBoundingClientRect().top + scrollY + o * innerHeight,
      ),
    [q, off],
  );
  await p.waitForTimeout(650);
};
await p.goto(base + "/");
const no = p.getByRole("button", { name: "Decline" });
if (await no.count()) await press(no.first());
await p.waitForTimeout(500);
say(
  "headline",
  (await p.locator("h1").getAttribute("aria-label")) === "Make your business hard to ignore.",
);
if (W < 1080)
  say(
    "phone hero is centered with the buttons under the words",
    await p.evaluate(() => {
      const h = document.querySelector("h1").getBoundingClientRect(),
        a = document.querySelector(".hero-act").getBoundingClientRect(),
        mid = innerWidth / 2;
      return (
        Math.abs(h.x + h.width / 2 - mid) < 4 &&
        Math.abs(a.x + a.width / 2 - mid) < 4 &&
        a.top - h.bottom < 160 &&
        a.bottom < innerHeight
      );
    }),
  );

if (part !== "2") {
  if (W < 900) {
    await press(p.getByRole("button", { name: "Open menu" }));
    await p.waitForTimeout(1300);
    say(
      "menu opens with five pages",
      (await p.locator(".menu-nav a").count()) === 5 &&
        (await p.locator(".menu-nav a").first().isVisible()),
    );
    await press(p.getByRole("button", { name: "Close menu" }));
    await p.waitForTimeout(800);
    say("menu closes", !(await p.locator(".menu").isVisible()));
  } else {
    const l = p.locator(".head-nav a").nth(1),
      first = l.locator(".roll > span").first();
    await l.hover();
    await p.waitForTimeout(600);
    say(
      "menu word rolls",
      (await first.evaluate((e) => getComputedStyle(e).transform)) !== "none",
      await l
        .locator(".roll > span")
        .nth(1)
        .evaluate((e) => getComputedStyle(e).color),
    );
  }

  await see(".rec-plates", -0.2);
  await p.waitForTimeout(1900);
  say(
    "counters finish",
    (await p.locator(".count").allTextContents()).join(" ") === "1,000+ 100+",
    (await p.locator(".count").allTextContents()).join(" "),
  );
  await see(".ch-1", 0.6);
  await p.waitForTimeout(300);
  say(
    "counters start again",
    (await p.locator(".count").first().textContent()) === "0+",
    await p.locator(".count").first().textContent(),
  );
  await see(".rec-plates", -0.2);
  await p.waitForTimeout(1900);
  say(
    "and finish again",
    (await p.locator(".count").allTextContents()).join(" ") === "1,000+ 100+",
  );
  await see(".web-frame", -0.15);
  await p.waitForTimeout(1200);
  const btn = p.locator(".ch-1 .ch-act .btn"),
    paint = () =>
      btn.evaluate((e) => getComputedStyle(e).backgroundColor + " " + getComputedStyle(e).color);
  say("web button is filled", (await paint()).startsWith("rgb(116, 24, 42)"), await paint());
  say(
    "live website link",
    (await p.locator(".demo-live .btn").getAttribute("href")).includes("diskoshaman"),
  );
  const loaded = () =>
    p
      .locator('.site[data-on="true"] img')
      .evaluateAll((l) => l.length >= 4 && l.every((i) => i.complete && i.naturalWidth > 0));
  say(
    "Diskoshaman TV pictures, first in the row",
    await loaded(),
    (await p.locator(".web-frame").getAttribute("data-set")) + "",
  );
  await press(p.locator(".site-tabs button").nth(1));
  await p.waitForTimeout(1300);
  say(
    "second website",
    (await loaded()) &&
      (await p.locator(".demo-live .btn").getAttribute("href")) === "https://focustv.tv",
  );
  await press(p.getByRole("button", { name: phone ? "Desktop" : "Phone", exact: true }));
  await p.waitForTimeout(1300);
  say(
    "screen size button",
    (await loaded()) &&
      (await p.locator(".web-frame").getAttribute("data-size")) === (phone ? "wide" : "phone"),
  );
  say("no more sample store", !(await p.locator("body").innerText()).includes("Sample store"));

  const seen = [];
  for (const at of [0.1, 0.7, 1.15, 1.65, 2.2]) {
    await see(".ai", at);
    seen.push(await p.locator(".ai-status").textContent());
  }
  say("AI steps follow the scroll", new Set(seen).size >= 4, seen.join(" / "));
  await press(p.getByRole("button", { name: "A refund" }));
  await p.waitForTimeout(700);
  say(
    "second example",
    ["Waiting for you", "Refund noted"].includes(await p.locator(".ai-status").textContent()) &&
      (await p
        .locator('.ai-owner, .wf-owner, .wf-node[data-kind="you"][data-state="done"]')
        .filter({ visible: true })
        .count()) > 0,
    `${await p.locator(".ai-status").textContent()}, ${await p.locator(".ai-owner").count()}`,
  );
  await see(".ai", 1.8);
  await p.waitForTimeout(500);
  // Phones get one row of five stops, wider screens the map with the owner's own box.
  const box5 = p.locator(phone ? ".wf-stop" : ".wf-node"),
    at5 = p.locator(`${phone ? ".wf-stop" : ".wf-node"}[data-state="on"]:visible`);
  say(
    "the refund waits for the owner",
    (await p.locator(".ai-status").textContent()) === "Waiting for you" &&
      (await at5.count()) === 1,
    await at5.innerText(),
  );
  await press(box5.nth(1));
  await p.waitForTimeout(1900);
  say("a box opens by hand", (await p.locator(".ai-status").textContent()) === "Reading");
  say(
    "old video title is back",
    (await p.getByRole("heading", { name: "Edits made to be watched to the end" }).count()) === 1,
  );
  await see(".film", -0.1);
  await p.waitForTimeout(700);
  const loud = () => p.locator(".film-sound").getAttribute("aria-pressed"),
    song = () => p.locator(".film video").evaluate((v) => !v.paused && v.currentTime > 0);
  say("clip plays by itself", await song());
  say("sound comes on by itself after the first click", (await loud()) === "true");
  await press(p.locator(".film-sound"));
  await p.waitForTimeout(500);
  say("sound button turns it off", (await loud()) === "false");
  await press(p.locator(".film-sound"));
  await p.waitForTimeout(500);
  say("and on again", (await loud()) === "true");
  await see(".svc-sec", 0.4);
  await p.waitForTimeout(900);
  say("clip stops when you leave", !(await song()));
  await see(".film", -0.1);
  await p.waitForTimeout(500);
  await p.locator(".film-range").fill("70");
  say(
    "compare edge moves",
    (await p.locator(".film").evaluate((e) => e.style.getPropertyValue("--cut"))) === "70%",
  );
}
if (part !== "1") {
  await see(".svc-sec", 0.3);
  say("seven services", (await p.locator(".svc-list li").count()) === 7);
  const lit = (q) =>
    p.locator(q).evaluate((e) => {
      let n = e;
      while (n && /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(n).backgroundColor))
        n = n.parentElement;
      const [r, g, b] = getComputedStyle(n)
        .backgroundColor.match(/[\d.]+/g)
        .map(Number);
      return r + g + b > 380 ? "light" : "dark";
    });
  say(
    "services are the opposite of the theme",
    (await lit(".svc-sec")) === (theme === "light" ? "dark" : "light"),
    await lit(".svc-sec"),
  );
  // The page ground changes when the section arrives, so stand in it first.
  await see(".how-sec", 0.2);
  await p.waitForTimeout(900);
  say("the process section is dark in both themes", (await lit(".how-sec")) === "dark");
  await see(".svc-sec", 0.3);
  say(
    "every service picture loads",
    await p.locator(W < 1080 ? ".svc-card img" : ".svc-pic img").evaluateAll(async (l) => {
      for (const i of l) {
        i.loading = "eager";
        await i.decode().catch(() => {});
      }
      return (
        l.length === 7 &&
        l.every(
          (i) => i.naturalWidth > 0 && decodeURIComponent(i.currentSrc).includes("/service-art/"),
        )
      );
    }),
  );
  if (W < 1080)
    say(
      "pictures on the phone cards",
      await p
        .locator(".svc-card img")
        .first()
        .evaluate((i) => i.getBoundingClientRect().height > 120),
    );
  else {
    await p.locator(".svc-list a").nth(3).hover();
    await p.waitForTimeout(700);
    say(
      "row fills with maroon",
      await p
        .locator(".svc-list li")
        .nth(3)
        .evaluate((e) =>
          [e, ...e.querySelectorAll("*")].some((x) =>
            [
              getComputedStyle(x),
              getComputedStyle(x, "::before"),
              getComputedStyle(x, "::after"),
            ].some((c) => /rgb\((116, 24, 42|59, 10, 22)\)/.test(c.backgroundColor)),
          ),
        ),
      await p
        .locator(".svc-list .svc-name")
        .nth(3)
        .evaluate((e) => getComputedStyle(e).color),
    );
    say(
      "picture follows the list",
      (await p.locator('.svc-pic img[data-on="true"]').getAttribute("src")).includes(
        "digital-marketing",
      ),
    );
  }

  const on = [];
  for (const o of [0.15, 0.5, 0.95]) {
    await p.evaluate((f) => {
      const r = document.querySelector(".steps").getBoundingClientRect();
      scrollTo(0, r.top + scrollY + r.height * f - innerHeight * 0.56);
    }, o);
    await p.waitForTimeout(650);
    on.push(await p.locator('.steps li[data-on="true"] h3').textContent());
  }
  say("process step moves with the scroll", new Set(on).size === 3, on.join(", "));
  say(
    "the step you are at stands out",
    await p
      .locator(W < 1080 ? '.steps li[data-on="true"] .steps-name' : '.steps li[data-on="true"]')
      .evaluate((e) => getComputedStyle(e).transform !== "none"),
  );

  await see(".rev-stage", 0);
  await p.mouse.move(2, 2);
  const n = () => p.locator(".rev-count").textContent();
  const a0 = await n();
  await p.waitForTimeout(6600);
  const a1 = await n();
  say("reviews change by themselves", a0 !== a1, `${a0} then ${a1}`);
  await press(p.getByRole("button", { name: "Stop changing by itself" }));
  const s0 = await n();
  await p.waitForTimeout(6400);
  say("reviews stop", (await n()) === s0);
  const track = () =>
    p.locator(".trail-track").evaluate((e) => ({
      x: new DOMMatrix(getComputedStyle(e).transform).e,
      state: getComputedStyle(e).animationPlayState,
    }));
  // They only run while they are on screen
  const toLogos = async () => {
    await p.locator(".trail").evaluate((e) => e.scrollIntoView({ block: "center" }));
    await p.waitForTimeout(1500);
  };
  await toLogos();
  const t0 = await track();
  await p.waitForTimeout(500);
  const t1 = await track();
  say("the stop button stops the logos too", t0.x === t1.x && t0.state === "paused");
  say(
    "no logo of the trail shows twice at a time",
    await p.evaluate(() => {
      const row = document.querySelector(".trail-track ul").getBoundingClientRect().width;
      const widest = Math.max(
        ...[...document.querySelectorAll(".trail-track img")].map((i) => i.offsetWidth),
      );
      return row >= document.querySelector(".trail").offsetWidth + widest;
    }),
  );
  await press(p.getByRole("button", { name: "Change by itself" }));
  await toLogos();
  say("the logos run again", (await track()).x !== t1.x && (await track()).state === "running");
  // Header and WhatsApp: away on the way down, back when the page rests, there on the way up
  const fixed = () =>
    p.evaluate(() => {
      const wa = document.querySelector(".dock").getBoundingClientRect();
      return [
        document.querySelector(".head-row").getBoundingClientRect().bottom > 20,
        wa.top < innerHeight - 20,
      ].join();
    });
  const roll = async (d) => {
    for (let i = 0; i < 9; i++) {
      await p.mouse.wheel(0, d);
      await p.waitForTimeout(90);
    }
  };
  await roll(-150);
  say("header and WhatsApp stay on the way up", (await fixed()) === "true,true");
  await roll(150);
  say("header and WhatsApp leave on the way down", (await fixed()) === "false,false");
  await p.waitForTimeout(2200);
  say("header and WhatsApp return when the page rests", (await fixed()) === "true,true");
  say(
    "the header stands on its glass plate",
    await p.evaluate(() => {
      const g = document.querySelector(".head-glass").getBoundingClientRect();
      const inside = [".head-logo", ".head-end"].every((s) => {
        const r = document.querySelector(".head-row > " + s).getBoundingClientRect();
        return r.left >= g.left && r.right <= g.right && r.top >= g.top && r.bottom <= g.bottom;
      });
      return inside && g.width < innerWidth;
    }),
  );
  await press(p.getByRole("button", { name: "Stop changing by itself" }));
  await press(p.getByRole("button", { name: "Next review" }));
  say("next review", (await n()) !== s0);
  await press(p.locator(".rev-who button").nth(4));
  say(
    "a mark brings its review to the front, and only that one is read out",
    (await p.locator('.rev-card[aria-hidden="false"]').textContent()).includes("Rebecca H") &&
      (await n()).startsWith("5 "),
  );
  await p.waitForTimeout(1300);
  await see(".rev-stage", 0);
  const card = await p.locator(".rev-card[data-now='true']").boundingBox();
  const y = card.y + card.height * 0.5,
    x = (part) => card.x + card.width * part;
  if (phone) {
    // A real finger, so the browser decides between turning the ring and scrolling the page
    const cdp = await p.context().newCDPSession(p);
    const touch = (type, touchPoints) =>
      cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
    await touch("touchStart", [{ x: x(0.85), y }]);
    for (let i = 1; i <= 8; i++) {
      await touch("touchMove", [{ x: x(0.85 - i * 0.09), y }]);
      await p.waitForTimeout(20);
    }
    await touch("touchEnd", []);
  } else {
    await p.mouse.move(x(0.85), y);
    await p.mouse.down();
    await p.mouse.move(x(0.1), y, { steps: 8 });
    await p.mouse.up();
  }
  await p.waitForTimeout(200);
  say("dragging moves the row to the next review", (await n()).startsWith("6 "), await n());
  await p.mouse.move(2, 2);
  say(
    "every review fits its card, one for each client",
    await p.evaluate(() => {
      const cards = [...document.querySelectorAll(".rev-card")];
      const names = cards.map((c) => c.querySelector("figcaption b").textContent);
      return (
        new Set(names).size === cards.length &&
        cards.every((c) => {
          const [top, quote, who] = c.querySelector(".rev-in").children;
          return (
            quote.offsetTop >= top.offsetTop + top.offsetHeight &&
            quote.offsetTop + quote.offsetHeight <= who.offsetTop &&
            [
              ...c.querySelectorAll(
                ".rev-in, .rev-in > *, .rev-text > p, figcaption > span:not(.rev-face)",
              ),
            ].every(
              (e) =>
                !(e instanceof HTMLElement) || e.scrollWidth <= e.clientWidth + 1 || !e.clientWidth,
            )
          );
        })
      );
    }),
  );
  if (phone) {
    const y = await p.evaluate(() => {
      const l = document.querySelector(".us-more").getBoundingClientRect(),
        f = document.querySelector(".founders").getBoundingClientRect();
      return l.top > f.bottom - 2;
    });
    say("About link sits under the team", y);
  }

  say(
    "experience tags and the seller badge",
    (await p.locator(".fd-tags li").allTextContents()).join(" / ") ===
      "8+ years of experience / Level 2 seller on Fiverr / 3 years of experience",
  );
  await see(".faq-sec", 0.05);
  say(
    "question mark fits the screen",
    await p.locator(".ask-mark").evaluate((e) => {
      const r = e.getBoundingClientRect();
      return r.top > 0 && r.bottom < innerHeight && r.height > 80;
    }),
  );
  say(
    "first question is open",
    (await p.locator(".faq details[open]").count()) === 1 &&
      (await p
        .locator(".faq details")
        .first()
        .evaluate((e) => e.open)),
  );
  await press(p.locator(".faq summary").nth(1));
  await p.waitForTimeout(600);
  say(
    "the next one opens and the first one closes",
    (await p
      .locator(".faq details")
      .nth(1)
      .evaluate((e) => e.open)) && (await p.locator(".faq details[open]").count()) === 1,
  );

  await p.evaluate(() => window.scrollBy(0, 200));
  await p.waitForTimeout(120);
  const hid = await p.locator(".peek").getAttribute("data-place");
  await see(".us-sec", -0.35);
  await p.waitForTimeout(400);
  say(
    "Norm hides, then returns",
    hid === "hide" && (await p.locator(".peek").getAttribute("data-place")) !== "hide",
    `${hid}, ${await p.locator(".peek").getAttribute("data-place")}`,
  );
  await p.locator(".peek-hit").evaluate((e) => e.click());
  await p.waitForTimeout(900);
  say("Norm answers", await p.locator(".ask").isVisible());
  await p.keyboard.press("Escape");
  await p.waitForTimeout(600);

  await see(".close", 0.3);
  await p.waitForTimeout(1300);
  say(
    "Norm leaves the flower button free",
    await p.evaluate(() => {
      const b = document.querySelector(".bloom").getBoundingClientRect();
      return (
        document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)?.closest(".bloom") !== null
      );
    }),
    await p.locator(".peek").getAttribute("data-place"),
  );

  await press(p.locator(".bloom"));
  await p.waitForTimeout(1100);
  say(
    "flower opens the talk panel with both numbers",
    (await p.locator('dialog[open] a[href*="wa.me"], [role="dialog"] a[href*="wa.me"]').count()) >=
      2,
  );
  await p.keyboard.press("Escape");
  await p.waitForTimeout(700);

  // How much of a letter is painted, from the picture itself: 0 is empty.
  const ink = (i) =>
    p.locator(".foot-word canvas").evaluate((c, i) => {
      const w = c.width / 6,
        d = c.getContext("2d").getImageData(Math.round(w * i), 0, Math.round(w), c.height).data;
      let n = 0;
      for (let k = 3; k < d.length; k += 16) n += d[k] > 60;
      return n / (d.length / 16);
    }, i);
  say("name is down before you reach it", (await ink(3)) === 0);
  await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await p.waitForTimeout(350);
  const early = await ink(0);
  await p.waitForTimeout(3200);
  const full = await ink(3);
  say(
    "name rises like the sun",
    full > 0.15 && early < (await ink(0)),
    `${early.toFixed(2)} then ${(await ink(0)).toFixed(2)}`,
  );
  say(
    "Norm leaves the name free, also for the pointer",
    await p.evaluate(() => {
      const w = document.querySelector(".foot-word").getBoundingClientRect();
      return (
        document.querySelector(".peek").dataset.place === "hide" &&
        Boolean(
          document
            .elementFromPoint(w.left + w.width * 0.04, w.top + w.height * 0.4)
            ?.closest(".foot-word"),
        )
      );
    }),
    await p.evaluate(() => {
      const w = document.querySelector(".foot-word").getBoundingClientRect();
      return (
        Math.round(document.querySelector(".peek-body").getBoundingClientRect().right) +
        " " +
        document.elementFromPoint(w.left + w.width * 0.04, w.top + w.height * 0.4)?.className
      );
    }),
  );
  const box = await p.locator(".foot-word").boundingBox(),
    px = box.x + box.width * 0.58,
    py = box.y + box.height * 0.45;
  if (phone) await p.touchscreen.tap(px, py);
  else await p.mouse.move(px, py, { steps: 3 });
  let low = full;
  for (let t = 0; t < 14; t++) {
    await p.waitForTimeout(70);
    low = Math.min(low, await ink(3));
  }
  say("letter goes down small", low < full * 0.35, `${full.toFixed(2)} to ${low.toFixed(2)}`);
  await p.mouse.move(box.x + box.width / 2, 5);
  await p.waitForTimeout(3400);
  say("and springs back", (await ink(3)) > full * 0.9, (await ink(3)).toFixed(2));
  await press(p.locator(".to-top"));
  await p.waitForTimeout(2200);
  say("back to top", (await p.evaluate(() => scrollY)) < 5);
  say(
    "no sideways scroll",
    await p.evaluate(() => document.documentElement.scrollWidth <= visualViewport.width + 1),
  );
  await see(".how-sec");
  await p.reload();
  await p.waitForTimeout(900);
  say("refresh in the middle", (await p.locator("#how-title").count()) === 1);
}
await b.close();
console.log(
  bad.length ? `\n${bad.length} to fix:\n` + bad.join("\n") : "\nall good",
  W,
  theme,
  tier,
  part,
);
