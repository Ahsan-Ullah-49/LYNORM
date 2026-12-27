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
p.setDefaultNavigationTimeout(30000);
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
  (await p.locator("h1").getAttribute("aria-label")) ===
    "Grow your business online through websites, video editing, digital marketing and AI automation",
);
const word = () =>
  p
    .locator(".hero-words > span")
    .evaluateAll(
      (l) => l.filter((e) => Number(getComputedStyle(e).opacity) > 0.9).at(-1)?.textContent,
    );
const w0 = await word();
await p.waitForTimeout(3000);
const w1 = await word();
say("the last word of the headline changes", Boolean(w0 && w1 && w0 !== w1), `${w0} then ${w1}`);
say(
  "every word has its own color",
  await p
    .locator(".hero-words > span")
    .evaluateAll((l) => new Set(l.map((e) => getComputedStyle(e).color)).size === l.length),
);
say(
  "every word of the headline fits the screen",
  await p
    .locator(".hero-words > span")
    .evaluateAll((l) => l.every((e) => e.offsetWidth <= innerWidth - 24)),
);
say(
  "no blocks behind the opening, the record has them",
  (await p.locator(".hero[data-world], .hero [data-world]").count()) === 0 &&
    (await p.locator('.rec-sec[data-world="field"]').count()) === 1,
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

say(
  "the showreel runs behind the words, without sound",
  await p
    .waitForFunction(
      () => {
        const v = document.querySelector(".hero-film video");
        return !v.paused && v.muted && v.currentTime > 0;
      },
      null,
      { timeout: 6000 },
    )
    .then(
      () => true,
      () => false,
    ),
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
    // A busy computer closes it later, so wait for it and not for a fixed time
    await p
      .locator(".menu")
      .waitFor({ state: "hidden", timeout: 4000 })
      .catch(() => {});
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

  await see(".dials", -0.2);
  await p.waitForTimeout(1900);
  say(
    "counters finish",
    (await p.locator(".count").allTextContents()).join(" ") === "1,000+ 100+",
    (await p.locator(".count").allTextContents()).join(" "),
  );
  await see(".svc-sec", 0.6);
  await p.waitForTimeout(300);
  say(
    "counters start again",
    (await p.locator(".count").first().textContent()) === "0+",
    await p.locator(".count").first().textContent(),
  );
  await see(".dials", -0.2);
  await p.waitForTimeout(1900);
  say(
    "and finish again",
    (await p.locator(".count").allTextContents()).join(" ") === "1,000+ 100+",
  );
  // Notes the turn when it starts, so a slow computer cannot miss it.
  await p.locator(".dial-big .dial-spin").evaluate((e) => {
    const animate = e.animate.bind(e);
    e.animate = (...how) => ((e.dataset.turned = "yes"), animate(...how));
  });
  await press(p.locator(".dial-big .dial"));
  await p.waitForTimeout(250);
  say(
    "a pressed coin turns over",
    (await p.locator(".dial-big .dial-spin").getAttribute("data-turned")) === "yes",
  );
  await p.waitForTimeout(2400);
  say("and shows its number again", (await p.locator(".count").first().textContent()) === "1,000+");
  // Three cards from right to left. `card` goes to one of them, 0 to 2.
  const card = async (i) => {
    await p.evaluate((k) => {
      const e = document.querySelector(".show");
      scrollTo(
        0,
        e.getBoundingClientRect().top + scrollY + ((e.offsetHeight - innerHeight) * k) / 2,
      );
    }, i);
    await p.waitForTimeout(1100);
  };
  const front = () => p.locator(".show-card").evaluateAll((l) => l.map((c) => !c.inert).join());
  await card(0);
  say("the website card comes first", (await front()) === "true,false,false", await front());
  await p
    .waitForFunction(
      () => {
        const v = document.querySelector(".screen-demo video");
        return !v.paused && v.currentTime > 0;
      },
      null,
      { timeout: 6000 },
    )
    .catch(() => {});
  say(
    "the portfolio plays in the laptop",
    await p.locator(".screen-demo video").evaluate((v) => !v.paused && v.videoWidth === 1120),
  );
  const btn = p.locator(".show-web .show-act .btn"),
    paint = () => btn.evaluate((e) => getComputedStyle(e).backgroundColor);
  say("web button is filled", (await paint()) === "rgb(116, 24, 42)", await paint());
  await press(p.locator(".show-tabs button").nth(1));
  await p.waitForTimeout(2000);
  say("a name brings its card", (await front()) === "false,true,false", await front());
  const lines = new Set();
  for (let i = 0; i < 6; i++) {
    lines.add(await p.locator(".af-says").textContent());
    await p.waitForTimeout(1300);
  }
  say("the AI board runs by itself", lines.size >= 4, String(lines.size));
  await p
    .locator(".af-chat .me")
    .waitFor({ timeout: 15000 })
    .catch(() => {});
  say("the customer gets an answer", (await p.locator(".af-chat .me").count()) === 1);
  say(
    "every card fits its screen",
    await p.locator(".show-card").evaluateAll((l) =>
      l.every((c) => {
        const box = c.parentElement.offsetHeight;
        return c.scrollHeight <= box + 2 && c.offsetHeight <= box + 2;
      }),
    ),
    (await p.locator(".show-card").evaluateAll((l) => l.map((c) => c.scrollHeight))).join(),
  );
  await card(2);
  await p.waitForTimeout(700);
  say(
    "the video card shows three real videos",
    await p.locator(".fw img").evaluateAll(async (l) => {
      for (const i of l) await i.decode().catch(() => {});
      return l.length === 3 && l.every((i) => i.naturalWidth > 0);
    }),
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
  await see(".line-sec", 0.2);
  await p.waitForTimeout(900);
  say("the process section is light in both themes", (await lit(".line-pin")) === "light");
  await see(".job-sec", 0.3);
  await p.waitForTimeout(900);
  say("our work is dark in both themes", (await lit(".job-sec")) === "dark");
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
      theme === "light" ? "row fills with white" : "row fills with maroon",
      await p
        .locator(".svc-list li")
        .nth(3)
        .evaluate(
          (e, fill) =>
            [e, ...e.querySelectorAll("*")].some((x) =>
              [
                getComputedStyle(x),
                getComputedStyle(x, "::before"),
                getComputedStyle(x, "::after"),
              ].some((c) => c.backgroundColor === fill),
            ),
          theme === "light" ? "rgb(243, 246, 246)" : "rgb(116, 24, 42)",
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
  for (const at of [0.02, 0.45, 0.95]) {
    await p.evaluate((f) => {
      const e = document.querySelector(".line-sec");
      scrollTo(0, e.getBoundingClientRect().top + scrollY + (e.offsetHeight - innerHeight) * f);
    }, at);
    await p.waitForTimeout(800);
    on.push(await p.locator('.line li[data-on="true"] h3').textContent());
  }
  say("process step moves with the scroll", new Set(on).size === 3, on.join(", "));
  say(
    "the last step is green with its check",
    await p
      .locator(".line li")
      .last()
      .evaluate((e) => {
        const c = getComputedStyle(e.querySelector(".line-level"));
        return e.dataset.done === "true" && c.backgroundColor === "rgb(23, 131, 75)";
      }),
  );

  say(
    "only the words of the step you are at can be read",
    (await p.locator(".line-text").filter({ visible: true }).count()) === 1,
  );
  await see(".job-c", -0.2);
  say(
    "the school software, two reels and four designs, all with their picture",
    (await p.locator(".job-a, .job-b .films-one, .job-c li").count()) === 7 &&
      (await p.locator(".job img").evaluateAll(async (l) => {
        for (const i of l) {
          i.loading = "eager";
          await i.decode().catch(() => {});
        }
        return l.every((i) => i.naturalWidth > 0);
      })),
  );
  say(
    "no Food Point and no University on the home page work",
    (await p.locator('.job-sec a[href*="food-point"], .job-sec a[href*="sahiwal"]').count()) === 0,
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
  // Pull the row to the right and back
  await toLogos();
  const row = await p.locator(".trail").boundingBox(),
    ry = row.y + row.height / 2,
    at = (await track()).x;
  await p.mouse.move(W * 0.3, ry);
  await p.mouse.down();
  await p.mouse.move(W * 0.7, ry, { steps: 8 });
  const wide = await p.locator(".trail-track").evaluate((e) => e.offsetWidth / 2),
    went = ((((await track()).x - at) % wide) + wide) % wide;
  await p.waitForTimeout(200);
  await p.mouse.up();
  say("the logos follow the hand", Math.abs(went - W * 0.4) < 30, `${went.toFixed(0)} px`);
  await p.waitForTimeout(900);
  const go = (await track()).x;
  await p.waitForTimeout(400);
  say("and go on by themselves", (await track()).x !== go && (await track()).state === "running");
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
    (await p.locator('.rev-card[aria-hidden="false"]').textContent()).includes("xerox_only1") &&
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
  await see(".line-sec");
  await p.reload();
  await p.waitForTimeout(900);
  say("refresh in the middle", (await p.locator("#how-title").count()) === 1);
}
console.log(
  bad.length ? `\n${bad.length} to fix:\n` + bad.join("\n") : "\nall good",
  W,
  theme,
  tier,
  part,
);
// Chrome can take minutes to close on a busy computer.
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 3000))]);
process.exit(0);
