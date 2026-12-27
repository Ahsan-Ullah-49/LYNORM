// The contact form: field rules, the server route, bots, limits and saving. Run with npm test.
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { after } from "node:test";
import { checkLead, withNote } from "../src/lib/lead";
import { allow, sweep } from "../src/lib/limit";

// Only invented data, and only a temporary folder. No email and no sheet.
const dir = mkdtempSync(path.join(tmpdir(), "lynorm-test-"));
for (const k of [
  "SMTP_HOST",
  "SMTP_USER",
  "SMTP_PASS",
  "SHEET_WEBHOOK_URL",
  "SHEET_WEBHOOK_SECRET",
])
  delete process.env[k];
process.env.LEADS_DIR = dir;
process.env.TRUST_PROXY = "1";
const { POST } = await import("../src/app/api/contact/route");
const { sheetSafe } = await import("../src/lib/leads.server");
after(() => rmSync(dir, { recursive: true, force: true }));

const file = path.join(dir, "leads.jsonl");
const rows = () =>
  existsSync(file)
    ? readFileSync(file, "utf8")
        .trim()
        .split("\n")
        .filter(Boolean)
        .map((l) => JSON.parse(l))
    : [];
const good = {
  name: "Test Person",
  email: "test@example.com",
  phone: "",
  topic: "Web Development",
  message: "I need a small website for a test.",
  took: 5000,
  page: "/contact",
};
let ip = 0;
const send = (body: unknown, headers: Record<string, string> = {}, raw = false) =>
  POST(
    new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        host: "localhost:3000",
        "x-forwarded-for": `10.0.0.${++ip}`,
        ...headers,
      },
      body: raw ? String(body) : JSON.stringify(body),
    }),
  );

test("a good message is stored", async () => {
  const r = await send(good);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true });
  const last = rows().at(-1);
  assert.equal(last.email, good.email);
  assert.equal(last.page, "/contact");
  assert.equal(last.call, false);
});
test("wrong input is refused with a reason for each field", async () => {
  const before = rows().length;
  const r = await send({
    ...good,
    name: "",
    email: "nope",
    phone: "abc",
    topic: "Hacking",
    message: "short",
  });
  assert.equal(r.status, 422);
  assert.deepEqual(Object.keys((await r.json()).errors).sort(), [
    "email",
    "message",
    "name",
    "phone",
    "topic",
  ]);
  assert.equal(rows().length, before);
});
test("bots get a normal answer and nothing is stored", async () => {
  const before = rows().length;
  assert.equal((await send({ ...good, extra_note: "http://spam.example" })).status, 200);
  assert.equal((await send({ ...good, took: 200 })).status, 200);
  assert.equal(rows().length, before);
});
test("other sites, other formats and huge bodies are refused", async () => {
  assert.equal((await send(good, { origin: "https://evil.example" })).status, 403);
  assert.equal((await send(good, { origin: "null" })).status, 403);
  assert.equal((await send(good, { origin: "http://localhost:3000" })).status, 200);
  assert.equal((await send(good, { "content-type": "text/plain" })).status, 415);
  assert.equal((await send("{broken", {}, true)).status, 400);
  assert.equal((await send([1, 2])).status, 400);
  assert.equal((await send({ ...good, message: "x".repeat(20_000) })).status, 413);
});
test("line breaks cannot be hidden in the name or email", () => {
  assert.ok(checkLead({ ...good, name: "A\r\nBcc: x@example.com" }).name);
  assert.ok(checkLead({ ...good, email: "a@example.com\nBcc: x@example.com" }).email);
});
test("page is limited to a plain path", async () => {
  await send({ ...good, page: "javascript:alert(1)" });
  assert.equal(rows().at(-1).page, "/");
});
test("one visitor can send five messages in ten minutes", async () => {
  const from = { "x-forwarded-for": "203.0.113.9" };
  for (let i = 0; i < 5; i++) assert.equal((await send(good, from)).status, 200);
  const r = await send(good, from);
  assert.equal(r.status, 429);
  assert.ok(r.headers.get("retry-after"));
  // A made-up first address does not get around the limit.
  assert.equal((await send(good, { "x-forwarded-for": "1.2.3.4, 203.0.113.9" })).status, 429);
});
test("the limit opens again after its window", () => {
  assert.ok(allow("t", 1, 1000, 0));
  assert.ok(!allow("t", 1, 1000, 500));
  assert.ok(allow("t", 1, 1000, 1500));
});
test("formulas cannot run in the sheet", () => {
  for (const s of ["=1+1", "+1", "-1", "@x", " =1", "\t=1"])
    assert.ok(sheetSafe(s).startsWith("'"), JSON.stringify(s));
  assert.equal(sheetSafe("Hello"), "Hello");
});
test("the live address is accepted when the proxy changes the host", async () => {
  assert.equal(
    (await send(good, { origin: "https://lynorm.com", host: "127.0.0.1:3000" })).status,
    200,
  );
  assert.equal(
    (await send(good, { origin: "https://www.lynorm.com", host: "127.0.0.1:3000" })).status,
    200,
  );
  assert.equal(
    (await send(good, { origin: "https://lynorm.com.evil.example", host: "127.0.0.1:3000" }))
      .status,
    403,
  );
});
test("addresses in one IPv6 network count as one visitor", async () => {
  for (let i = 0; i < 5; i++)
    assert.equal((await send(good, { "x-forwarded-for": `2001:db8:1:2::${i + 1}` })).status, 200);
  assert.equal(
    (await send(good, { "x-forwarded-for": "2001:db8:1:2:aaaa:bbbb:cccc:dddd" })).status,
    429,
  );
  assert.equal((await send(good, { "x-forwarded-for": "2001:db8:1:3::1" })).status, 200);
});
test("with two proxies the visitor is counted, not the CDN", async () => {
  process.env.TRUST_PROXY = "2";
  for (let i = 0; i < 7; i++)
    assert.equal(
      (await send(good, { "x-forwarded-for": `198.51.100.${i}, 192.0.2.1` })).status,
      200,
    );
  process.env.TRUST_PROXY = "1";
});
test("on Vercel each visitor is counted without a setting", async () => {
  delete process.env.TRUST_PROXY;
  process.env.VERCEL = "1";
  const from = { "x-forwarded-for": "203.0.113.50" };
  for (let i = 0; i < 5; i++) assert.equal((await send(good, from)).status, 200);
  assert.equal((await send(good, from)).status, 429);
  delete process.env.VERCEL;
  process.env.TRUST_PROXY = "1";
});
test("in a flood messages are kept but the inbox is left alone", async () => {
  const before = rows().length;
  for (let i = 0; i < 45; i++) assert.equal((await send(good)).status, 200);
  assert.equal(rows().length, before + 45);
  assert.deepEqual(await (await send(good)).json(), { ok: true, delayed: true });
});
test("without a folder, email or a sheet the visitor hears that nothing was sent", async () => {
  // A folder below a file cannot be made, like any folder on a server that is read only.
  const wall = path.join(dir, "wall.txt");
  writeFileSync(wall, "");
  process.env.LEADS_DIR = path.join(wall, "nowhere");
  const r = await send(good);
  process.env.LEADS_DIR = dir;
  assert.equal(r.status, 503);
  assert.deepEqual(await r.json(), { error: "store" });
});
test("the visitor is told when a notice could not be sent", async () => {
  const { deliverLead } = await import("../src/lib/leads.server");
  process.env.SHEET_WEBHOOK_URL = "https://not-google.example/";
  process.env.SHEET_WEBHOOK_SECRET = "test-value";
  const r = await deliverLead({ ...good, id: "t", at: "", call: false });
  assert.deepEqual(r, { stored: true, delayed: true, file: true, sheet: "failed", email: "off" });
  delete process.env.SHEET_WEBHOOK_URL;
});
test("a broken email is reported even when the sheet works", async () => {
  const { deliverLead } = await import("../src/lib/leads.server");
  const real = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ ok: true });
  Object.assign(process.env, {
    SHEET_WEBHOOK_URL: "https://script.google.com/x",
    SHEET_WEBHOOK_SECRET: "test-value",
    SMTP_HOST: "127.0.0.1",
    SMTP_PORT: "9",
    SMTP_USER: "me@example.com",
    SMTP_PASS: "test-value",
  });
  const r = await deliverLead({ ...good, id: "t", at: "", call: false });
  assert.deepEqual(r, { stored: true, delayed: false, file: true, sheet: "sent", email: "failed" });
  globalThis.fetch = real;
  for (const k of [
    "SHEET_WEBHOOK_URL",
    "SHEET_WEBHOOK_SECRET",
    "SMTP_HOST",
    "SMTP_PORT",
    "SMTP_USER",
    "SMTP_PASS",
  ])
    delete process.env[k];
});
test("a new call time replaces the old one and keeps what was typed", () => {
  const fri = "Call request: Friday, December 25 at 4 pm (Europe/London time).",
    mon = "Call request: Monday, December 28 at 11 am.";
  assert.equal(withNote(mon, `${fri} I need a store.`), `${mon}\nI need a store.`);
  assert.equal(
    withNote(fri, `${mon}\nI need a store.\nCall request: ask for Sam.`),
    `${fri}\nI need a store.\nCall request: ask for Sam.`,
  );
  assert.equal(withNote(fri, fri), fri);
  assert.equal(withNote(fri, ""), fri);
  assert.equal(withNote("", `${fri} Hello`), `${fri} Hello`);
});
test("a clock change does not lose a message", async () => {
  const before = rows().length;
  await send({ ...good, took: -5000 });
  assert.equal(rows().length, before + 1);
});
test("one address cannot use up the notices of everyone else", async () => {
  // Earlier tests used the shared hour, so ask the limiter the way the route does.
  for (let i = 0; i < 5; i++) assert.equal(allow("n:attacker", 5, 86_400_000), true);
  assert.equal(allow("n:attacker", 5, 86_400_000), false);
  assert.equal(allow("n:someone-else", 5, 86_400_000), true);
});
test("a daily total survives thousands of visitors", () => {
  const t = 5_000_000;
  for (let i = 0; i < 3; i++) allow("day-test", 3, 86_400_000, t);
  for (let i = 0; i < 5100; i++) allow(`v:many-${i}`, 5, 600_000, t);
  assert.equal(allow("v:late", 5, 600_000, t + 660_000), true);
  assert.equal(allow("day-test", 3, 86_400_000, t + 660_000), false);
  sweep();
});
test("a full leads file is put aside and the next message is kept", async () => {
  const { readdirSync, truncateSync } = await import("node:fs");
  truncateSync(file, 50_000_001);
  assert.equal((await send(good)).status, 200);
  assert.equal(rows().length, 1);
  assert.equal(readdirSync(dir).filter((n) => /^leads-.*\.jsonl$/.test(n)).length, 1);
});
test("the Sheet alone keeps every message of a busy address", async (t) => {
  const wall = path.join(dir, "wall.txt");
  writeFileSync(wall, "");
  let now = Date.now(),
    rowsSent = 0;
  const notices: string[] = [];
  t.mock.method(Date, "now", () => now);
  t.mock.method(globalThis, "fetch", async (_: string, o: RequestInit) => {
    rowsSent++;
    notices.push(JSON.parse(String(o.body)).notice);
    return Response.json({ ok: true });
  });
  Object.assign(process.env, {
    LEADS_DIR: path.join(wall, "nowhere"),
    SHEET_WEBHOOK_URL: "https://script.google.com/x",
    SHEET_WEBHOOK_SECRET: "test-value",
  });
  for (let i = 0; i < 8; i++) {
    now += 660_000;
    assert.equal((await send(good, { "x-forwarded-for": "203.0.113.77" })).status, 200);
  }
  assert.equal(rowsSent, 8);
  // The inbox of the Sheet's owner has the same limit as the website's own emails.
  assert.deepEqual(notices.slice(5), ["false", "false", "false"]);
  delete process.env.SHEET_WEBHOOK_URL;
  delete process.env.SHEET_WEBHOOK_SECRET;
  process.env.LEADS_DIR = dir;
});
