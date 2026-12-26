// Assistant and dock walk-through. Usage: node scripts/check/norm.mjs <width> <height> <theme>
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { chromium } from "playwright";
// Outside the project, so the dev server does not notice new files.
const SHOTS = process.env.SHOTS || `${tmpdir()}/lynorm-shots`;
const PORT = process.env.PORT || 3211;
mkdirSync(SHOTS, { recursive: true });
const [w, h, theme = "story"] = process.argv.slice(2);
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
const c = await b.newContext({
  viewport: { width: +w, height: +h },
  hasTouch: +w < 760,
  isMobile: +w < 760,
});
await c.addInitScript((t) => localStorage.setItem("lynorm-theme", t), theme);
const p = await c.newPage();
p.on("console", (m) => m.type() === "error" && console.log("console:", m.text().slice(0, 300)));
p.on("pageerror", (e) => console.log("ERR", e.message));
const out = (n) => p.screenshot({ path: `${SHOTS}/ask-${w}-${n}.jpg`, type: "jpeg", quality: 80 });
await p.goto(`http://localhost:${PORT}/services/web-development`, { waitUntil: "load" });
await p.waitForTimeout(4500);
await out(1);
// Resting at the edge, only his visible side can be clicked, so press that side like a visitor does.
const box = await p.locator(".peek-hit").boundingBox();
await p.mouse.click(box.x + box.width * 0.4, box.y + box.height * 0.5);
await p.waitForTimeout(2200);
await out(2);
const ask = async (q) => {
  await p.fill("#ask-input", q);
  await p.keyboard.press("Enter");
  // Norm thinks for a moment first, and without a graphics card the answer fades in later.
  await p.waitForTimeout(1500);
  const seen = await p
    .waitForFunction(
      () =>
        [...document.querySelectorAll(".say")].every(
          (e) => Number(getComputedStyle(e).opacity) > 0.9,
        ),
      null,
      { timeout: 3000 },
    )
    .then(
      () => true,
      () => false,
    );
  if (!seen) {
    console.log("FAIL the answer is in the page but cannot be seen");
    process.exitCode = 1;
  }
  console.log(
    q,
    "=>",
    (await p.locator(".say-norm").last().innerText()).replace(/\n+/g, " | ").slice(0, 160),
  );
};
await ask("how much does it cost");
await ask("how long");
await ask("biryani recipe");
await out(3);
await p.locator(".ask-next button").first().click();
await p.waitForTimeout(1500);
await out(4);
await p.keyboard.press("Escape");
await p.waitForTimeout(600);
console.log("closed, focus on:", await p.evaluate(() => document.activeElement?.className));
await b.close();
