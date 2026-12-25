/** Sends one test message to the founders themselves, the same way the contact form does. Run: npm run check:mail */
import nextEnv from "@next/env";
import { deliverLead } from "../../src/lib/leads.server";

// The same loader as the site, so a password with # or $ is read the same way.
nextEnv.loadEnvConfig(process.cwd(), false, { info: () => {}, error: console.error });
const to = process.env.LEADS_TO || process.env.SMTP_USER || "";
const hidden = to
  .split(",")
  .map((a) => a.trim().replace(/^(.).*(@.*)$/, "$1***$2"))
  .join(", ");
const r = await deliverLead({
  id: "test",
  at: new Date().toISOString(),
  name: "LYNORM test",
  email: process.env.SMTP_USER || "test@example.com",
  phone: "",
  topic: "Something else",
  message:
    "This is a test from npm run check:mail. If you can read it, messages from the website reach you.",
  call: false,
  page: "/contact",
});
const word = {
  sent: "sent",
  failed: "FAILED, the reason is in the line above",
  off: "not set up yet",
};
console.log(`\nLeads file:    ${r.file ? "saved" : "FAILED, the reason is in the line above"}`);
console.log(
  `Email:         ${word[r.email as keyof typeof word]}${r.email === "sent" ? `. Look in the inbox and spam of ${hidden}` : r.email === "off" ? ". Fill in SMTP_HOST, SMTP_USER and SMTP_PASS" : ""}`,
);
console.log(
  `Google Sheet:  ${word[r.sheet as keyof typeof word]}${r.sheet === "off" ? " (optional)" : ""}\n`,
);
process.exitCode = r.file && r.email === "sent" && r.sheet !== "failed" ? 0 : 1;
