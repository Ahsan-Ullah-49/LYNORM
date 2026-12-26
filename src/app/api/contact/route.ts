import { randomUUID } from "node:crypto";
import { z } from "zod";
import { checkLead, limits } from "@/lib/lead";
import { deliverLead, tellPaused } from "@/lib/leads.server";
import { site } from "@/content/site";
import { allow } from "@/lib/limit";

/** Node.js is needed for the file system and for sending email. */
export const runtime = "nodejs";

/** Largest request that is read. A full form is far smaller. */
const MAX_BYTES = 16_000;
/**
 * Twice the real limit passes here, so checkLead can explain the problem instead of a plain 400.
 */
const text = (max: number) =>
  z
    .string()
    .max(max * 2)
    .default("");
/**
 * Shape of the request. `extra_note` is the hidden field and `took` the milliseconds spent on the
 * form.
 */
const Body = z.object({
  name: text(limits.name),
  email: text(limits.email),
  phone: text(limits.phone),
  topic: text(80),
  message: text(limits.message),
  call: z.boolean().default(false),
  extra_note: z.string().max(500).nullish(),
  took: z.number().finite().default(0),
  page: z.string().max(200).default(""),
});

const reply = (body: object, status: number, headers?: HeadersInit) =>
  Response.json(body, { status, headers: { "cache-control": "no-store", ...headers } });

/**
 * TRUST_PROXY is the number of proxies in front of the app that you control or rent:
 * 1 for the hosting proxy, 2 when a CDN such as Cloudflare stands before it.
 * Each proxy adds one address on the right, so the visitor is that many steps from the end.
 * Vercel sets VERCEL itself and writes the address on its own, so there 1 is the default.
 */
function visitor(req: Request) {
  const hops = Number(process.env.TRUST_PROXY || (process.env.VERCEL ? 1 : 0));
  if (!Number.isInteger(hops) || hops < 1) return "shared";
  const chain = (req.headers.get("x-forwarded-for") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const ip = chain.at(-hops);
  if (!ip) return "shared";
  // One IPv6 customer owns a whole /64, so count the first four groups.
  if (ip.includes(":") && !ip.includes(".")) {
    const [head, tail] = ip.toLowerCase().split("::");
    const left = head.split(":").filter(Boolean),
      right = tail ? tail.split(":") : [];
    const all = ip.includes("::")
      ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right]
      : left;
    return all
      .slice(0, 4)
      .map((g) => g.replace(/^0+(?=.)/, ""))
      .join(":")
      .slice(0, 64);
  }
  return ip.slice(0, 64);
}

/** The proxy may pass its own Host, so the public address counts too. */
function sameSite(origin: string, host: string | null) {
  let from = "";
  try {
    from = new URL(origin).host;
  } catch {}
  if (!from) return false;
  const home = new URL(site.url).host.replace(/^www\./, "");
  return from === host || from === home || from === `www.${home}`;
}

/** Reads the body piece by piece and stops at the limit. Returns null when it is too large. */
async function readLimited(req: Request) {
  if (!req.body) return "";
  const reader = req.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      return null;
    }
    parts.push(value);
  }
  return Buffer.concat(parts).toString("utf8");
}

/**
 * Receives the contact form.
 * Order matters: cheap checks first (origin, type, size), then bots, then the fields, then the
 * limits,
 * and only then the message is saved and the founders are told.
 */
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && !sameSite(origin, req.headers.get("host"))) return reply({ error: "origin" }, 403);
  if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json"))
    return reply({ error: "type" }, 415);

  const raw = await readLimited(req);
  if (raw === null) return reply({ error: "size" }, 413);
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return reply({ error: "format" }, 400);
  }
  const parsed = Body.safeParse(json);
  if (!parsed.success) return reply({ error: "format" }, 400);
  const b = parsed.data;

  // Bots fill the hidden field or answer within a second. They get a normal answer and nothing is stored.
  if (b.extra_note || (b.took >= 0 && b.took < 1200)) {
    console.warn(
      `[contact] dropped as automated: ${b.extra_note ? "hidden field filled" : "too fast"}`,
    );
    return reply({ ok: true }, 200);
  }

  const input = {
    name: b.name.trim(),
    email: b.email.trim(),
    phone: b.phone.trim(),
    topic: b.topic,
    message: b.message.trim(),
  };
  const errors = checkLead(input);
  if (Object.keys(errors).length) return reply({ errors }, 422);

  const who = visitor(req);
  const perVisitor = who === "shared" ? 30 : 5;
  if (!allow(`v:${who}`, perVisitor, 600_000))
    return reply({ error: "limit" }, 429, { "retry-after": "600" });
  if (!allow("all", 600, 3_600_000))
    return reply({ error: "busy" }, 429, { "retry-after": "3600" });

  const page = /^\/[\w\-/]*$/.test(b.page) ? b.page : "/";
  // In a flood the server folder and the Sheet still get every message, but the founders' inbox is
  // left alone. With neither of them, as on Vercel without a Sheet, the visitor gets a 503.
  // One address is stopped first, so it cannot use up the notices meant for everyone else.
  const own = who === "shared" || allow(`n:${who}`, 5, 86_400_000);
  const hour = own && allow("notify-hour", 40, 3_600_000);
  const email = hour && allow("notify-day", 100, 86_400_000);
  const paused = own && !email && allow("notify-paused", 1, 86_400_000) ? tellPaused() : null;
  const result = await deliverLead(
    { ...input, call: b.call, page, id: randomUUID().slice(0, 8), at: new Date().toISOString() },
    email,
  );
  // A serverless host may stop the function after the answer, so the notice has to go out first.
  await paused;
  if (!result.stored) return reply({ error: "store" }, 503);
  return reply(result.delayed ? { ok: true, delayed: true } : { ok: true }, 200);
}
