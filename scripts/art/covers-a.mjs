// Drawings for the project covers, first half. Used by covers.mjs, which turns them into pictures.
const tri = (x, y, s, a, c) =>
  `<g transform="translate(${x + s / 2} ${y + s / 2}) rotate(${a})">${c}</g>`;
const floor = (n, m, s, c, turn = 0) => {
  let o = "";
  for (let y = 0; y < m; y++)
    for (let x = 0; x < n; x++) {
      const r = [(x + y) % 2 ? 90 : 0, x % 2 ? (y % 2 ? 180 : 270) : y % 2 ? 90 : 0][turn],
        h = s * 0.485;
      o += tri(
        x * s,
        y * s,
        s,
        r,
        `<path d="M${-h} ${-h}H${h}L${-h} ${h}z" fill="${c[0]}"/><path d="M${h} ${s * 0.05}V${h}H${s * 0.05}z" fill="${c[1]}"/>`,
      );
    }
  return `<svg width="${n * s}" height="${m * s}" viewBox="0 0 ${n * s} ${m * s}" style="background:${c[2]};display:block">${o}</svg>`;
};
const clay = ["#c2573a", "#8f3421", "#f0dcc6"],
  moss = ["#6d7b4f", "#3e4a2c", "#e6e2c8"];

const covers = ({ W, S, T, phone, tide }) => ({
  "korrin-tiles-1": [
    W,
    `body{background:#f0e6d8;color:#2c1c16}`,
    `
<div class="a" style="left:70px;top:44px;right:70px;display:flex;align-items:center;font-size:24px;gap:52px"><b style="font-size:44px;letter-spacing:-.04em;margin-right:auto">Korrin</b><span>Floors</span><span>Walls</span><span>Samples</span><span>Basket 2</span></div>
<div class="a" style="right:0;top:128px">${floor(9, 8, 124, clay)}</div>
<div class="a" style="left:0;top:128px;width:860px;height:872px;background:#f0e6d8;clip-path:polygon(0 0,100% 0,62% 100%,0 100%)"></div>
<h1 class="a" style="left:70px;top:250px;width:600px;font-size:104px;line-height:.94;letter-spacing:-.05em;font-weight:700">Lay the floor before you buy it.</h1>
<div class="a" style="left:70px;top:852px;background:#8f3421;color:#fbf4ea;padding:24px 40px;border-radius:60px;font-size:26px;font-weight:600">Start with a tile</div>`,
  ],

  "korrin-tiles-2": [
    W,
    `body{background:#dccfbd;color:#2c1c16}`,
    `
<div class="a" style="inset:0 0 420px;background:linear-gradient(90deg,#e9dfcf,#d9cab6)"></div>
<div class="a" style="left:-300px;top:575px;perspective:900px;perspective-origin:50% 0"><div style="transform:rotateX(62deg);transform-origin:50% 0">${floor(18, 12, 124, moss, 1)}</div></div>
<div class="a" style="left:0;right:0;top:548px;height:32px;background:#f6efe3"></div>
<div class="a" style="left:250px;top:248px;width:210px;height:300px;background:#6d7b4f;border-radius:105px 105px 0 0"></div>
<div class="a" style="right:70px;top:80px;width:470px;background:#f7f0e5;padding:40px"><p style="font-size:44px;font-weight:700;letter-spacing:-.04em;line-height:1">Garden room</p><p style="margin:16px 0 28px;font-size:22px">14.5 square meters</p><div style="display:flex;gap:16px">${["#c2573a", "#6d7b4f", "#2f4457", "#cf9436"].map((c, i) => `<i style="width:66px;height:66px;border-radius:50%;background:${c};${i === 1 ? "box-shadow:0 0 0 5px #f7f0e5,0 0 0 9px #2c1c16" : ""}"></i>`).join("")}</div><div style="margin-top:34px;padding-top:24px;border-top:2px solid #2c1c16;display:flex;justify-content:space-between;font-size:26px;font-weight:600"><span>Boxes needed</span><span>17</span></div></div>`,
  ],

  "harbenfield-stays-1": [
    S,
    `body{background:#24413a;color:#f3ead6}`,
    `
<svg class="a" style="left:0;bottom:0" width="1400" height="760" viewBox="0 0 1400 760"><path d="M0 330L330 120 620 330V760H0z" fill="#d8a24a"/><path d="M620 330L330 120h560l290 210z" fill="#9c5a34"/><path d="M620 330h560v430H620z" fill="#e8c787"/><path d="M0 560h1400v200H0z" fill="#17302a"/>${[80, 230, 400].map((x) => `<path d="M${x} 400h90v130H${x}z" fill="#24413a"/>`).join("")}</svg>
<h1 class="a" style="left:80px;top:80px;font-size:118px;line-height:.92;font-family:Georgia;font-weight:400;letter-spacing:-.04em">Harben-<br>field<br>Stays</h1>
${phone(
  730,
  130,
  560,
  "#f6f0e2",
  `<div style="background:#24413a;color:#f3ead6;padding:58px 34px 26px;font-size:30px;font-weight:600">Harbenfield <span style="opacity:.8;font-weight:400;font-size:22px">Assistant</span></div><div style="padding:30px 26px;display:grid;gap:20px;font-size:27px;line-height:1.36;color:#1d2b26">${[
    ["r", "Hi, is a room free Friday to Sunday? Two of us and a small dog."],
    ["l", "Yes, the garden room is free. Dogs under 10 kg are welcome."],
    ["l", "Shall I hold it for you until noon?"],
    ["r", "Yes please"],
    ["l", "Done. The owner will confirm in the morning."],
  ]
    .map(
      ([s, t]) =>
        `<p style="max-width:82%;padding:18px 22px;border-radius:20px;${s === "r" ? "justify-self:end;background:#d8a24a" : "background:#fff9ec"}">${t}</p>`,
    )
    .join("")}</div>`,
)}`,
  ],

  "harbenfield-stays-2": [
    W,
    `body{background:#f3ead6;color:#1d2b26}`,
    `
<svg class="a" width="1600" height="1000" fill="none" stroke="#24413a" stroke-width="5"><path d="M330 510H470M730 510h70M800 510V310h90M800 510V750h90M1170 310h50V440M1170 750h50V600"/></svg>
${[
  [70, 430, 260, "Message", "WhatsApp, 02:14", "#24413a", "#f3ead6"],
  [470, 430, 260, "It reads", "Dates, guests, pets", "#d8a24a", "#1d2b26"],
  [890, 230, 280, "Calendar", "Garden room is free", "#fff9ec", "#1d2b26"],
  [890, 670, 280, "House rules", "Dogs under 10 kg", "#fff9ec", "#1d2b26"],
  [1220, 440, 300, "Owner approves", "One tap, 07:30", "#9c5a34", "#fff4e2"],
]
  .map(
    ([x, y, w, a, b, c, f]) =>
      `<div class="a" style="left:${x}px;top:${y}px;width:${w}px;height:160px;padding:30px 26px;background:${c};color:${f}"><p style="font-size:33px;font-weight:700;line-height:1.05">${a}</p><p style="font-size:23px;margin-top:12px">${b}</p></div>`,
  )
  .join("")}
<h1 class="a" style="left:70px;top:70px;font:400 76px/1 Georgia;letter-spacing:-.03em">What happens at 02:14</h1>`,
  ],

  "low-tide-1": [
    W,
    `body{background:#111}`,
    `<img class="a" style="inset:0;width:100%;height:100%;object-fit:cover" src="${tide}"><div class="a" style="inset:0 0 auto;height:104px;background:#07080c"></div><div class="a" style="inset:auto 0 0;height:104px;background:#07080c"></div><h1 class="a" style="left:0;right:0;top:220px;text-align:center;font:400 150px/1 Georgia;color:#fff3df;letter-spacing:.02em">Low Tide</h1>`,
  ],

  "low-tide-2": [
    W,
    `body{background:#07080c;color:#fff3df;font-size:24px;font-weight:600}`,
    [
      ["Camera file", "saturate(.3) contrast(.6) brightness(1.4)"],
      ["Balance", "saturate(.62) contrast(.85) brightness(1.15)"],
      ["Color", "saturate(.95) contrast(.98)"],
      ["Final", "saturate(1.12) contrast(1.08)"],
    ]
      .map(
        ([n, f], i) =>
          `<div class="a" style="left:${i * 400}px;top:0;width:${i === 3 ? 400 : 394}px;height:1000px;background:url(${tide}) ${-i * 400}px 0/1600px 1000px;filter:${f}"></div><p class="a" style="left:${i * 400 + 24}px;bottom:26px;background:#07080c;padding:10px 16px">${n}</p>`,
      )
      .join(""),
  ],

  "long-table-1": [
    T,
    `body{background:#e9b93c;color:#1a1420}`,
    `
<svg class="a" width="1080" height="1920"><path d="M0 1210H1080V1920H0z" fill="#1a1420"/><circle cx="540" cy="700" r="392" fill="#f4ddae"/><rect x="404" y="330" width="272" height="560" rx="136" fill="#1a1420"/>${Array.from({ length: 9 }, (_, i) => `<path d="M404 ${450 + i * 40}H676" stroke="#e9b93c" stroke-width="9"/>`).join("")}<path d="M330 700v60a210 210 0 0 0 420 0v-60M540 970v240" fill="none" stroke="#1a1420" stroke-width="40"/><path d="M0 1210H1080" stroke="#d3502c" stroke-width="34"/></svg>
<p class="a" style="left:60px;top:130px;font-size:46px;font-weight:700">Long Table <span style="font-weight:420">episode 31</span></p>
<h1 class="a" style="left:60px;right:60px;top:1310px;font-size:144px;line-height:.94;letter-spacing:-.045em;font-weight:800;color:#fff4dd">Say the<br><span style="color:#e9b93c">hard part</span><br>first.</h1><div class="a" style="left:60px;right:60px;bottom:70px;height:10px;background:#4a3f50"><div style="width:38%;height:10px;background:#d3502c"></div></div>`,
  ],
});

export default covers;
