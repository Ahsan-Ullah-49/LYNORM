// Share pictures, one per page, for WhatsApp, Facebook, LinkedIn and X previews: node scripts/art/og.mjs
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdir, readFile } from "node:fs/promises";
const pages = {
  "web-development": ["Web<br>Development", "Business websites, 3D websites<br>and landing pages."],
  "ai-automation": [
    "AI<br>Automation",
    "Assistants and workflows that<br>answer, sort and follow up.",
  ],
  "video-editing": ["Video<br>Editing", "Reels, podcasts, ads<br>and long videos."],
  "digital-marketing": ["Digital<br>Marketing", "SEO, Google Ads<br>and Meta Ads."],
  "social-media-management": [
    "Social Media<br>Management",
    "Planning, posts,<br>reels and replies.",
  ],
  "software-development": [
    "Software<br>Development",
    "SaaS apps, dashboards,<br>CRMs and systems.",
  ],
  "graphic-design": ["Graphic<br>Design", "Logos, brand identity,<br>posts and print."],
  services: [
    "Seven<br>services,<br>one team.",
    "Web, AI, video, marketing,<br>software and design.",
  ],
  work: ["Our work", "Websites, software, AI,<br>video and design."],
  about: ["Two founders,<br>one team.", "Ahsan Ullah and Ikram Raza."],
  contact: [
    "Tell us what<br>you need.",
    "WhatsApp, a call or a few lines<br>by form. Asking is free.",
  ],
};
const data = async (f, t) => `data:${t};base64,${(await readFile(f)).toString("base64")}`;
const font = await data("src/fonts/archivo-latin.woff2", "font/woff2");
const scene = await data(
  process.argv[2] || "../Branding/07 3D Renders/Mark on Lacquer wide 2560x1440.png",
  "image/png",
);
const word = (await readFile("src/components/ui/Logo.tsx", "utf8")).match(
  /const WORD =\s*"([^"]+)"/,
)[1];
await mkdir("public/og", { recursive: true });
const b = await chromium.launch({ channel: "chrome" }),
  p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, [title, text]] of Object.entries(pages)) {
  await p.setContent(`<style>@font-face{font-family:A;src:url(${font});font-weight:400 800;font-stretch:100% 125%}*{margin:0}body{width:1200px;height:630px;overflow:hidden;font-family:A;color:#cfe3f2;background:url(${scene}) 50% 50%/1200px auto #3b0a16;-webkit-font-smoothing:antialiased}main{position:absolute;left:76px;top:0;height:630px;display:grid;align-content:center;gap:24px}h1{font-size:78px;line-height:.98;font-stretch:125%;font-weight:800;letter-spacing:-.02em}p{font-size:31px;line-height:1.34;font-weight:560}svg{position:absolute;left:76px;top:56px;width:182px}</style>
  <svg viewBox="0 0 431.76 58"><path fill="#cfe3f2" d="${word}"/></svg><main><h1>${title}</h1><p>${text}</p></main>`);
  await p.evaluate(() => document.fonts.ready);
  const right = await p.evaluate(() => {
    const r = document.createRange();
    r.selectNodeContents(document.querySelector("main"));
    return Math.round(r.getBoundingClientRect().right);
  });
  if (right > 755) console.log(name, "runs into the mark at", right);
  await sharp(await p.screenshot())
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(`public/og/${name}.jpg`);
}
await b.close();
