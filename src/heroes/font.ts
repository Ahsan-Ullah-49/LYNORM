/** Letters of 5 by 7 points. Each pair of digits is one column, its lowest bit is the top point. */
const TABLE: Record<string, string> = {
  A: "7c1211127c",
  B: "7f49494936",
  C: "3e41414122",
  D: "7f4141413e",
  E: "7f49494941",
  F: "7f09090901",
  G: "3e41415173",
  H: "7f0808087f",
  I: "00417f4100",
  J: "2040413f01",
  K: "7f08142241",
  L: "7f40404040",
  M: "7f021c027f",
  N: "7f0408107f",
  O: "3e4141413e",
  P: "7f09090906",
  Q: "3e4151215e",
  R: "7f09192946",
  S: "2649494932",
  T: "01017f0101",
  U: "3f4040403f",
  V: "1f2040201f",
  W: "3f4038403f",
  X: "6314081463",
  Y: "0304780403",
  Z: "6151494543",
  0: "3e5149453e",
  1: "00427f4000",
  2: "7249494946",
  3: "2141494d33",
  4: "1814127f10",
  5: "2745454539",
  6: "3c4a494931",
  7: "4121110907",
  8: "3649494936",
  9: "464949291e",
  ".": "0000600000",
  ",": "0050300000",
  "!": "00005f0000",
  "?": "0201590906",
  "'": "0000070000",
  "-": "0808080808",
  "+": "08083e0808",
  "&": "3649562050",
  "/": "2010080402",
  ":": "0000140000",
  "%": "2313086462",
  $: "242a7f2a12",
  "#": "147f147f14",
  "@": "3e415d594e",
  "(": "001c224100",
  ")": "0041221c00",
};
/** The lit points of one letter, as column and row. A letter we do not have becomes a small solid square. */
export function dots(letter: string): [number, number][] {
  if (letter === " ") return [];
  const code = TABLE[letter.normalize("NFD")[0].toUpperCase()] ?? "00383838";
  const out: [number, number][] = [];
  for (let x = 0; x < code.length / 2; x++)
    for (let y = 0; y < 7; y++)
      if ((parseInt(code.slice(x * 2, x * 2 + 2), 16) >> y) & 1) out.push([x, y]);
  return out;
}
