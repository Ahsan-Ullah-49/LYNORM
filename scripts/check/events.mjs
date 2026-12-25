// Checks which actions reach analytics, and that nothing personal does. Google and Meta are never contacted.
// Needs a build with test IDs and a test LEADS_DIR. Usage: PORT=3211 node scripts/check/events.mjs <width> [light]
import { chromium } from "playwright";
const w = Number(process.argv[2] || 1280),
  phone = w < 760,
  light = process.argv[3] === "light";
const base = `http://localhost:${process.env.PORT || 3211}`;
const b = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const c = await b.newContext({
  viewport: { width: w, height: phone ? 780 : 800 },
  isMobile: phone,
  hasTouch: phone,
});
await c.addInitScript((l) => {
  localStorage.setItem("lynorm-tier", "off");
  if (l) localStorage.setItem("lynorm-theme", "light");
}, light);
const p = await c.newPage();
p.setDefaultTimeout(15000);
let fails = 0;
const log = [];
const ok = (n, v, x = "") => {
  if (!v) fails++;
  console.log(v ? "ok  " : "FAIL", n, v ? "" : JSON.stringify(x));
};
p.on("console", (m) => m.type() === "error" && log.push(m.text().slice(0, 200)));
p.on("pageerror", (e) => log.push(e.message));
await p.route(/googletagmanager|google-analytics|facebook/, (r) =>
  r.fulfill({ status: 200, contentType: "text/javascript", body: "" }),
);
const all = () =>
  p.evaluate(() =>
    (window.dataLayer || [])
      .map((a) => [...a])
      .filter((a) => a[0] === "event")
      .map((a) => ({ name: a[1], ...a[2] })),
  );
const named = async (n) => (await all()).filter((e) => e.name === n);
const film = () =>
  p
    .locator(".film")
    .first()
    .evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 120));

await p.goto(base + "/services/video-editing");
await p.waitForTimeout(1200);
await film();
await p.waitForTimeout(1500);
ok("nothing is recorded before a choice", (await all()).length === 0, await all());
await p.getByRole("button", { name: /accept/i }).click();
await p.waitForTimeout(800);
await p.evaluate(() => window.scrollTo(0, 0));
await p.waitForTimeout(900);
await film();
await p.waitForTimeout(1500);
ok("video play is counted after Accept", (await named("video_play")).length === 1, await all());
await p.evaluate(() => window.scrollTo(0, 0));
await p.waitForTimeout(900);
await film();
await p.waitForTimeout(1200);
ok(
  "the same video is counted once",
  (await named("video_play")).length === 1,
  await named("video_play"),
);

await p.goto(base + "/work");
await p.waitForTimeout(1500);
const card = p.locator(".pj-link").first(),
  slug = (await card.getAttribute("href")).slice(6);
await card.scrollIntoViewIfNeeded();
await card.click();
await p.waitForURL(`**/work/${slug}`);
await p.waitForTimeout(1200);
const open = await named("project_open");
ok(
  "project open is counted once, with its name and where from",
  open.length === 1 && open[0].project === slug && open[0].from === "/work",
  open,
);

await p.goto(base + "/contact");
await p.waitForTimeout(1500);
const f = p.locator("main form"),
  send = f.getByRole("button", { name: /send message/i });
await send.click();
await p.waitForTimeout(300);
ok(
  "empty form: the error names fields only",
  (await named("lead_form_error"))[0]?.problem === "name,email,topic,message",
  await named("lead_form_error"),
);
ok("a form nobody typed in has not started", (await named("lead_form_start")).length === 0);
await f.locator('[name="name"]').fill("Zubaida Testperson");
await f.locator('[name="email"]').fill("wrong@");
await f.locator('[name="topic"]').selectOption("Web Development");
await f.locator('[name="message"]').fill("Private words nobody else may read.");
ok(
  "form start is counted once",
  (await named("lead_form_start")).length === 1,
  await named("lead_form_start"),
);
await send.click();
await p.waitForTimeout(300);
ok(
  "wrong email is counted",
  (await named("lead_form_error")).at(-1).problem === "email",
  await named("lead_form_error"),
);
await f.locator('[name="email"]').fill("zubaida@example.com");
await p.route("**/api/contact", (r) => r.abort());
await send.click();
await p.waitForTimeout(700);
ok(
  "no connection is counted",
  (await named("lead_form_error")).at(-1).problem === "no connection",
  await named("lead_form_error"),
);
await p.unroute("**/api/contact");
await p.route("**/api/contact", (r) =>
  r.fulfill({ status: 500, contentType: "text/html", body: "<p>down</p>" }),
);
await send.click();
await p.waitForTimeout(700);
console.log("     server error is recorded as:", (await named("lead_form_error")).at(-1).problem);
await p.unroute("**/api/contact");
await p.waitForTimeout(500);
await send.click();
await p.waitForTimeout(1500);
ok(
  "sending works and is counted",
  (await named("lead_sent")).length === 1 && /with us/i.test(await p.locator("main").innerText()),
  await all(),
);
// A question to Norm stays in the page too
const asked = [];
p.on("request", (r) => asked.push(`${r.url()} ${r.postData() || ""}`));
await p.locator(".peek-hit").evaluate((e) => e.click());
await p.locator("#ask-input").fill("zubaida private words biryani");
await p.keyboard.press("Enter");
await p.waitForTimeout(1500);
ok(
  "a question to Norm is counted without its words",
  (await named("assistant_question")).at(-1)?.answer === "none" &&
    !asked.some((r) => /zubaida|biryani/i.test(r)),
  asked,
);
await p.keyboard.press("Escape");
ok(
  "nothing typed reaches analytics",
  !/zubaida|testperson|example\.com|private words|wrong@/i.test(
    JSON.stringify(
      await p.evaluate(() => [
        (window.dataLayer || []).map((a) => [...a]),
        (window.fbq?.queue || []).map((a) => [...a]),
      ]),
    ),
  ),
);
await p.getByRole("button", { name: /send another/i }).click();
await p.getByRole("button", { name: "Cookie choice" }).click();
await p.waitForTimeout(400);
const before = (await all()).length;
await f.locator('[name="phone"]').fill("+10000000000");
await send.click();
await p.waitForTimeout(300);
ok(
  "nothing is recorded while the question is open again",
  (await all()).length === before,
  (await all()).slice(before),
);
const paused = (tab) =>
  tab.evaluate(() =>
    Object.keys(window).some((k) => k.startsWith("ga-disable-") && window[k] === true),
  );
const said = await p.evaluate(() =>
  [...window.fbq.queue].map((a) => [...a].join(" ")).filter((x) => x.startsWith("consent")),
);
ok("Google and Meta are paused too", (await paused(p)) && said.at(-1) === "consent revoke", said);
// A second tab where the answer is still Yes has to follow.
const two = await c.newPage();
await two.route(/googletagmanager|google-analytics|facebook/, (r) =>
  r.fulfill({ status: 200, contentType: "text/javascript", body: "" }),
);
await two.goto(base + "/about");
await two.waitForTimeout(1200);
ok(
  "the second tab runs analytics before the answer changes",
  !(await paused(two)) && (await two.evaluate(() => Boolean(window.gtag))),
);
await p.getByRole("button", { name: /decline/i }).click();
await p.waitForTimeout(500);
ok("declining in one tab stops the other", await paused(two));
await two.close();
await p.waitForTimeout(2000);
ok(
  "Decline after Accept turns analytics off",
  await p.evaluate(
    () => !window.gtag && !window.fbq && localStorage.getItem("lynorm-cookies") === "no",
  ),
);
await p.reload();
await p.waitForTimeout(1200);
ok("a refresh records nothing by itself", (await all()).length === 0, await all());
ok(
  "no sideways scroll",
  await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
);
ok(
  "no script or console errors",
  log.filter((l) => !/ERR_FAILED|status of 500/.test(l)).length === 0,
  log,
);
console.log(w, light ? "light" : "dark", fails ? `${fails} FAILED` : "all good");
await b.close();
process.exit(fails ? 1 : 0);
