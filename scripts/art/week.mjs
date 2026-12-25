// Five example posts for the sample bakery, used by the "week" demo. node scripts/art/week.mjs
import { chromium } from "playwright";
import sharp from "sharp";
const W = 1080,
  H = 1350,
  sand = "#f3dfb8",
  brown = "#5a2410",
  crust = "#d98a3d",
  sage = "#8fb0a5",
  deep = "#6d9084";
const loaf = (x, y, s, a, c, l, n = [-50, -17, 17, 50], extra = "") =>
  `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><ellipse rx="100" ry="56" fill="${c}"/>${n.map((k) => `<path d="M${k - 10} -34q26 30 12 68" stroke="${l}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join("")}${extra}</g>`;
const loaves = (x, y, w, h, c, l, s) => {
  let o = "";
  for (let j = 0; j * 150 * s < h + 150; j++)
    for (let i = 0; i * 250 * s < w + 250; i++)
      o += loaf(
        x + i * 250 * s + (j % 2) * 125 * s,
        y + j * 150 * s,
        s,
        (i + j) % 2 ? 24 : -24,
        c,
        l,
      );
  return o;
};
const say = (t, y, size, fill, x = W / 2, at = "middle") =>
  t
    .split("|")
    .map(
      (r, i) =>
        `<text x="${x}" y="${y + i * size * 0.94}" text-anchor="${at}" fill="${fill}" font-size="${size}" letter-spacing="${-size * 0.045}" font-family="Georgia">${r}</text>`,
    )
    .join("");
const teeth = (x, y, w, n) => {
  let d = `M${x} ${y}`;
  for (let i = 0; i < n; i++) d += `l${w / n / 2} -44l${w / n / 2} 44`;
  return d;
};
const bag = (id, x, y, w, h, bg, c, l, s) =>
  `<clipPath id="${id}"><path d="${teeth(x, y, w, 6)}V${y + h}H${x}z"/></clipPath><g clip-path="url(#${id})"><path d="M${x} ${y - 50}h${w}v${h + 60}h-${w}z" fill="${bg}"/>${loaves(x + 30, y - 10, w, h, c, l, s)}</g>`;
const posts = [
  `<path d="M0 0h${W}v${H}H0z" fill="${sand}"/>${loaves(0, 0, W, H, crust, sand, 1.18)}<path d="M0 400h${W}v550H0z" fill="${brown}"/>${say("Still|warm", 650, 230, sand)}`,
  `<path d="M0 0h${W}v${H}H0z" fill="${sage}"/><path d="M0 1130h${W}v220H0z" fill="${deep}"/>${bag("a", 560, 260, 380, 940, sand, crust, sand, 0.72)}<path d="M600 640h300v190H600z" fill="${brown}"/>${say("Fennimoor", 752, 58, sand, 750)}${say("Room|for|two.", 330, 178, "#203b34", 80, "start")}`,
  `<path d="M0 0h${W}v${H}H0z" fill="${brown}"/>${loaf(W / 2, 830, 4.3, -14, crust, sand, [-66, -40, -14, 12, 38, 64])}${say("Six cuts,|one loaf.", 250, 190, sand)}<path d="M860 1130l130 75-130 75z" fill="${sand}"/>`,
  `<path d="M0 0h${W}v${H}H0z" fill="${crust}"/><path d="M0 1130h${W}v220H0z" fill="#b96f2a"/>${bag("b", 320, 560, 440, 640, brown, sand, brown, 0.8)}<path d="M380 830h320v170H380z" fill="${sand}"/>${say("Dark rye", 936, 72, brown)}${say("It's back.", 340, 224, brown)}`,
  `<path d="M0 0h${W}v${H}H0z" fill="${sand}"/>${say("Which box|comes back?", 230, 176, brown)}${[
    [90, brown, sand, "A"],
    [570, crust, brown, "B"],
  ]
    .map(
      ([x, bg, ink, t], i) =>
        `<clipPath id="c${i}"><path d="M${x} 680h420v360H${x}z"/></clipPath><path d="M${x} 680l50-90h320l50 90z" fill="${sage}"/><g clip-path="url(#c${i})"><path d="M${x} 680h420v360H${x}z" fill="${bg}"/>${loaves(x + 20, 700, 420, 360, i ? sand : crust, bg, 0.62)}</g><path d="M${x} 1100h420v130H${x}z" fill="${bg}"/>${say(t, 1192, 86, ink, x + 210)}`,
    )
    .join("")}`,
];
const b = await chromium.launch({ channel: "chrome" }),
  p = await b.newPage({ viewport: { width: W, height: H } });
for (const [i, art] of posts.entries()) {
  await p.setContent(`<body style="margin:0"><svg width="${W}" height="${H}">${art}</svg>`);
  await sharp(await p.screenshot())
    .webp({ quality: 88 })
    .toFile(`public/work/week-${i + 1}.webp`);
}
await b.close();
