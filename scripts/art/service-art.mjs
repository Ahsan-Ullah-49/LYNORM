// Two pictures of "Our services", drawn here: a website while it is being built, and an AI workflow.
// node scripts/art/service-art.mjs [web|ai]
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdir, readFile } from "node:fs/promises";
const data = async (f, t) => `data:${t};base64,${(await readFile(f)).toString("base64")}`;
const font = await data("src/fonts/archivo-latin.woff2", "font/woff2"),
  site = await data("public/work/korrin-tiles-1.webp", "image/webp"),
  norm = await data("public/norm/bust.webp", "image/webp");
const base = `@font-face{font-family:A;src:url(${font});font-weight:400 800;font-stretch:100% 125%}*{margin:0;box-sizing:border-box}body{overflow:hidden;font-family:A;-webkit-font-smoothing:antialiased}.b{position:absolute}`;
/** A slab with real thickness: copies of its edge, one under the other, lit from the top left. */
const slab = (d, c) =>
  Array.from({ length: d }, (_, i) => `${i + 1}px ${i + 1}px 0 ${c}`).join(",");

const web = (W, H) => {
  const tall = H >= W;
  const code = [
    ["&lt;", "section", ' class="hero"', "&gt;"],
    ["  &lt;", "h1", "", "&gt;Lay the floor"],
    ["  before you buy it.&lt;/", "h1", "", "&gt;"],
    ["  &lt;", "a", ' href="/start"', "&gt;"],
    ["    Start with a tile", "", "", ""],
    ["  &lt;/", "a", "", "&gt;"],
    ["&lt;/", "section", "", "&gt;"],
  ]
    .map(
      ([a, t, p, z]) =>
        `<p>${a.replace(/^ +/, (m) => "&nbsp;".repeat(m.length * 2))}<b>${t}</b><em>${p}</em>${z}</p>`,
    )
    .join("");
  const wire = `<div class="b" style="inset:0;background:#dfe9f0"><svg class="b" width="1100" height="1120" style="left:0;top:0" fill="none" stroke="#5f93bb" stroke-width="4">
    <rect x="58" y="42" width="130" height="34"/><path d="M560 59h90M690 59h90M820 59h90M950 59h90"/>
    <path d="M58 200h380M58 262h330M58 324h260" stroke-width="30" stroke="#9fc1da"/><rect x="58" y="560" width="230" height="70"/><path d="M100 595h146" stroke-width="10" stroke="#9fc1da"/>
    <path d="M620 120h480v568H380z"/><path d="M620 120l480 568M1100 120L380 688"/>
    <rect x="58" y="750" width="300" height="300"/><path d="M58 750l300 300M358 750L58 1050"/><rect x="400" y="750" width="300" height="300"/><path d="M400 750l300 300M700 750l-300 300"/><rect x="742" y="750" width="300" height="300"/><path d="M742 750l300 300M1042 750l-300 300"/></svg></div>`;
  const card = (c, x, p) =>
    `<div class="b" style="left:${x}px;top:750px;width:300px;height:300px;background:${c}"><svg width="300" height="300">${p}</svg></div>`;
  const done = `<div class="b" style="inset:0;background:#f1e6d6"><img src="${site}" style="width:1100px;height:688px;display:block">
    ${card("#c25434", 58, `<path d="M0 0h150v150zM150 0h150v150zM0 150h150v150zM150 150h150v150z" fill="#8a2f1c"/>`)}${card("#0f3d3a", 400, `<path d="M0 0l150 150L0 300zM300 0L150 150l150 150z" fill="#e0b04a"/>`)}${card("#e8cfae", 742, `<path d="M0 0h300L0 300z" fill="#c25434"/><path d="M0 0h150L0 150z" fill="#8a2f1c"/>`)}</div>`;
  const chip = (t, c, ink, x, y, z, r) =>
    `<div class="b chip" style="left:${x}px;top:${y}px;background:${c};color:${ink};transform:translateZ(${z}px) rotate(${r}deg);box-shadow:${slab(16, "rgb(20 3 8 / .55)")},0 60px 60px -10px rgb(10 0 4 / .6)">${t}</div>`;
  return `<style>${base}body{width:${W}px;height:${H}px;background:radial-gradient(120% 90% at 70% 12%,#8d2238 0%,#5a1222 42%,#2c0710 100%);perspective:2600px}
  .rig{position:absolute;left:50%;top:50%;width:1100px;height:1200px;transform-style:preserve-3d;transform:translate(-50%,-50%) ${H === W ? "translate(10px,50px) scale(.86)" : tall ? "translate(26px,-60px) scale(.98)" : "translate(150px,120px) scale(.86)"} rotateX(24deg) rotateY(-24deg) rotateZ(7deg)}
  .win{left:0;top:0;width:1100px;height:1200px;background:#1d050b;box-shadow:${slab(22, "#17040a")},-30px 130px 120px 10px rgb(10 0 4 / .7)}.bar{height:80px;display:flex;align-items:center;gap:14px;padding:0 30px}.bar i{width:20px;height:20px;background:#f24424}.bar i+i{background:#7db0d4}.bar i+i+i{background:#e6ebec}.bar span{margin-left:26px;flex:1;height:42px;background:#3b0a16;color:#cfe3f2;font:600 21px/42px A;padding-left:20px}
  .page{left:0;top:80px;width:1100px;height:1120px;overflow:hidden}.done{inset:0;clip-path:polygon(0 0,88% 0,36% 100%,0 100%)}
  .cut{left:0;top:0;width:1100px;height:1120px}
  .code{left:${tall ? -40 : -330}px;top:${tall ? 830 : 590}px;width:560px;padding:34px 36px 38px;background:#24060d;color:#e2eef7;font:600 27px/1.62 Consolas,monospace;transform:translateZ(170px);box-shadow:${slab(16, "#120206")},0 90px 90px -10px rgb(10 0 4 / .75)}.code b{color:#ff7a5c;font-weight:700}.code em{color:#9fcdec;font-style:normal}.code p{white-space:nowrap}
  .chip{width:150px;height:150px;display:grid;place-items:center;font:800 40px A;font-stretch:104%}
  .pick{left:${tall ? 700 : 690}px;top:${tall ? 700 : 640}px;width:300px;height:300px;transform:translateZ(150px) rotate(-5deg);box-shadow:0 110px 70px -20px rgb(10 0 4 / .55);outline:4px solid #f24424;outline-offset:12px}.pick i{position:absolute;width:20px;height:20px;background:#fff;border:4px solid #f24424}
  </style><div class="rig"><div class="b win"><div class="bar"><i></i><i></i><i></i><span>yourbusiness.com</span></div></div><div class="b page">${wire}<div class="b done">${done}</div><svg class="b cut"><path d="M968 0L396 1120" stroke="#f24424" stroke-width="9"/></svg></div>
  <div class="b pick"><svg width="300" height="300" style="display:block;background:#0f3d3a"><path d="M0 0l150 150L0 300zM300 0L150 150l150 150z" fill="#e0b04a"/></svg><i style="left:-24px;top:-24px"></i><i style="right:-24px;top:-24px"></i><i style="left:-24px;bottom:-24px"></i><i style="right:-24px;bottom:-24px"></i><svg class="b" style="right:-62px;bottom:-84px" width="76" height="86" viewBox="0 0 38 43"><path d="M3 2l30 22-14 2 8 13-6 3-8-13-9 10z" fill="#fff" stroke="#24060d" stroke-width="2.4"/></svg></div>
  <div class="b code">${code}</div>
  ${chip("HTML", "#f24424", "#2e0610", tall ? 560 : 620, tall ? -150 : -120, 130, -9)}${chip("CSS", "#7db0d4", "#24060d", tall ? 990 : 1040, tall ? 330 : 270, 190, 8)}${chip("JS", "#f3c14b", "#24060d", tall ? 640 : 1000, tall ? 1080 : 560, 200, -6)}</div>`;
};

const ICON = {
  chat: `<path d="M4 4h16v12H11l-5 4v-4H4z" fill="#fff"/>`,
  switch: `<path d="M3 11h7l5-6h6v3h-4.600l-4.200 5 4.200 5H21v3h-6l-5-6H3z" fill="#24060d"/>`,
  sheet: `<path d="M4 3h16v18H4zm3 4v3h4V7zm6 0v3h4V7zm-6 5v3h4v-3zm6 0v3h4v-3z" fill="#fff" fill-rule="evenodd"/>`,
  send: `<path d="M2 4l20 8-20 8 4-8z" fill="#24060d"/>`,
  you: `<path d="M8 3h8v8H8zM4 21c0-5 3-8 8-8s8 3 8 8z" fill="#fff"/>`,
  model: `<path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#24060d"/>`,
  cal: `<path d="M4 5h3V2h3v3h4V2h3v3h3v16H4zm3 6v7h10v-7z" fill="#fff" fill-rule="evenodd"/>`,
  book: `<path d="M4 3h7v18H4zM13 3h7v18h-7z" fill="#24060d"/>`,
};
const ai = (W, H) => {
  const tall = H >= W,
    sq0 = H === W;
  // x and y are the middle of each box
  const N = tall
    ? {
        wa: [170, 440],
        ag: [600, 440],
        sw: [1080, 440],
        re: [1080, 800],
        you: [760, 1180],
        sh: [1080, 1180],
        m1: [170, 790],
        m2: [420, 850],
        m3: [660, 790],
      }
    : {
        wa: [190, 300],
        ag: [600, 300],
        sw: [1010, 300],
        re: [1360, 140],
        you: [1360, 470],
        sh: [1360, 800],
        m1: [390, 690],
        m2: [620, 760],
        m3: [850, 690],
      };
  const s = tall ? 180 : 160,
    name0 = (k) => (tall && k === "sw" ? N[k][1] - s / 2 - 104 : N[k][1] + s / 2 + 20),
    sq = (k, icon, c, name, sub, on = "") =>
      `<div class="b n ${on}" style="left:${N[k][0] - s / 2}px;top:${N[k][1] - s / 2}px;width:${s}px;height:${s}px"><span style="background:${c}"><svg viewBox="0 0 24 24">${ICON[icon]}</svg></span></div><div class="b t" style="left:${N[k][0] - 170}px;top:${name0(k)}px"><b>${name}</b><br>${sub}</div>`;
  const dot = (k, icon, c, name) =>
    `<div class="b o" style="left:${N[k][0] - 62}px;top:${N[k][1] - 62}px"><span style="background:${c}"><svg viewBox="0 0 24 24">${ICON[icon]}</svg></span></div><div class="b t" style="left:${N[k][0] - 170}px;top:${N[k][1] + 76}px"><b>${name}</b></div>`;
  const wire = (a, b, cls, turn) => {
    const [x1, y1] = a,
      [x2, y2] = b,
      m =
        turn === "v"
          ? `C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`
          : `C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`;
    return `<path class="${cls}" d="M${x1} ${y1}${m}"/>`;
  };
  const h = s / 2,
    P = (k, dx, dy) => [N[k][0] + dx, N[k][1] + dy],
    ports = [];
  const go = (a, b, cls, turn) => {
    ports.push([...a, cls], [...b, cls]);
    return wire(a, b, cls, turn);
  };
  const wires = [
    go(P("wa", h, 0), P("ag", tall ? -215 : -190, 0), "on"),
    tall ? go(P("ag", 215, 0), P("sw", -h, 0), "on") : go(P("ag", 190, 0), P("sw", -h, 0), "on"),
    ...(tall
      ? [
          go(P("sw", 20, h), P("re", 20, -h), "on", "v"),
          go(P("sw", -50, h), P("you", 0, -h), "off", "v"),
          go(P("re", 0, h + 112), P("sh", 0, -h), "off", "v"),
        ]
      : [
          go(P("sw", h, -30), P("re", -h, 0), "on"),
          go(P("sw", h, 30), P("you", -h, 0), "off"),
          go(P("sw", h, 52), P("sh", -h, 0), "off"),
        ]),
    ...["m1", "m2", "m3"].map((k, i) => go(P("ag", (i - 1) * 110, 88), P(k, 0, -62), "sub", "v")),
  ].join("");
  const say = (x, y, t, c) =>
    `<div class="b say" style="left:${x}px;top:${y}px;background:${c}">${t}</div>`;
  return `<style>${base}body{width:${W}px;height:${H}px;background:radial-gradient(120% 90% at 30% 12%,#8d2238 0%,#5a1222 46%,#2c0710 100%);perspective:2400px;color:#e2eef7}
  .rig{position:absolute;${sq0 ? `left:${(W - 1280) / 2}px;top:${(H - 1600) / 2}px;width:1280px;height:1600px` : "inset:0"};transform:${tall ? "translate(6px,0) scale(.96)" : "translate(-26px,24px) scale(.93)"} rotateX(13deg) rotateY(-9deg) rotateZ(2deg)}
  .n,.ag,.o{background:#2c0711;border:3px solid #b8697c;box-shadow:${slab(12, "#14030a")},0 46px 50px -6px rgb(0 0 0 / .55)}.n{display:grid;place-items:center;border-radius:14px}.n span{width:96px;height:96px;display:grid;place-items:center}.n svg{width:62px}.n.hot{border-color:#ff6a4c}
  .o{width:124px;height:124px;border-radius:50%;display:grid;place-items:center}.o span{width:74px;height:74px;border-radius:50%;display:grid;place-items:center}.o svg{width:44px}
  .t{width:340px;text-align:center;font:500 ${tall ? 29 : 26}px/1.3 A;color:#d9bfc7}.t b{font:750 ${tall ? 37 : 33}px/1.25 A;font-stretch:112%;color:#fff}
  .ag{left:${N.ag[0] - (tall ? 215 : 190)}px;top:${N.ag[1] - 88}px;width:${tall ? 430 : 380}px;height:176px;border-radius:14px;border-color:#ff6a4c;display:flex;align-items:center;gap:22px;padding:0 24px}.ag i{width:116px;height:116px;background:#8fbfe0;overflow:hidden;flex:none}.ag img{width:116px;display:block}.ag b{font:800 ${tall ? 45 : 38}px/1.1 A;font-stretch:118%;color:#fff}.ag small{display:block;margin-top:8px;font:500 ${tall ? 28 : 24}px/1.2 A;color:#f0cfd6}
  svg.w{position:absolute;inset:0;overflow:visible}.w path{fill:none;stroke-width:6}.w .on{stroke:#ff6a4c;stroke-width:8}.w .off{stroke:#a98a93}.w .sub{stroke:#8fbfe0;stroke-dasharray:14 12;stroke-width:5}
  .say{padding:10px 18px;font:750 ${tall ? 31 : 27}px A;color:#24060d;border-radius:6px}</style>
  <div class="rig"><svg class="w" width="${W}" height="${H}">${wires}${ports.map(([x, y, c]) => `<rect x="${x - 10}" y="${y - 10}" width="20" height="20" fill="${c === "on" ? "#ff6a4c" : c === "sub" ? "#8fbfe0" : "#cbb3ba"}" ${c === "sub" ? `transform="rotate(45 ${x} ${y})"` : ""}/>`).join("")}</svg>
  ${sq("wa", "chat", "#17924f", "WhatsApp", "New message", "hot")}<div class="b ag"><i><img src="${norm}"></i><div><b>AI agent</b><small>Reads, then answers</small></div></div>
  ${sq("sw", "switch", "#8fbfe0", "Your rules", "Can it answer?", "hot")}${sq("re", "send", "#f3c14b", "Reply", "Sent at 02:15", "hot")}${sq("you", "you", "#c0392b", "Ask you", "Needs your OK")}${sq("sh", "sheet", "#1e8e5a", "Google Sheet", "Lead saved")}
  ${dot("m1", "model", "#cfe3f2", "Chat model")}${dot("m2", "cal", "#3f7fb0", "Calendar")}${dot("m3", "book", "#f3a08c", "Your answers")}
  ${tall ? say(1130, 590, "Yes", "#ff8b70") + say(790, 930, "Not sure", "#cbb3ba") : say(1130, 176, "Yes", "#ff8b70") + say(1130, 428, "Not sure", "#cbb3ba")}</div>`;
};
await mkdir("public/service-art", { recursive: true });
const b = await chromium.launch({ channel: "chrome" }),
  jobs = { web: [web, "web-development"], ai: [ai, "ai-automation"] };
for (const k of process.argv[2] ? [process.argv[2]] : ["web", "ai"])
  for (const [w, h, tail] of [
    [1280, 1600, ""],
    [1500, 1050, "-wide"],
    [1440, 1440, "-square"],
  ]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.setContent(jobs[k][0](w, h));
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(250);
    await sharp(await p.screenshot())
      .resize(w, h)
      .webp({ quality: 90, effort: 6 })
      .toFile(`public/service-art/${jobs[k][1]}${tail}.webp`);
    await p.close();
  }
await b.close();
