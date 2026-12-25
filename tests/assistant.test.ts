// Norm: every kind of question has to find the right prepared answer. Run with npm test.
import assert from "node:assert/strict";
import test from "node:test";
import { answers, byId } from "../src/content/answers";
import { build, find } from "../src/lib/search";

const index = build(answers);
const cases: [string, string | string[]][] = [
  ["hi", "hello"],
  ["Assalam o alaikum", "hello"],
  ["how much does a website cost?", ["price", "price-what"]],
  ["price?", "price"],
  ["website kitne ki hai", "price"],
  ["apki rates kya hain", "price"],
  ["what do you do", "services"],
  ["services", "services"],
  ["do you make shopify stores", "sub-web-development-4"],
  ["i need a video editor", "sv-video-editing"],
  ["can you edit reels", ["sub-video-editing-0", "sv-video-editing"]],
  ["whatsapp chatbot", "ai-whatsapp"],
  ["what is your whatsapp number", "whatsapp"],
  ["give me your number", "number"],
  ["apna whatsapp number do", "whatsapp"],
  ["contact details", "contact"],
  ["i want to talk to your team", "human"],
  ["team se rabta karna hai", ["contact", "human"]],
  ["email address", "email"],
  ["refund", "refund"],
  ["can i get my money back", "refund"],
  ["how long will it take", "speed"],
  ["how long", "speed"],
  ["how long does seo take", "mk-time"],
  ["who is ahsan", "ahsan"],
  ["who is the owner", "founders"],
  ["where are you located", "where"],
  ["do you have an office", "where"],
  ["can we schedule a zoom meeting", "call"],
  ["do you sign nda", "nda"],
  ["who owns the code", "ownership"],
  ["how do i pay", ["payment-method", "payment"]],
  ["can i see your portfolio", "work"],
  ["is this a real ai", "are-you-ai"],
  ["difference between agent and chatbot", "ai-diff"],
  ["seo", ["sub-digital-marketing-0", "sv-digital-marketing"]],
  ["logo design", ["sub-graphic-design-0", "sv-graphic-design"]],
  ["do you build crm", ["sub-software-development-2"]],
  ["mobile app", "web-mobile"],
  ["will you post without asking me", "sm-approve"],
  ["does this site use cookies", "cookies"],
  ["thanks", "thank"],
  ["wesbite price", "price"],
  ["urgent work", "urgent"],
  ["what does lynorm mean", "name"],
  ["podcast editing", ["sub-video-editing-2", "sv-video-editing"]],
  ["do you film", "vid-shoot"],
  ["are you hiring", "jobs"],
  ["revisions", "changes"],
];
for (const [q, want] of cases) {
  test(q, () => {
    const got = find(index, q).answer?.id;
    const ok = [want].flat().map((w) => (w === "thank" ? "thanks" : w));
    assert.ok(got && ok.includes(got), `got ${got}, wanted ${ok}`);
  });
}
for (const q of [
  "what is the capital of france",
  "asdf qwer zxcv",
  "",
  "???",
  "who won the cricket world cup",
  "recipe for biryani",
])
  test(`no answer: ${q}`, () => assert.equal(find(index, q).answer, null));
test("ids are unique and every link points somewhere", () => {
  assert.equal(byId.size, answers.length);
  for (const a of answers) for (const n of a.next || []) assert.ok(byId.has(n), `${a.id} -> ${n}`);
});
test("every prepared question finds itself", () => {
  for (const a of answers) assert.equal(find(index, a.q).answer?.id, a.id, a.q);
});
test("hostile input is safe and quick", () => {
  const t = performance.now();
  find(index, "<script>alert(1)</script> ".repeat(400));
  assert.ok(performance.now() - t < 400);
});
test("contact questions bring our numbers and buttons", () => {
  for (const id of ["human", "contact", "email", "whatsapp", "number"])
    assert.ok(byId.get(id)?.reach, id);
});
test("no dashes in the answers", () => {
  for (const a of answers) assert.doesNotMatch(a.a, /[\u2013\u2014]/, a.id);
  console.log(answers.length, "answers");
});
