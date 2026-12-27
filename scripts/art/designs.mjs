// Draws our sample designs and ads. Usage: node scripts/art/designs.mjs [name,name]
// The Tarro pieces use the pictures made by scripts/art/drink-shots.mjs.
// The brands on them are invented. orion-education.webp is real work and is not drawn here.
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import sharp from "sharp";

const data = async (f, t) => `data:${t};base64,${(await readFile(f)).toString("base64")}`;
const font = await data("src/fonts/archivo-latin.woff2", "font/woff2");
const cup = await data("scripts/art/raw/cup.webp", "image/webp");
const tide = await data("scripts/art/raw/tide.webp", "image/webp");
const shot = Object.fromEntries(
  await Promise.all(
    ["hero", "cut", "limecan", "plumcan", "above", "row", "slices", "trio"].map(async (n) => [
      n,
      await data(`scripts/art/raw/tarro/${n}.webp`, "image/webp"),
    ]),
  ),
);
const icon = (d, s = 30, w = 2.4) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`;
const HEART = "M12 20s-8-5-8-11a4.4 4.4 0 0 1 8-2.4A4.4 4.4 0 0 1 20 9c0 6-8 11-8 11z",
  TALK = "M4 5h16v11H11l-5 4v-4H4z",
  SEND = "M3 11l18-8-7 18-3-7z",
  KEEP = "M6 3h12v18l-6-5-6 5z";
/** A phone with a screen of its own. x, y, width, then what is on it. */
const phone = (x, y, w, h, body, turn = 0) =>
  `<div class="a" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;padding:14px;border-radius:64px;background:#16110f;transform:rotate(${turn}deg);box-shadow:0 50px 80px rgb(0 0 0/.34)"><div style="position:relative;width:100%;height:100%;border-radius:51px;overflow:hidden;background:#fff;color:#17120f">${body}<div class="a" style="left:50%;top:14px;width:120px;height:32px;margin-left:-60px;border-radius:20px;background:#16110f"></div></div></div>`;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

const post = (bg, ink, words, size = 62) =>
  `<div style="background:${bg};color:${ink};display:grid;align-content:end;padding:16px;font:900 ${size}px/.86 A;font-stretch:112%;letter-spacing:-.04em">${words}</div>`;
const pic = (n) =>
  `<img src="${shot[n]}" style="width:100%;height:100%;object-fit:cover;display:block">`;

const art = {
  // Packaging, the picture alone
  "tarro-cans": [[1500, 1200], "", `<img src="${shot.trio}" style="width:1500px;height:1200px">`],
  // Poster: the can stands in front of the words
  "tarro-poster": [
    [1080, 1350],
    "background:#ffdfae;color:#8f1d0c",
    `<div class="a" style="left:0;right:0;bottom:0;height:568px;background:#ff6a1f"></div>
     <div class="a" style="left:44px;top:128px;font:900 246px/.88 A;font-stretch:108%;letter-spacing:-14px">Cold<br>can.<br><span style="color:#ff6a1f">No</span><br><span style="color:#ffdfae">rush.</span></div>
     <img class="a" src="${shot.cut}" style="left:290px;top:1100px;width:300px;transform:rotate(30deg);filter:saturate(2) brightness(.93)"><img class="a" src="${shot.cut}" style="left:800px;top:60px;width:330px;transform:rotate(-20deg);filter:saturate(2) brightness(.93)"><img class="a" src="${shot.cut}" style="left:350px;top:40px;width:150px;transform:rotate(70deg);filter:blur(2px) saturate(2) brightness(.93)">
     <img class="a" src="${shot.hero}" style="left:440px;top:230px;width:660px;filter:drop-shadow(-30px 46px 34px rgb(90 20 0/.42))">
     <div class="a" style="left:50px;top:52px;font:800 32px/1 A">Tarro, blood orange</div>
     <div class="a" style="left:50px;bottom:52px;color:#ffdfae;font:700 32px/1.2 A">In the fridge<br>next to the milk</div>`,
  ],
  // One offer on three places: social ad, search ad, landing page
  "tarro-ads": [
    [1200, 1200],
    "background:#1d4a2c;color:#f4f7cf",
    `<div class="a" style="left:54px;top:84px;width:800px;height:720px;background:#fff;color:#17301f;box-shadow:0 40px 70px rgb(0 0 0/.3)">
       <div style="height:54px;background:#e4e9dc;display:flex;align-items:center;gap:10px;padding:0 20px"><i class="d"></i><i class="d"></i><i class="d"></i><span style="margin-left:16px;background:#fff;padding:7px 18px;font:550 19px/1 A;flex:1">tarro.example/lime</span></div>
       <div style="position:relative;height:666px;background:#b9d934;overflow:hidden"><img class="a" src="${shot.limecan}" style="left:330px;top:0;width:666px;height:666px;object-fit:cover;clip-path:polygon(26% 0,100% 0,100% 100%,0 100%)">
         <div class="a" style="left:34px;top:34px;font:850 30px/1 A">Tarro</div><div class="a" style="left:32px;top:148px;font:900 98px/.86 A;font-stretch:112%;letter-spacing:-5px">New.<br>Green.<br>Cold.</div><div class="a" style="left:34px;top:440px;font:600 25px/1.35 A;width:300px">Lime and mint is here. Try a box of six.</div><div class="a" style="left:34px;top:542px;background:#1d4a2c;color:#f4f7cf;font:750 25px/1 A;padding:20px 26px">Get my box</div></div></div>
     <div class="a" style="left:54px;bottom:84px;width:690px;background:#fff;color:#202124;padding:30px 34px 32px;box-shadow:0 40px 70px rgb(0 0 0/.3)">
       <div style="display:flex;align-items:center;gap:14px;border:2px solid #dfe1e5;border-radius:40px;padding:15px 24px;font:500 24px/1 A;margin-bottom:24px">${icon("M10 17a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM15 15l6 6", 26)}cold drinks box delivery</div>
       <div style="font:750 20px/1 A;margin-bottom:12px">Sponsored <span style="font-weight:500;color:#4d5156">&nbsp;tarro.example</span></div>
       <div style="font:650 33px/1.15 A;color:#1a0dab;margin-bottom:10px">Tarro lime and mint, box of six</div><div style="font:480 22px/1.4 A;color:#4d5156">New flavor, sent cold to your door. Pick a day, pay when it arrives.</div></div>
     ${phone(
       724,
       196,
       426,
       880,
       `<div style="padding:74px 20px 14px;display:flex;align-items:center;gap:12px"><b style="width:50px;height:50px;border-radius:50%;background:#1d4a2c;color:#b9d934;display:grid;place-items:center;font:900 28px/1 A">T</b><span style="font:750 21px/1.2 A">tarro<br><small style="font:500 17px/1 A;color:#6b6b6b">Sponsored</small></span></div>
        <div style="position:relative;height:476px;overflow:hidden;background:#1b4d2b"><img class="a" src="${shot.limecan}" style="left:-6px;top:92px;width:404px;height:404px;mask-image:linear-gradient(transparent,#000 14%)"><div class="a" style="left:20px;top:20px;color:#f4f7cf;font:900 54px/.88 A;font-stretch:112%;letter-spacing:-2.5px">Hot day?<br>Fixed.</div></div>
        <div style="background:#1d4a2c;color:#f4f7cf;padding:18px 20px;font:750 21px/1 A;display:flex;justify-content:space-between">Shop now<span>&gt;</span></div>
        <div style="padding:18px 20px 0;display:flex;gap:18px">${icon(HEART)}${icon(TALK)}${icon(SEND)}<span style="margin-left:auto">${icon(KEEP)}</span></div><div style="padding:14px 20px;font:500 19px/1.35 A"><b>tarro</b> Lime and mint, straight from the ice.</div>`,
     )}`,
  ],
  // The page of the brand and the plan behind it
  "tarro-feed": [
    [1080, 1350],
    "background:#ff9aa6;color:#36081f",
    `<div class="a" style="right:0;top:0;width:430px;height:1350px;background:#7a2048"></div>
     ${phone(
       70,
       90,
       600,
       1240,
       `<div style="padding:78px 26px 0;display:flex;align-items:center;gap:20px"><b style="width:104px;height:104px;border-radius:50%;background:#ff6a1f;color:#ffe2b8;display:grid;place-items:center;font:900 60px/1 A">T</b><span style="font:800 30px/1.15 A">tarro<br><small style="font:500 21px/1.3 A;color:#5c5451">Sparkling drinks, three flavors</small></span></div>
        <div style="padding:22px 26px 0;display:flex;gap:12px;font:700 20px/1 A;text-align:center"><span style="flex:1;background:#36081f;color:#fff;padding:15px">Follow</span><span style="flex:1;background:#eee7e4;padding:15px">Message</span></div>
        <div style="margin-top:26px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:226px;gap:5px">${pic("plumcan")}${post("#ff6a1f", "#ffe2b8", "Shake<br>it?<br>No.", 48)}${pic("above")}${pic("slices")}${pic("limecan")}${post("#36081f", "#ff9aa6", "Lunch<br>needs<br>this", 50)}${post("#b9d934", "#1d4a2c", "Mint<br>is<br>back", 58)}${pic("row")}${pic("trio")}${pic("above")}${pic("plumcan")}${pic("slices")}</div>`,
     )}
     <div class="a" style="right:34px;top:170px;width:376px;background:#fff6ec;color:#36081f;padding:32px 24px 16px;box-shadow:0 40px 70px rgb(40 0 20/.34)"><div style="font:850 38px/1 A;margin-bottom:20px">This week</div>${[
       ["Mon", "plumcan", "Photo post"],
       ["Tue", "above", "Reel, ice and orange"],
       ["Thu", "limecan", "New flavor"],
       ["Fri", "row", "Story with a question"],
       ["Sun", "slices", "Weekend post"],
     ]
       .map(
         ([d, n, w]) =>
           `<div style="display:flex;align-items:center;gap:16px;padding:14px 0;border-top:2px solid rgb(54 8 31/.16)"><b style="font:800 21px/1 A;width:50px">${d}</b><img src="${shot[n]}" style="width:72px;height:72px;object-fit:cover"><span style="font:600 21px/1.2 A">${w}</span></div>`,
       )
       .join("")}</div>
     <div class="a" style="right:34px;top:890px;width:340px;background:#ff6a1f;color:#36081f;padding:26px 28px;font:650 25px/1.3 A;box-shadow:0 30px 50px rgb(40 0 20/.3)">Is the lime one very sweet?<div style="margin-top:16px;background:#fff6ec;padding:16px 18px;font-size:22px">A little. The mint keeps it fresh.</div></div>`,
  ],
  // Video thumbnail
  "thumb-desk": [
    [1280, 720],
    "background:#ffd23a;color:#161310",
    `<svg class="a" width="1280" height="720" viewBox="0 0 1280 720">
      <path d="M700 0h580v720H560z" fill="#161310"/>
      <rect x="760" y="430" width="440" height="26" fill="#ffd23a"/><rect x="800" y="456" width="22" height="190" fill="#ffd23a"/><rect x="1140" y="456" width="22" height="190" fill="#ffd23a"/>
      <rect x="850" y="210" width="270" height="172" fill="#fff"/><rect x="866" y="226" width="238" height="140" fill="#e8482b"/><path d="M965 266v62l54-31z" fill="#fff"/><rect x="970" y="382" width="30" height="48" fill="#fff"/><rect x="930" y="420" width="110" height="10" fill="#fff"/>
      <path d="M1150 430V318h40v112zM1158 318l-22-66 34 40 6-58 14 60 30-38-24 62z" fill="#4aa86b"/>
      <path d="M800 430v-60h36v60z" fill="#e8482b"/></svg>
     <div class="a" style="left:54px;top:70px;font:900 146px/.9 A;font-stretch:108%;letter-spacing:-5px">DESK<br>UNDER<br>$100</div>
     <div class="a" style="left:60px;bottom:52px;background:#e8482b;color:#fff;font:800 46px/1 A;padding:18px 26px;transform:rotate(-3deg)">I built it in one day</div>`,
  ],
  // Social post with a photo
  "post-cup": [
    [1080, 1080],
    "background:#3c0c08;color:#ffe9d2",
    `<img class="a" src="${cup}" style="left:-60px;top:190px;width:1140px;height:1140px;object-fit:cover;mask-image:linear-gradient(transparent,#000 40%)">
     <div class="a" style="inset:0;background:linear-gradient(200deg,rgb(60 12 8/.86) 18%,transparent 50%)"></div>
     <div class="a" style="right:56px;top:52px;text-align:right;font:900 128px/.86 A;font-stretch:118%;letter-spacing:-5px">Second cup<br>is free</div>
     <div class="a" style="left:0;bottom:0;background:#ffe9d2;color:#7c1d12;padding:30px 60px 32px 48px;font:750 38px/1.15 A;clip-path:polygon(0 0,calc(100% - 40px) 0,100% 40px,100% 100%,0 100%)">Monday to Thursday, until 11</div>`,
  ],
  // Travel story
  "story-coast": [
    [1080, 1350],
    "background:#f3e7d3;color:#15304a",
    `<div class="a" style="left:70px;right:70px;top:70px;height:800px;overflow:hidden;border-radius:470px 470px 0 0"><img src="${tide}" style="width:100%;height:100%;object-fit:cover"></div>
     <div class="a" style="left:70px;top:905px;font:900 150px/.88 A;font-stretch:116%;letter-spacing:-6px">Three<br>quiet days</div>
     <div class="a" style="left:76px;right:76px;bottom:70px;display:flex;justify-content:space-between;align-items:end;font:600 34px/1.25 A"><span>Small groups, one boat,<br>no early alarms</span><b style="background:#e2603c;color:#fff;padding:20px 28px">See the dates</b></div>`,
  ],
  // Wide ad for a tile store
  "ad-tiles": [
    [1280, 720],
    "background:#20304a;color:#f4ead8",
    `<svg class="a" width="1280" height="720" viewBox="0 0 1280 720"><g transform="translate(620 0)">${range(6, (y) => range(6, (x) => `<g transform="translate(${x * 120} ${y * 120})"><rect width="118" height="118" fill="${(x + y) % 2 ? "#d9673b" : "#f4ead8"}"/><path d="M0 0h118L0 118z" fill="${(x + y) % 2 ? "#f4ead8" : "#2f6f73"}"/></g>`))}</g><path d="M560 0h180L560 720H440z" fill="#20304a"/></svg>
     <div class="a" style="left:56px;top:56px;font:750 32px/1 A">Korrin Tiles</div>
     <div class="a" style="left:52px;top:180px;font:900 104px/.9 A;font-stretch:112%;letter-spacing:-4px">See the<br>floor first</div>
     <div class="a" style="left:56px;bottom:60px;background:#f4ead8;color:#20304a;font:800 32px/1 A;padding:18px 26px">Get three free samples</div>`,
  ],
};

const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage();
const only = process.argv[2]?.split(",");
for (const [name, [[w, h], look, html]] of Object.entries(art)) {
  if (only && !only.includes(name)) continue;
  await p.setViewportSize({ width: w, height: h });
  await p.setContent(
    `<!doctype html><style>@font-face{font-family:A;src:url(${font});font-weight:400 900;font-stretch:100% 125%}*{box-sizing:border-box;margin:0}body{font-family:A;width:${w}px;height:${h}px;overflow:hidden;position:relative;${look}}.a{position:absolute}.d{width:14px;height:14px;border-radius:50%;background:#a9b59b}</style>${html}`,
    { waitUntil: "load" },
  );
  await p.evaluate(() => document.fonts.ready);
  await sharp(await p.screenshot())
    .webp({ quality: 84 })
    .toFile(`public/design/${name}.webp`);
}
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 2000))]);
process.exit(0);
