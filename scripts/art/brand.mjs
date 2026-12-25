// Redraws every branding picture that carries the tagline, and the matching pages of the guidelines.
// node scripts/art/brand.mjs <Branding folder> <folder for the PDF pages>
import { chromium } from "playwright";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
const [dir, out] = process.argv.slice(2);
const uri = async (f, type = "image/png") =>
  `data:${type};base64,${(await readFile(join(dir, f))).toString("base64")}`;
const font = await uri("03 Fonts/Archivo-Variable.ttf", "font/ttf");
const wide = await uri("07 3D Renders/Mark on Lacquer wide 2560x1440.png");
const mark = (a, b) =>
  `<svg viewBox="0 0 100 100"><path fill="${a}" d="M0 0H26V70.46L0 96.46Z M29.54 74H100V100H3.54Z"/><path fill="${b}" d="M33 67H100V0Z"/></svg>`;
const letters = [
  (await readFile("src/components/ui/Logo.tsx", "utf8")).match(/const WORD =\s*"([^"]+)"/)[1],
];
const word = (c) =>
  `<svg viewBox="0 -1.01 431.76 60.02"><path fill="${c}" d="${letters.join(" ")}"/></svg>`;
const logo = (c, w, h) =>
  `<span style="display:flex;align-items:center;gap:${h * 0.3}px;height:${h}px"><span style="width:${h}px;height:${h}px;display:block">${mark(c, w)}</span><span style="height:${h * 0.59}px;width:${h * 0.59 * 7.19}px;display:block">${word(c)}</span></span>`;
const css = `@font-face{font-family:A;src:url(${font});font-weight:100 900;font-stretch:62% 125%}*{margin:0;box-sizing:border-box}body{font-family:A;position:relative;overflow:hidden;-webkit-font-smoothing:antialiased;-webkit-print-color-adjust:exact;print-color-adjust:exact}svg{display:block;width:100%;height:100%}h1,h2{font-stretch:125%;font-weight:800;letter-spacing:-0.02em}.a{position:absolute}`;
const SUB = "Web Development, AI Automation,<br>Video Editing, Digital Marketing.";
const LINE3 = "Make your<br>business hard<br>to ignore.",
  LINE2 = "Make your business<br>hard to ignore.";

const b = await chromium.launch({ channel: "chrome" });
const shot = async (w, h, body, file) => {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(
    `<style>${css}body{width:${w}px;height:${h}px;background:#3b0a16}</style>${body}`,
  );
  await p.evaluate(() => document.fonts.ready);
  const over = await p.evaluate(() => {
    const t = document.querySelector("h1"),
      r = document.createRange();
    r.selectNodeContents(t);
    return Math.round(r.getBoundingClientRect().right);
  });
  await p.screenshot({ path: file });
  console.log(file.split(/[\\/]/).pop(), "text ends at", over, "of", w);
  await p.close();
};
const scene = (w, h, x, y, size, sub, lines = LINE3) =>
  `<div class="a" style="inset:0;background:url(${wide}) 50% 50%/${w}px auto"></div><div class="a" style="left:${x}px;top:${y}px;color:#cfe3f2"><h1 style="font-size:${size}px;line-height:.96">${lines}</h1><p style="font-size:${sub}px;line-height:1.34;font-weight:560;margin-top:${size * 0.26}px">${SUB}</p></div>`;
const plain = (h, x, y, size, sub, mx, my, ms, lines) =>
  `<div class="a" style="left:${mx}px;top:${my}px;width:${ms}px;height:${ms}px">${mark("#cfe3f2", "#f24424")}</div><div class="a" style="left:${x}px;top:${y}px;color:#cfe3f2"><h1 style="font-size:${size}px;line-height:.96">${lines}</h1><p style="font-size:${sub}px;line-height:1.34;font-weight:560;margin-top:${size * 0.22}px">${SUB}</p></div>`;
const C = join(dir, "04 Social/Covers");
await shot(1640, 624, scene(1640, 624, 113, 108, 102, 37), join(C, "Facebook cover 1640x624.png"));
await shot(1500, 500, scene(1500, 500, 112, 48, 84, 31), join(C, "X header 1500x500.png"));
await shot(
  2560,
  1440,
  scene(2560, 1440, 592, 518, 103, 37),
  join(C, "YouTube banner 2560x1440.png"),
);
await shot(
  2256,
  382,
  plain(382, 609, 52, 96, 33, 1802, 20, 341, LINE2),
  join(C, "LinkedIn company cover 2256x382.png"),
);
await shot(
  1584,
  396,
  plain(396, 430, 52, 74, 29, 1114, 21, 354, LINE3),
  join(C, "LinkedIn personal cover 1584x396.png"),
);
await shot(1200, 630, scene(1200, 630, 77, 150, 78, 30), join(dir, "06 Web/og-image.png"));
await shot(
  1080,
  1350,
  `<img class="a" style="inset:0;width:1080px" src="${await uri("04 Social/Posts/Statement - blank.png")}"><div class="a" style="left:210px;top:104px;color:#3b0a16"><h1 style="font-size:122px;line-height:.97">Make your<br>business<br>hard to<br>ignore.</h1><p style="font-size:37px;line-height:1.36;font-weight:560;margin-top:44px">${SUB}</p></div><div class="a" style="left:195px;top:1239px">${logo("#cfe3f2", "#f24424", 53)}</div>`,
  join(dir, "04 Social/Posts/Statement - example.png"),
);

/* The guidelines, 1920 by 1080 */
await mkdir(out, { recursive: true });
const K = 1920 / 1456,
  u = (n) => `${(n * K).toFixed(1)}px`;
const box = (x, y, w, h, s = "", inner = "") =>
  `<div class="a" style="left:${u(x)};top:${u(y)};width:${u(w)};height:${u(h)};${s}">${inner}</div>`;
const text = (x, y, w, size, html, s = "") =>
  `<div class="a" style="left:${u(x)};top:${u(y)};width:${u(w)};font-size:${u(size)};${s}">${html}</div>`;
const title = (html) =>
  text(84, 71, 1290, 63, `<h2 style="font-size:1em;line-height:1">${html}</h2>`);
const foot = (n, c) =>
  text(84, 768, 400, 15.2, "LYNORM brand guidelines", `font-weight:480;opacity:.85;color:${c}`) +
  text(1272, 768, 100, 15.2, n, `text-align:right;font-weight:480;opacity:.85;color:${c}`);
const img = async (x, y, w, h, f, s = "") =>
  box(x, y, w, h, `background:url(${await uri(f)}) 50% 50%/100.4% auto no-repeat;${s}`);
const P = "04 Social/Posts/";
const pages = {
  3: [
    "#f24424",
    "#3b0a16",
    box(0, 0, 159, 819, "background:#3b0a16;clip-path:polygon(0 0,100% 0,100% 78%,0 97.4%)") +
      box(
        0,
        659,
        1456,
        160,
        "background:#3b0a16;clip-path:polygon(12.4% 0,100% 0,100% 100%,1.5% 100%)",
      ) +
      box(1092, 296, 364, 364, "background:#cfe3f2;clip-path:polygon(100% 0,100% 100%,0 100%)") +
      text(231, 92, 1210, 97, `<h1 style="font-size:1em;line-height:1.02">${LINE2}</h1>`) +
      text(
        235,
        330,
        760,
        23.6,
        "Our tagline, always with the full stop. Most businesses get scrolled past. Ours is the promise that people stop at yours.<br>The line under it: Web Development, AI Automation, Video Editing, Digital Marketing.",
        "line-height:1.4;font-weight:540",
      ) +
      box(227, 713, 254, 45, "", logo("#cfe3f2", "#f24424", 59)),
  ],
  14: [
    "#cfe3f2",
    "#3b0a16",
    title("The layout is the logo") +
      text(
        84,
        165,
        740,
        21.6,
        "Scale the mark up until it frames the page. The square holds the left and bottom edges. The words sit in the open corner. The wedge closes it.",
        "line-height:1.4",
      ) +
      (
        await Promise.all(
          ["Statement", "Service", "Project", "Tip"].map((n, i) =>
            img(83 + i * 326, 303, 312, 390, `${P}${n} - example.png`),
          ),
        )
      ).join("") +
      text(
        84,
        710,
        1200,
        21,
        "Arms: 12 to 15 percent of the width. One wedge per layout. Logo in the foot, left. Keep the thin corner line.",
        "font-weight:460",
      ) +
      foot(14, "#3b0a16"),
  ],
  18: [
    "#74182a",
    "#cfe3f2",
    title("Social") +
      text(
        84,
        166,
        430,
        21,
        "Four post layouts and a reel cover, each with a filled example and a blank to type on. The words on reel covers stay inside the 3:4 area that Instagram shows on the profile grid.",
        "line-height:1.41",
      ) +
      box(
        83,
        424,
        152,
        152,
        "border-radius:50%;background:#3b0a16;padding:" + u(38) + " " + u(39),
        mark("#cfe3f2", "#f24424"),
      ) +
      text(
        258,
        454,
        270,
        21,
        "Profile picture. Use the same one on every platform.",
        "line-height:1.41",
      ) +
      (await img(576, 75, 365, 648, "04 Social/Reels/Reel cover - safe area guide.png")) +
      (await img(963, 75, 410, 513, `${P}Launch post.png`)) +
      (await img(
        963,
        606,
        410,
        117,
        "04 Social/Covers/LinkedIn personal cover 1584x396.png",
        "background-size:100% auto;background-color:#3b0a16;background-repeat:no-repeat",
      )) +
      foot(18, "#cfe3f2"),
  ],
  21: [
    "#f24424",
    "#3b0a16",
    title("Words to copy") +
      [
        [
          84,
          205,
          "One line",
          "LYNORM builds websites, software, AI automation, video and marketing for growing businesses.",
        ],
        [
          751,
          205,
          "Instagram and TikTok",
          "Websites, software, AI, video, marketing.<br>Make your business hard to ignore.<br>lynorm.com",
        ],
        [
          84,
          448,
          "LinkedIn and Google",
          "LYNORM is a creative technology team for growing businesses in Pakistan and abroad. We build websites and software, automate daily work with AI, edit video, design graphics and run digital marketing. Clients deal with one team from the first call onward.",
        ],
        [
          751,
          448,
          "When someone asks “what do you do?”",
          "“We build a business’s website and systems, then the videos and ads that bring people to it.”",
        ],
      ]
        .map(
          ([x, y, h, t]) =>
            box(x, y - 1, 622, 3, "background:#3b0a16") +
            text(x, y + 18, 640, 24, h, "font-weight:680") +
            text(x, y + 58, 606, 21.4, t, "line-height:1.44;font-weight:440"),
        )
        .join("") +
      foot(21, "#3b0a16"),
  ],
};
// Page 20 names the old button and page 1 the old version, so they are drawn again too.
pages[1] = [
  "#3b0a16",
  "#cfe3f2",
  box(
    0,
    0,
    1456,
    819,
    `background:url(${await uri("07 3D Renders/Mark on Lacquer 2560x1440.png")}) 50% 50%/cover`,
  ) +
    box(83, 76, 334, 59, "", logo("#cfe3f2", "#f24424", 78)) +
    text(87, 197, 400, 21, "Version 3, December 2026", "font-weight:560") +
    text(86, 551, 700, 92, `<h1 style="font-size:1em;line-height:.985">Brand<br>guidelines</h1>`),
];
const tri = (x, y, s, c) =>
  box(x, y, s, s, `background:${c};clip-path:polygon(100% 0,100% 100%,0 100%)`);
pages[20] = [
  "#e6ebec",
  "#3b0a16",
  text(84, 74, 600, 63, `<h2 style="font-size:1em;line-height:1">lynorm.com,<br>one scroll</h2>`) +
    text(
      84,
      249,
      530,
      21.4,
      "The site tells one story with one object. The mark comes apart as you scroll, each part carries a service, and it sets again at the end of the page.",
      "line-height:1.4",
    ) +
    box(682, 0, 774, 380, `background:url(${wide}) 50% 50%/cover`) +
    [0, 1, 2, 3].map((i) => box(83 + i * 326.3, 424, 311, 176, "background:#3b0a16")).join("") +
    box(279, 461, 103, 103, "", mark("#cfe3f2", "#f24424")) +
    box(409, 424, 311, 176, "background:#cfe3f2") +
    box(450, 424, 270, 113, "background:#3b0a16") +
    tri(607, 424, 113, "#f24424") +
    ["#74182a", "#f24424", "#74182a", "#cfe3f2", "#cfe3f2", "#74182a", "#74182a", "#f24424"]
      .map((c, i) => tri(761 + (i % 4) * 61.8, 451 + (i >> 2) * 61.5, 47.5, c))
      .join("") +
    box(1165, 461, 103, 103, "", mark("#cfe3f2", "#f24424")) +
    [
      ["Open", "Headline over the floor of blocks. Main button: Let’s talk."],
      ["Enter the corner", "The square frames the four words, one at a time."],
      ["Work", "Wedges multiply. Each one opens a real project."],
      ["Set", "The mark lands. One line, and a button that comes to you."],
    ]
      .map(
        ([h, t], i) =>
          text(83 + i * 326.3, 616, 300, 21, h, "font-weight:680") +
          text(83 + i * 326.3, 645, 290, 18.6, t, "line-height:1.42;font-weight:440"),
      )
      .join("") +
    text(
      84,
      723,
      1200,
      18.6,
      "Smooth scroll, masked headlines, a lighter scene on phones, a still image when reduced motion is on.",
      "font-weight:440",
    ) +
    foot(20, "#3b0a16"),
];
for (const [n, [bg, fg, body]] of Object.entries(pages)) {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.setContent(
    `<style>${css}@page{size:1920px 1080px;margin:0}body{width:1920px;height:1080px;background:${bg};color:${fg}}</style>${body}`,
  );
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: join(out, `${n}.png`) });
  await writeFile(
    join(out, `${n}.pdf`),
    await p.pdf({ width: "1920px", height: "1080px", printBackground: true, pageRanges: "1" }),
  );
  await p.close();
}
await b.close();
