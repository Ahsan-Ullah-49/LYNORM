// Drawings for the project covers, second half. Used by covers.mjs, which turns them into pictures.
const covers = ({ W, S, T, phone, cup, cupW }) => {
  const row = (a, b, c, d) =>
    `<tr><td>${a}</td><td>${b}</td><td><i style="display:block;height:14px;background:#d9dccf"><b style="display:block;height:14px;width:${c}%;background:${c < 25 ? "#c8452b" : "#33502f"}"></b></i></td><td style="text-align:right">${d}</td></tr>`;
  const loaf = (x, y, r, a, c1, c2) =>
    `<g transform="translate(${x} ${y}) rotate(${a}) scale(${r})"><ellipse rx="100" ry="56" fill="${c1}"/>${[-50, -17, 17, 50].map((k) => `<path d="M${k - 10} -34q26 30 12 68" stroke="${c2}" stroke-width="11" fill="none" stroke-linecap="round"/>`).join("")}</g>`;
  const loaves = (w, h, c1, c2, s) => {
    let o = "";
    for (let y = 0; y * 150 * s < h + 150; y++)
      for (let x = 0; x * 250 * s < w + 250; x++)
        o += loaf(x * 250 * s + (y % 2) * 125 * s, y * 150 * s, s, (x + y) % 2 ? 24 : -24, c1, c2);
    return o;
  };
  const board = (x, y, s, a, b) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0H34V200H0z" fill="${a}"/><path d="M42 0H78L156 200H120z" fill="${b}"/><path d="M122 0H156V108L122 21z" fill="${a}"/></g>`;
  const run = (bg, fg, big, unit, low) =>
    `<div style="height:100%;background:${bg};color:${fg};padding:64px 30px 44px;display:flex;flex-direction:column"><p style="font-size:30px;font-weight:600">${unit}</p><p style="margin:auto 0;font-size:190px;font-weight:800;letter-spacing:-.08em;line-height:.78;margin-left:-10px">${big}</p><p style="font-size:29px;font-weight:600;line-height:1.2">${low}</p></div>`;
  const doc = `<div style="background:#fffdf6;padding:60px 56px;height:100%;color:#2b2a26;font:23px/1.62 Georgia"><p style="font:700 30px Georgia;margin-bottom:22px">Section 4. Leave and absence</p>${["Staff may carry unused days into the next year when the request is made in writing.", "<mark style='background:#f5c84c;padding:4px 0'>Up to five days may be carried over, and they must be used before the end of March.</mark>", "Managers answer within ten working days. A refusal must give the reason.", "Days that are not used by the date above are lost and are not paid out."].map((t) => `<p style="margin-bottom:20px">${t}</p>`).join("")}</div>`;
  return {
    "long-table-2": [
      W,
      `body{background:#1a1420}`,
      [
        ["#e9b93c", "#1a1420", "Say the hard part first."],
        ["#d3502c", "#fff4dd", "Nobody reads the second email."],
        ["#7d9c8c", "#1a1420", "We hired too early. Twice."],
      ]
        .map(
          ([b, f, t], i) =>
            `<div class="a" style="left:${70 + i * 495}px;top:${i === 1 ? 40 : 110}px;width:470px;height:836px;background:${b};color:${f};overflow:hidden"><svg width="470" height="400" viewBox="0 0 460 400"><circle cx="230" cy="250" r="170" fill="#f4ddae" opacity=".9"/><rect x="180" y="96" width="100" height="220" rx="50" fill="#1a1420"/><path d="M152 240v20a78 78 0 0 0 156 0v-20M230 338v70" fill="none" stroke="#1a1420" stroke-width="16"/></svg><h2 style="padding:28px 30px;font-size:60px;line-height:.98;letter-spacing:-.04em;font-weight:800">${t}</h2><p class="a" style="left:30px;bottom:26px;font-size:24px;font-weight:600">Long Table, clip ${i + 1}</p></div>`,
        )
        .join(""),
    ],

    "stokkline-1": [
      W,
      `body{background:#eceee4;color:#1d2a1b}table{width:100%;border-collapse:collapse;font-size:25px}td{padding:24px 0;border-top:1.5px solid #bcc3b1;white-space:nowrap}td:nth-child(3){width:230px;padding-inline:20px}`,
      `
<div class="a" style="inset:0 auto 0 0;width:230px;background:#1d2a1b;color:#eceee4;padding:46px 32px;font-size:24px;line-height:2.4"><b style="font-size:33px;letter-spacing:-.03em">Stokkline</b><p style="margin-top:44px;color:#c6e36a;font-weight:600">Today</p><p>Stock</p><p>Orders</p><p>Suppliers</p><p>Reports</p></div>
<h1 class="a" style="left:290px;top:56px;font-size:70px;letter-spacing:-.045em;line-height:1">Six things to reorder</h1><p class="a" style="left:290px;top:144px;font-size:25px">Sorted by how soon they run out</p>
<div class="a" style="left:290px;top:226px;width:800px"><table>${row("Oak board, 27 mm", "4 left", 9, "2 days")}${row("Wood glue, 5 kg", "11 left", 18, "4 days")}${row("Hinge, soft close", "60 left", 24, "6 days")}${row("Linen, natural", "38 m", 41, "11 days")}${row("Brass screw, 40 mm", "900 left", 52, "16 days")}${row("Matt varnish, 1 l", "27 left", 63, "21 days")}</table></div>
<div class="a" style="right:0;top:0;bottom:0;width:440px;background:#c6e36a;padding:58px 44px"><p style="font-size:27px;font-weight:600">Order ready to send</p><p style="font-size:190px;font-weight:800;letter-spacing:-.07em;line-height:1;margin:14px 0 8px">3</p><p style="font-size:28px;line-height:1.35">suppliers, 14 lines, checked against last month</p><p style="margin-top:46px;background:#1d2a1b;color:#eceee4;padding:26px 28px;font-size:27px;font-weight:600;text-align:center">Review and send</p><svg style="margin-top:62px" width="352" height="230">${[40, 74, 58, 110, 92, 150, 128, 196].map((h, i) => `<path d="M${i * 45} ${230 - h}h34V230h-34z" fill="#1d2a1b" opacity="${i === 7 ? 1 : 0.3}"/>`).join("")}</svg></div>`,
    ],

    "stokkline-2": [
      W,
      `body{background:#c6e36a;color:#1d2a1b}`,
      `${phone(180, 70, 420, "#1d2a1b", `<div style="padding:60px 30px;color:#eceee4"><p style="font-size:32px;font-weight:700">Scan to check in</p><svg style="margin:52px 0 44px;background:#eceee4" width="338" height="250">${Array.from({ length: 26 }, (_, i) => `<rect x="${24 + i * 11.2}" y="34" width="${[3, 6, 2, 8, 4][(i * 7) % 5]}" height="182" fill="#1d2a1b"/>`).join("")}<path d="M10 125H328" stroke="#c8452b" stroke-width="6"/></svg><p style="font-size:34px;font-weight:700">Oak board, 27 mm</p><p style="font-size:25px;margin-top:8px">Bay 4, shelf B</p><p style="margin-top:50px;background:#c6e36a;color:#1d2a1b;font-size:30px;font-weight:700;text-align:center;padding:26px">Add 40</p></div>`)}
<div class="a" style="left:740px;top:120px;width:720px;height:760px;background:#f7f8f1;padding:56px;font-size:26px"><p style="font-size:54px;font-weight:700;letter-spacing:-.04em">Purchase order 0418</p><p style="margin:14px 0 40px">Made from low stock this morning</p>${[
        ["Oak board, 27 mm", "40"],
        ["Oak board, 40 mm", "12"],
        ["Beech strip", "80"],
        ["Edge sample", "6"],
      ]
        .map(
          ([a, b]) =>
            `<p style="display:flex;justify-content:space-between;border-top:2px solid #1d2a1b;padding:24px 0">${a}<b>${b}</b></p>`,
        )
        .join(
          "",
        )}<p style="border-top:2px solid #1d2a1b;padding-top:30px;color:#33502f;font-weight:700">Sent to supplier, 08:12</p></div>`,
    ],

    "norrelby-1": [
      S,
      `body{background:#b9956b}`,
      `<svg class="a" width="1400" height="1400">${Array.from({ length: 7 }, (_, i) => `<path d="M${i * 200} 0h197v1400h-197z" fill="${["#bd9a70", "#b69167", "#c09e75", "#b28d63"][i % 4]}"/>`).join("")}<path d="M140 170H840V1130H140z" fill="#241d18"/>${board(330, 400, 2.05, "#f1e7d6", "#c96f3b")}<path d="M760 560H1290V880H760z" fill="#f1e7d6"/>${board(812, 625, 0.92, "#241d18", "#c96f3b")}<path d="M900 960h390v260H900z" fill="#c96f3b"/>${board(1035, 1000, 0.88, "#f1e7d6", "#241d18")}<circle cx="1080" cy="320" r="135" fill="#f1e7d6"/></svg><p class="a" style="left:990px;top:640px;font-size:52px;font-weight:700;letter-spacing:-.03em;color:#241d18;line-height:1.1">Norrelby<br><span style="font-size:25px;font-weight:420;letter-spacing:0;line-height:1.3;display:block;margin-top:14px">Furniture,<br>made to stay</span></p><p class="a" style="left:190px;top:1050px;color:#f1e7d6;font-size:30px;font-weight:600">Workshop book, 1</p><p class="a" style="left:980px;top:282px;width:200px;text-align:center;font-size:32px;font-weight:700;color:#241d18;line-height:1.1">Cut by hand in oak</p>`,
    ],

    "norrelby-2": [
      W,
      `body{background:#f1e7d6;color:#241d18}`,
      `<svg class="a" width="1600" height="1000"><path d="M0 0H820V1000H0z" fill="#241d18"/>${board(200, 230, 2.7, "#f1e7d6", "#c96f3b")}<path d="M820 0h390v500H820z" fill="#c96f3b"/><path d="M1210 0h390v500h-390z" fill="#b9956b"/><path d="M820 500h390v500H820z" fill="#6b7a5a"/>${board(955, 180, 0.75, "#f1e7d6", "#241d18")}${board(1345, 180, 0.75, "#241d18", "#f1e7d6")}${board(955, 680, 0.75, "#f1e7d6", "#241d18")}</svg><p class="a" style="left:1255px;top:550px;font-size:150px;font-weight:700;letter-spacing:-.06em;line-height:1">Aa</p><p class="a" style="left:1255px;top:740px;font-size:28px;line-height:1.5">Two boards, one joint.<br>Never outlined.<br>Never under 8 mm.</p>`,
    ],

    "quillmere-1": [
      W,
      `body{background:#27314f;color:#eef0f7}`,
      `<div class="a" style="left:0;top:0;bottom:0;width:850px;padding:70px 80px"><b style="font:400 42px Georgia">Quillmere</b><p style="margin-top:84px;font-size:29px;color:#b9c1dc">You asked</p><h1 style="font:400 64px/1.08 Georgia;margin:14px 0 54px;letter-spacing:-.02em">Can I carry leave into next year?</h1><p style="font-size:34px;line-height:1.42">Yes. You can carry over up to five days if you ask in writing. Use them before the end of March.</p><div style="margin-top:50px;display:flex;gap:18px;font-size:25px;font-weight:600"><span style="background:#f5c84c;color:#27314f;padding:16px 22px">Staff handbook, page 42</span><span style="border:2px solid #8792b8;padding:14px 22px">Policy note, page 3</span></div><div class="a" style="left:80px;right:80px;bottom:70px;border-bottom:3px solid #eef0f7;padding-bottom:20px;font-size:27px;color:#b9c1dc">Ask the archive</div></div><div class="a" style="left:920px;top:80px;width:600px;height:1000px">${doc}</div>`,
    ],

    "quillmere-2": [
      W,
      `body{background:#f5c84c;color:#27314f}`,
      `<div class="a" style="left:110px;top:110px;width:900px"><p style="font-size:30px;font-weight:600">You asked</p><h1 style="font:400 88px/1.02 Georgia;letter-spacing:-.03em;margin:14px 0 50px">Who approved the 1998 extension?</h1><p style="font-size:40px;line-height:1.36">The documents do not say. I found the plans from 1998, but no signed approval.</p><p style="margin-top:46px;font-size:28px;font-weight:600">Closest match: Building file, page 118</p><p style="display:inline-block;margin-top:34px;background:#27314f;color:#fff;padding:24px 34px;font-size:28px;font-weight:600">Ask the records team</p></div><svg class="a" style="right:0;bottom:0" width="560" height="860">${[0, 1, 2, 3, 4].map((i) => `<path d="M${90 + i * 60} ${40 + i * 120}H560V${140 + i * 120}H${90 + i * 60}z" fill="${i % 2 ? "#27314f" : "#fffdf6"}"/><path d="M${120 + i * 60} ${84 + i * 120}h200" stroke="${i % 2 ? "#f5c84c" : "#27314f"}" stroke-width="8"/>`).join("")}<path d="M390 640H560V860H390z" fill="#27314f"/></svg>`,
    ],

    "ollivane-dental-1": [
      W,
      `body{background:#dcebe6;color:#143b3a}`,
      `
<svg class="a" style="right:0;top:0" width="960" height="1000"><circle cx="600" cy="560" r="470" fill="#f6b99b"/><path d="M330 420c0-150 130-190 270-120 140-70 270-30 270 120 0 160-60 190-80 340-14 110-90 110-104 0-12-90-30-130-86-130s-74 40-86 130c-14 110-90 110-104 0-20-150-80-180-80-340z" fill="#fffaf2"/><path d="M430 400c10-54 60-74 110-58" fill="none" stroke="#dcebe6" stroke-width="22" stroke-linecap="round"/></svg>
<div class="a" style="left:80px;right:80px;top:48px;display:flex;gap:50px;font-size:24px"><b style="margin-right:auto;font-size:36px;letter-spacing:-.03em">Ollivane</b><span>Treatments</span><span>Team</span><span>Locations</span></div>
<h1 class="a" style="left:80px;top:210px;width:760px;font-size:122px;line-height:.93;letter-spacing:-.055em;font-weight:600">Nothing to be nervous about.</h1>
<div class="a" style="left:80px;bottom:80px;width:780px;background:#143b3a;color:#dcebe6;padding:34px 38px;border-radius:26px;display:flex;align-items:center;gap:28px;font-size:26px"><span style="flex:1">First visit<br><b style="font-size:33px">Tuesday, 9:40</b></span><span style="flex:1">With<br><b style="font-size:33px">Dr. Amsel</b></span><span style="background:#f6b99b;color:#143b3a;padding:24px 32px;border-radius:50px;font-weight:700">Book it</span></div>`,
    ],

    "ollivane-dental-2": [
      W,
      `body{background:#f6b99b;color:#143b3a}`,
      [
        ["What do you need?", ["Check-up", "Tooth pain", "Whitening", "Other"]],
        ["Which day?", ["Monday 14", "Tuesday 15", "Friday 18", "Monday 21"]],
        ["Which time?", ["8:20", "9:40", "11:00", "14:20"]],
      ]
        .map(([t, l], i) =>
          phone(
            150 + i * 455,
            70 + i * 34,
            390,
            "#fffaf2",
            `<div style="padding:62px 30px"><p style="font-size:22px">Step ${i + 1} of 3</p><h2 style="font-size:47px;line-height:1;letter-spacing:-.04em;margin:12px 0 36px">${t}</h2>${l.map((x, k) => `<p style="margin-bottom:16px;padding:27px 26px;border-radius:20px;font-size:27px;font-weight:600;background:${k === 1 ? "#143b3a" : "#dcebe6"};color:${k === 1 ? "#fffaf2" : "#143b3a"}">${x}</p>`).join("")}<p style="margin-top:36px;text-align:center;background:#f6b99b;border-radius:50px;padding:26px;font-size:27px;font-weight:700">${i === 2 ? "Book it" : "Next"}</p></div>`,
          ),
        )
        .join(""),
    ],

    "brasswick-1": [
      S,
      `body{background:#2a0a0d}`,
      `<img class="a" style="width:1400px;height:1400px;top:120px" src="${cup}"><h1 class="a" style="left:0;right:0;top:70px;text-align:center;font-size:206px;line-height:.84;letter-spacing:-.065em;font-weight:800;color:#f0dfca">Wake<br>slowly.</h1><p class="a" style="right:70px;bottom:62px;font-size:38px;font-weight:700;color:#f0dfca">Brasswick Coffee</p>`,
    ],

    "brasswick-2": [
      W,
      `body{background:#d9cbb8;color:#f0dfca}`,
      [
        [70, 90, 460, 818, "auto 1000px", "46% 100%"],
        [590, 90, 540, 540, "auto 640px", "50% 100%"],
        [590, 690, 940, 218, "1180px auto", "50% 62%"],
        [1190, 90, 340, 540, "auto 640px", "42% 100%"],
      ]
        .map(
          ([x, y, w, h, s, p], i) =>
            `<div class="a" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#2a0a0d url(${cupW}) ${p}/${s} no-repeat"><b class="a" style="left:28px;top:22px;font-size:${[82, 74, 60, 50][i]}px;line-height:.86;letter-spacing:-.055em">Wake${i === 2 ? " " : "<br>"}slowly.</b></div>`,
        )
        .join(""),
    ],

    "penwick-supply-1": [
      W,
      `body{background:#1c2f6b;color:#fff6e4}`,
      `<svg class="a" width="1600" height="1000" fill="none" stroke-width="16"><path d="M0 330H420L620 530H980L1180 330H1600" stroke="#ffb52e"/><path d="M620 530H1600" stroke="#f0633a"/><path d="M620 530L820 730H1600" stroke="#8fd0c4"/>${[
        [420, 330, "#ffb52e"],
        [620, 530, "#fff6e4"],
        [980, 530, "#fff6e4"],
        [1180, 330, "#ffb52e"],
        [820, 730, "#8fd0c4"],
        [1380, 530, "#f0633a"],
      ]
        .map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="26" fill="#1c2f6b" stroke="${c}"/>`)
        .join("")}</svg>${[
        [340, 236, "Email"],
        [410, 560, "Read order"],
        [880, 436, "Check stock"],
        [1110, 236, "Customer told"],
        [800, 780, "A person approves"],
        [1330, 570, "Invoice"],
      ]
        .map(
          ([x, y, t]) =>
            `<p class="a" style="left:${x}px;top:${y}px;font-size:36px;font-weight:700">${t}</p>`,
        )
        .join(
          "",
        )}<h1 class="a" style="left:80px;top:70px;font-size:88px;letter-spacing:-.045em;line-height:1">Order to invoice, one line</h1><p class="a" style="left:80px;bottom:64px;font-size:32px;font-weight:600">Penwick Supply</p>`,
    ],

    "penwick-supply-2": [
      W,
      `body{background:#ffb52e;color:#1c2f6b}`,
      `<div class="a" style="left:110px;top:110px;width:660px"><h1 style="font-size:118px;line-height:.9;letter-spacing:-.055em">This one needs you.</h1><p style="font-size:34px;line-height:1.4;margin-top:36px">The order is ten times larger than usual. The workflow stopped and asked.</p></div><div class="a" style="left:850px;top:110px;width:640px;background:#fff6e4;padding:52px;font-size:29px"><p style="font-weight:700;font-size:42px;letter-spacing:-.03em">Order 2207</p>${[
        ["Customer", "Hollin Joinery"],
        ["Usual amount", "20 boxes"],
        ["This order", "200 boxes"],
        ["In stock", "140 boxes"],
      ]
        .map(
          ([a, b], i) =>
            `<p style="display:flex;justify-content:space-between;padding:28px 0;border-bottom:2px solid #1c2f6b;${i === 2 ? "color:#c8401d;font-weight:700" : ""}">${a}<b>${b}</b></p>`,
        )
        .join(
          "",
        )}<div style="display:flex;gap:18px;margin-top:44px;font-weight:700;text-align:center"><span style="flex:1;background:#1c2f6b;color:#fff6e4;padding:28px">Approve</span><span style="flex:1;border:3px solid #1c2f6b;padding:25px">Call customer</span></div></div>`,
    ],

    "fennimoor-1": [
      T,
      `body{background:#f3dfb8;color:#5a2410}`,
      `<svg class="a" width="1080" height="1920">${loaves(1080, 1920, "#d98a3d", "#f3dfb8", 1.18)}<path d="M0 640H1080V1290H0z" fill="#5a2410"/></svg><h1 class="a" style="left:0;right:0;top:712px;text-align:center;color:#f3dfb8;font:400 212px/.9 Georgia;letter-spacing:-.05em">Still<br>warm</h1><p class="a" style="left:0;right:0;top:1166px;text-align:center;color:#f3dfb8;font-size:46px;font-weight:600">Fennimoor Bakery, from 6 am</p>`,
    ],

    "fennimoor-2": [
      W,
      `body{background:#8fb0a5}`,
      `<svg class="a" width="1600" height="1000"><defs>${[
        ["a", "#d98a3d", "#f3dfb8", "#f3dfb8"],
        ["b", "#f3dfb8", "#5a2410", "#5a2410"],
        ["c", "#5a2410", "#d98a3d", "#d98a3d"],
      ]
        .map(
          ([i, l, s, b]) =>
            `<pattern id="${i}" width="150" height="180" patternUnits="userSpaceOnUse"><path d="M0 0h150v180H0z" fill="${b}"/>${loaf(75, 45, 0.55, -24, l, s)}${loaf(0, 135, 0.55, 24, l, s)}${loaf(150, 135, 0.55, 24, l, s)}</pattern>`,
        )
        .join(
          "",
        )}</defs><path d="M0 830H1600V1000H0z" fill="#6d9084"/><path d="M150 210l34-40 34 40 34-40 34 40 34-40 34 40 34-40 34 40 34-40 34 40V880H150z" fill="url(#a)"/><path d="M610 420l34-40 34 40 34-40 34 40 34-40 34 40 34-40 34 40V880H610z" fill="url(#b)"/><path d="M1010 520H1480V880H1010z" fill="url(#c)"/><path d="M1010 520l50-90h370l50 90z" fill="#f3dfb8"/><path d="M200 480h240v150H200zM1130 640h230v120h-230z" fill="#f3dfb8"/><path d="M200 480h240v150H200z" fill="#5a2410"/><path d="M655 600h182v120H655z" fill="#f3dfb8"/></svg>${[
        [200, 530, 240, "#f3dfb8", 42],
        [655, 642, 182, "#5a2410", 34],
        [1130, 678, 230, "#5a2410", 40],
      ]
        .map(
          ([x, y, w, c, s]) =>
            `<p class="a" style="left:${x}px;top:${y}px;width:${w}px;text-align:center;color:${c};font:400 ${s}px/1 Georgia">Fennimoor</p>`,
        )
        .join("")}`,
    ],

    "paceyard-1": [
      W,
      `body{background:#d6f24a;color:#10130a}`,
      `<h1 class="a" style="left:80px;top:70px;width:480px;font-size:116px;line-height:.88;letter-spacing:-.06em;font-weight:800">Read it at full speed.</h1><b class="a" style="left:80px;bottom:70px;font-size:36px">Paceyard</b>${phone(610, 130, 410, "#10130a", run("#10130a", "#d6f24a", "5:12", "Pace", "Four seconds faster than last week"))}${phone(1080, -70, 410, "#ff5b3a", run("#ff5b3a", "#10130a", "7.4", "Kilometers", "2.6 to go"))}${phone(1080, 800, 410, "#f4f5ee", run("#f4f5ee", "#10130a", "158", "Heart rate", ""))}`,
    ],

    "paceyard-2": [
      W,
      `body{background:#10130a;color:#f4f5ee}`,
      `<div class="a" style="left:70px;top:90px;font-size:330px;font-weight:800;letter-spacing:-.07em;line-height:.84;color:#d6f24a">0123<br>4567<br>89</div><div class="a" style="right:80px;top:90px;width:520px;display:grid;gap:26px;font-size:32px;font-weight:700"><span style="background:#d6f24a;color:#10130a;padding:42px;text-align:center;border-radius:80px">Start run</span><span style="background:#ff5b3a;color:#10130a;padding:42px;text-align:center;border-radius:80px">Hold to stop</span><span style="border:4px solid #f4f5ee;padding:38px;text-align:center;border-radius:80px">Pause</span><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:20px">${["#d6f24a", "#ff5b3a", "#f4f5ee", "#4a5138"].map((c) => `<i style="height:128px;background:${c}"></i>`).join("")}</div><p style="font-weight:420;line-height:1.45;margin-top:10px">Smallest number: 96 pt.<br>Smallest target: 72 pt.</p></div>`,
    ],
  };
};

export default covers;
