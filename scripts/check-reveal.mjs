// Scrolls like a visitor and reports any heading, picture or row that is still hidden once it is on screen.
import { chromium } from "playwright";
const [w, ...pages] = process.argv.slice(2);
const b = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const c = await b.newContext({
  viewport: { width: +w, height: 780 },
  isMobile: +w < 760,
  hasTouch: +w < 760,
});
await c.addInitScript(() => localStorage.setItem("lynorm-tier", "off"));
await Promise.all(
  pages.map(async (x) => {
    const p = await c.newPage();
    await p.goto(`http://localhost:${process.env.PORT || 3211}/${x === "home" ? "" : x}`);
    await p.waitForTimeout(1200);
    const bad = new Set(),
      end = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < end; y += 420) {
      await p.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), y);
      await p.waitForTimeout(1300);
      (
        await p.evaluate(() =>
          [...document.querySelectorAll("[data-lines], [data-cut]")]
            .filter((e) => {
              const r = e.getBoundingClientRect();
              if (r.top < 60 || r.bottom > innerHeight * 0.8) return false;
              const line =
                e.matches("[data-lines]") &&
                [...e.querySelectorAll("div, span")].some((l) => {
                  const m = getComputedStyle(l).transform;
                  return m !== "none" && Math.abs(new DOMMatrix(m).m42) > 4;
                });
              const cut =
                e.matches("[data-cut]") &&
                /polygon\(0(px|%)? 0(px|%)?, 0(px|%)? 0/.test(getComputedStyle(e).clipPath);
              return line || cut;
            })
            .map((e) => (e.textContent || e.className).slice(0, 40)),
        )
      ).forEach((t) => bad.add(t));
    }
    console.log(x, bad.size ? [...bad] : "ok");
    await p.close();
  }),
);
await b.close();
