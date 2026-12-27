import "server-only";
import { appendFile, mkdir, readdir, rename, stat } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";
import type { LeadInput } from "./lead";

/** A checked message, ready to be saved. */
export type Lead = LeadInput & { id: string; at: string; call: boolean; page: string };

/** A leading =, +, -, @, tab or return would run as a formula in Google Sheets or Excel. */
export const sheetSafe = (s: string) => (/^[\s]*[=+\-@\t\r]/.test(s) ? `'${s}` : s);

/** Size in bytes at which a new file is started. */
const FULL = 50_000_000;
/** Size in bytes of all files together at which nothing more is saved. */
const TOTAL = 500_000_000;

/** One line per message. A full file is put aside with its date, and a flood cannot fill the disk. */
async function toFile(lead: Lead) {
  const dir = path.resolve(
    /* turbopackIgnore: true */ process.cwd(),
    process.env.LEADS_DIR || ".data",
  );
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const file = path.join(dir, "leads.jsonl");
  const sizes = await Promise.all(
    (await readdir(dir))
      .filter((n) => /^leads.*\.jsonl$/.test(n))
      .map((n) =>
        stat(path.join(dir, n)).then(
          (s) => s.size,
          () => 0,
        ),
      ),
  );
  if (sizes.reduce((a, b) => a + b, 0) > TOTAL) throw new Error("the leads folder is full");
  if (
    (await stat(file).then(
      (s) => s.size,
      () => 0,
    )) > FULL
  ) {
    console.warn("[leads] the file is full, starting a new one");
    await rename(
      file,
      path.join(dir, `leads-${new Date().toISOString().replace(/[:.]/g, "-")}-${lead.id}.jsonl`),
    ).catch(() => {});
  }
  await appendFile(file, JSON.stringify(lead) + "\n", { encoding: "utf8", mode: 0o600 });
}

/**
 * Adds a row to the Google Sheet. `notice` tells its script whether an email may follow. Returns false
 * when no sheet is set up.
 */
async function toSheet(lead: Lead, notice: boolean) {
  const url = process.env.SHEET_WEBHOOK_URL;
  const secret = process.env.SHEET_WEBHOOK_SECRET;
  if (!url || !secret) return false;
  if (!url.startsWith("https://script.google.com/"))
    throw new Error("SHEET_WEBHOOK_URL must be a script.google.com address");
  const row = Object.fromEntries(Object.entries(lead).map(([k, v]) => [k, sheetSafe(String(v))]));
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ secret, notice: String(notice), ...row }),
    signal: AbortSignal.timeout(9000),
    cache: "no-store",
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.ok) throw new Error(`Sheet answered ${res.status}`);
  return true;
}

/** The email account from the settings, or null when none is set up. */
function mailer() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, LEADS_TO } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  const port = Number(SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });
  return {
    transport,
    from: { name: "LYNORM website", address: SMTP_USER },
    to: LEADS_TO || SMTP_USER,
  };
}

/** Said once a day when a limit for notices is reached, so silence is never mistaken for a quiet day. */
export async function tellPaused() {
  const m = mailer();
  if (!m) return;
  await m.transport
    .sendMail({
      from: m.from,
      to: m.to,
      subject: "Website notices are paused",
      text: "The website received an unusual number of messages, so email notices pause. They start again within an hour, or tomorrow if 100 were sent today. This note comes once a day.\n\nPlease read the new messages in the Google Sheet, or in leads.jsonl if the server has a folder for them. If there is neither, the form asks visitors to use WhatsApp while notices are paused.",
    })
    .catch((e) =>
      console.error(
        `[leads] pause notice failed: ${e instanceof Error ? e.message.slice(0, 160) : "unknown"}`,
      ),
    );
}

/**
 * Tells the founders by email. Replying writes to the visitor. Returns false when email is not set
 * up.
 */
async function toEmail(lead: Lead) {
  const m = mailer();
  if (!m) return false;
  await m.transport.sendMail({
    from: m.from,
    to: m.to,
    replyTo: { name: lead.name, address: lead.email },
    subject: `${lead.call ? "Call request" : "New message"}: ${lead.topic}, ${lead.name}`,
    text: [
      `Name: ${lead.name}`,
      `Email: ${lead.email}`,
      `Phone or WhatsApp: ${lead.phone || "not given"}`,
      `Needs: ${lead.topic}`,
      `Wants a call: ${lead.call ? "yes" : "no"}`,
      `Sent from: ${lead.page}`,
      `Time: ${lead.at}`,
      "",
      lead.message,
      "",
      `Reference ${lead.id}`,
    ].join("\n"),
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  return true;
}

/** Saves the lead first, then tells the founders. Personal details are never written to the log. */
export async function deliverLead(lead: Lead, notice = true) {
  const failed = (what: string, e: unknown) =>
    console.error(
      `[lead ${lead.id}] ${what} failed: ${e instanceof Error ? e.message.slice(0, 160) : "unknown"}`,
    );
  let file = false;
  try {
    await toFile(lead);
    file = true;
  } catch (e) {
    failed("file", e);
  }
  if (!notice) console.warn(`[lead ${lead.id}] no email notice, too many messages`);
  const [sheet, email] = await Promise.allSettled([
    toSheet(lead, notice),
    notice ? toEmail(lead) : false,
  ]);
  if (sheet.status === "rejected") failed("sheet", sheet.reason);
  if (email.status === "rejected") failed("email", email.reason);
  const told = [sheet, email].some((r) => r.status === "fulfilled" && r.value);
  const broken = [sheet, email].some((r) => r.status === "rejected");
  const state = (r: PromiseSettledResult<boolean>) =>
    r.status === "rejected" ? "failed" : r.value ? "sent" : "off";
  return {
    stored: file || told,
    delayed: !told && (broken || !notice),
    file,
    sheet: state(sheet),
    email: state(email),
  };
}
