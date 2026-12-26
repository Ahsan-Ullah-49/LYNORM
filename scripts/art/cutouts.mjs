// Cuts the two founders out of their photos for the cards on the About page. Only the background goes:
// the person keeps every pixel. Needs the original photos in scripts/art/raw/team, which stay private.
// node scripts/art/cutouts.mjs
import sharp from "sharp";
const people = [
  {
    from: "scripts/art/raw/team/ahsan-original.webp",
    to: "public/team/ahsan-cut.webp",
    end: 1094,
    hair: 520,
    edge: "545,82 570,87 600,96 625,109 645,124 662,136 676,152 688,166 695,182 701,200 703,214 700,235 699,255 697,275 694,283 703,279 712,281 719,292 720,308 716,325 708,345 702,365 696,375 686,378 681,377 679,395 672,420 664,440 659,452 659,470 663,490 671,507 680,517 690,517 700,523 712,535 735,545 760,556 800,572 840,582 880,594 900,601 912,608 920,617 935,635 950,662 963,693 972,715 982,740 991,762 1002,790 1016,830 1031,880 1048,930 1066,985 1079,1030 1090,1065 1093,1085 1094,1130 152,1130 152,1095 156,1060 158,1020 163,980 174,920 186,860 198,815 206,797 213,765 222,725 231,690 243,660 255,645 270,634 300,621 330,609 360,595 400,575 430,558 448,543 462,530 475,524 475,500 472,478 462,462 447,440 437,420 430,400 426,385 420,375 413,360 410,345 405,325 401,305 402,290 407,283 415,284 420,285 418,268 412,240 407,222 408,205 416,192 428,181 436,172 436,158 440,142 447,128 458,112 475,97 495,87 520,82",
    hole: "868,952 880,972 900,1000 914,1030 928,1052 929,1072 937,1084 946,1091 946,1130 840,1130 843,1100 850,1060 860,1005",
  },
  {
    from: "scripts/art/raw/team/Ikram Raza.png",
    to: "public/team/ikram-cut.webp",
    end: 1094,
    hair: 425,
    edge: "563,157 580,159 600,163 615,171 628,182 638,197 644,213 646,226 645,238 641,246 640,256 642,268 642,280 641,292 643,305 645,320 645,340 644,355 642,375 637,392 630,403 622,411 625,419 634,430 645,440 654,450 665,454 680,461 700,470 720,477 740,482 755,487 765,490 773,492 780,500 785,515 789,533 794,550 798,575 799,600 799,625 802,628 801,645 803,670 803,700 801,735 796,765 788,795 778,818 765,837 752,847 740,849 727,850 731,868 735,890 741,915 750,935 750,945 757,970 763,1000 771,1030 779,1065 787,1100 790,1130 278,1130 281,1100 290,1065 300,1040 308,1010 318,975 327,940 327,925 335,900 343,880 346,868 322,862 305,858 298,848 292,830 286,805 283,775 282,740 284,705 289,675 295,650 298,632 298,627 302,625 303,608 307,600 309,580 316,555 322,535 328,522 333,510 337,498 342,490 348,487 355,486 375,480 400,475 415,471 430,464 450,456 467,452 478,440 486,430 492,420 499,413 497,395 493,375 490,366 482,363 476,355 470,345 463,333 457,322 458,310 463,302 463,300 461,288 457,270 453,250 453,240 457,225 463,210 475,196 483,187 495,179 503,172 515,165 530,160 548,158",
  },
];
for (const { from, to, end, hair, edge, hole } of people) {
  const { data, info } = await sharp(from)
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true }),
    { width: w, height: h } = info;
  // The traced outline, softened so it says how far a pixel is from the edge.
  const shape = async (blur) =>
    sharp(
      Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}"/><polygon points="${edge}" fill="#fff"/>${hole ? `<polygon points="${hole}"/>` : ""}</svg>`,
      ),
    )
      .greyscale()
      .blur(blur)
      .raw()
      .toBuffer();
  const near = await shape(1),
    far = await shape(6),
    out = Buffer.alloc(w * h * 4);
  /** The mean colour of pixels that surely belong to one side, close to x, y. */
  const mean = (x, y, inside) => {
    let n = 0;
    const c = [0, 0, 0];
    for (let r = 14; r <= 34 && n < 6; r += 10)
      for (let j = -r; j <= r; j += 3)
        for (let i = -r; i <= r; i += 3) {
          const a = x + i,
            b = y + j;
          if (a < 0 || b < 0 || a >= w || b >= h) continue;
          const f = far[b * w + a];
          if (inside ? f < 246 : f > 5) continue;
          const k = 1 / (4 + i * i + j * j),
            q = (b * w + a) * 3;
          n += k * 40;
          for (let z = 0; z < 3; z++) c[z] += data[q + z] * k * 40;
        }
    return n ? c.map((v) => v / n) : null;
  };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x,
        c = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
      let a = near[i] / 255,
        put = c;
      if (far[i] > 5 && far[i] < 246) {
        const f = mean(x, y, true),
          b = mean(x, y, false);
        if (f && b) {
          const d = f.map((v, z) => v - b[z]),
            long = d.reduce((s, v) => s + v * v, 0),
            share = Math.min(
              1,
              Math.max(0, d.reduce((s, v, z) => s + v * (c[z] - b[z]), 0) / long),
            ),
            // Trust the colours where the two sides differ, and hair most of all. Elsewhere trust the outline.
            trust = Math.min(1, Math.max(0, (Math.sqrt(long) - 40) / 50)),
            soft = y < hair ? Math.min(1, Math.max(0, (share - 0.18) / 0.64)) : share,
            wide = y < hair && f[0] + f[1] + f[2] < 260 ? 1 : 0;
          const line = Math.min(1, Math.max(0, (near[i] / 255 - 0.42) / 0.5));
          a =
            wide * trust
              ? soft * trust + line * (1 - trust)
              : line * (0.35 + 0.65 * Math.max(line > 0.98 ? 1 : 0, share * trust + (1 - trust)));
          // Two pixels inside the outline everything stays, so no part of a face is lost. A little outside
          // only single hairs may stay.
          const deep = far[i] / 255;
          a = Math.max(a, Math.min(1, Math.max(0, (deep - 0.56) / 0.12)));
          a *= Math.min(1, Math.max(0, (deep - 0.16) / 0.24));
          // Take the old background out of the pixels on the edge.
          if (a > 0.02 && a < 0.99)
            put = c.map((v, z) =>
              Math.min(255, Math.max(0, ((v - (1 - a) * b[z]) / a) * 0.5 + f[z] * 0.5)),
            );
        }
      }
      out[i * 4] = put[0];
      out[i * 4 + 1] = put[1];
      out[i * 4 + 2] = put[2];
      out[i * 4 + 3] = Math.round(a * 255);
    }
  const xs = edge.split(" ").map((p) => +p.split(",")[0]),
    ys = edge.split(" ").map((p) => +p.split(",")[1]),
    left = Math.min(...xs) - 14,
    top = Math.min(...ys) - 14;
  const size = await sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left, top, width: Math.max(...xs) + 14 - left, height: end - top })
    .webp({ quality: 88, alphaQuality: 95 })
    .toFile(to);
  console.log(to, size.width, size.height, Math.round(size.size / 1024) + " KB");
}
