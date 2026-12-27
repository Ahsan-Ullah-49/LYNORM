// The script inside the Google Sheet, run against stand-ins for Google's services.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const code = readFileSync("docs/form-sheet.gs", "utf8");
type Mail = { to: string; replyTo: string; subject: string; body: string };
function run(
  props: Record<string, string>,
  { quota = 100, refuse = (m: Mail): boolean => !m } = {},
) {
  const rows: string[][] = [],
    mails: Mail[] = [];
  const box = vm.createContext({
    console: { error() {} },
    ContentService: {
      MimeType: { JSON: "json" },
      createTextOutput: (s: string) => ({ setMimeType: () => JSON.parse(s) }),
    },
    PropertiesService: {
      getScriptProperties: () => ({ getProperty: (k: string) => props[k] ?? null }),
    },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheets: () => [
          { getLastRow: () => rows.length, appendRow: (r: string[]) => rows.push([...r]) },
        ],
      }),
    },
    MailApp: {
      getRemainingDailyQuota: () => quota - mails.length,
      sendEmail(m: Mail) {
        if (refuse(m)) throw new Error("refused");
        mails.push({ ...m });
      },
    },
  });
  vm.runInContext(code, box);
  const post = (body: unknown) =>
    box.doPost({ postData: { contents: typeof body === "string" ? body : JSON.stringify(body) } });
  return { rows, mails, post };
}
const lead = {
  secret: "right",
  at: "2026-12-27T10:00:00Z",
  name: "Test Person",
  email: "test@example.com",
  phone: "'+92 300 0000000",
  topic: "Web Development",
  call: "true",
  message: "Hello there",
  page: "/contact",
  id: "abc",
};

test("the Sheet script writes a heading, then one row per message", () => {
  const s = run({ SECRET: "right" });
  assert.equal(s.post(lead).ok, true);
  assert.equal(s.post(lead).ok, true);
  assert.equal(s.rows.length, 3);
  assert.equal(s.rows[0][0], "at");
  assert.deepEqual(s.rows[1].slice(1, 4), [`'${lead.name}`, `'${lead.email}`, lead.phone]);
  assert.equal(s.mails.length, 0);
});
test("the Sheet script refuses a wrong, missing or unset secret", () => {
  for (const [props, body] of [
    [{ SECRET: "right" }, { ...lead, secret: "wrong" }],
    [{ SECRET: "right" }, { ...lead, secret: undefined }],
    [{}, { ...lead, secret: "" }],
    [{ SECRET: "right" }, "{broken"],
  ] as [Record<string, string>, unknown][]) {
    const s = run(props);
    assert.equal(s.post(body).ok, false);
    assert.equal(s.rows.length, 0);
  }
});
test("the Sheet script sends a notice, and a broken one does not lose the row", () => {
  const s = run({ SECRET: "right", NOTIFY: "me@example.com" });
  assert.equal(s.post(lead).ok, true);
  assert.equal(s.mails[0].to, "me@example.com");
  assert.equal(s.mails[0].replyTo, lead.email);
  assert.match(s.mails[0].body, /WhatsApp: \+92 300/);
  const b = run({ SECRET: "right", NOTIFY: "me@example.com" }, { refuse: () => true });
  assert.equal(b.post(lead).ok, true);
  assert.equal(b.rows.length, 2);
});
test("the Sheet script keeps a phone number and formulas as text", () => {
  const s = run({ SECRET: "right" });
  s.post({ ...lead, phone: "03001234567", message: "=1+1" });
  assert.equal(s.rows[1][3], "'03001234567");
  assert.equal(s.rows[1][6], "'=1+1");
});
test("the Sheet script leaves the inbox alone in a flood and says when it stops", () => {
  const s = run({ SECRET: "right", NOTIFY: "me@example.com" }, { quota: 2 });
  s.post({ ...lead, notice: "false" });
  assert.equal(s.mails.length, 0);
  for (let i = 0; i < 4; i++) assert.equal(s.post({ ...lead, notice: "true" }).ok, true);
  assert.equal(s.rows.length, 6);
  assert.equal(s.mails.length, 2);
  assert.match(s.mails[1].subject, /paused/);
});
test("a reply address Google refuses does not cost the notice", () => {
  const s = run(
    { SECRET: "right", NOTIFY: "me@example.com" },
    { refuse: (m) => m.replyTo !== undefined },
  );
  s.post(lead);
  assert.equal(s.mails.length, 1);
  assert.equal(s.mails[0].replyTo, undefined);
});
