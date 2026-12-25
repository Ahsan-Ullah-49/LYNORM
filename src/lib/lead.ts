/** Field rules shared by the form in the browser and the server. */
import { services } from "@/content/services";

/** Choices in "What do you need?". */
export const topics = [...services.map((s) => s.name), "Something else", "Not sure yet"];
/** Longest text allowed in each field. */
export const limits = { name: 80, email: 160, phone: 30, message: 3000 } as const;

export type LeadInput = {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
};
export type LeadErrors = Partial<Record<keyof LeadInput, string>>;

/** The line that stands before the message when a call time was picked. */
const ASKED = /^Call request: \w+, \w+ \d+ at \d+ [ap]m(?: \([^)\n]* time\))?\.[ \t]*\n?/gm;
/** The message without the picked call time. */
export const bare = (message: string) => message.replace(ASKED, "");
/** Puts the picked call time first and keeps every word the visitor typed. An earlier picked time is replaced. */
export const withNote = (note: string, kept: string) =>
  note ? [note, bare(kept)].filter(Boolean).join("\n") : kept;

/**
 * Something, an @, and a domain with an ending. Characters that could confuse a mail program are
 * refused.
 */
const EMAIL = /^[^\s@<>"(),;:\\]+@[^\s@<>"(),;:\\]+\.[^\s@<>"(),;:\\.]{2,}$/;
// Control characters never belong in a name, an email or a phone number.
const CONTROL = /[\u0000-\u001f\u007f\u2028\u2029]/;

/** Returns one sentence per wrong field. An empty object means everything is fine. */
export function checkLead(v: LeadInput): LeadErrors {
  const e: LeadErrors = {};
  if (v.name.trim().length < 2) e.name = "Please add your name.";
  else if (v.name.length > limits.name || CONTROL.test(v.name))
    e.name = "Please use a shorter name.";
  if (!v.email.trim()) e.email = "Please add your email so we can reply.";
  else if (
    v.email.length > limits.email ||
    CONTROL.test(v.email.trim()) ||
    !EMAIL.test(v.email.trim())
  )
    e.email = "This email looks incomplete. Example: name@company.com";
  if (
    v.phone.trim() &&
    (!/^[+()\d\s.-]{6,}$/.test(v.phone.trim()) ||
      CONTROL.test(v.phone) ||
      v.phone.length > limits.phone)
  )
    e.phone = "Use numbers and a country code, or leave this empty.";
  if (!topics.includes(v.topic)) e.topic = "Please choose one.";
  if (v.message.trim().length < 10)
    e.message = "Please write a sentence or two about what you need.";
  else if (v.message.length > limits.message)
    e.message = `Please keep it under ${limits.message} characters.`;
  return e;
}
