// Draws the short soundtrack for the sample clip: node scripts/art/sound.mjs
import { writeFileSync } from "node:fs";
const rate = 16000,
  len = 8 * rate,
  out = new Float64Array(len);
const add = (at, f, long, vol) => {
  for (let i = 0; i < long * rate; i++) {
    const t = i / rate,
      k = (Math.floor(at * rate) + i) % len;
    out[k] +=
      Math.sin(2 * Math.PI * f * t + 0.6 * Math.sin(2 * Math.PI * f * 2 * t) * Math.exp(-t * 5)) *
      Math.exp(-t * (3.2 / long)) *
      Math.min(1, t * 90) *
      vol;
  }
};
// Two slow chords, a small tune above them, and the air of a quiet kitchen.
[
  [0, [110, 164.81, 220, 277.18]],
  [4, [98, 146.83, 196, 246.94]],
].forEach(([at, notes]) => notes.forEach((f, i) => add(at + i * 0.05, f, 5.5, 0.16)));
[
  [0.5, 554.37],
  [1.25, 659.25],
  [2.2, 880],
  [3, 739.99],
  [4.5, 493.88],
  [5.25, 587.33],
  [6.2, 783.99],
  [7, 659.25],
].forEach(([at, f]) => add(at, f, 2.2, 0.11));
let n = 0;
for (let i = 0; i < len; i++) {
  n += (Math.random() * 2 - 1 - n) * 0.06;
  out[i] += n * 0.05;
}
const top = out.reduce((a, b) => Math.max(a, Math.abs(b)), 0),
  b = Buffer.alloc(44 + len * 2);
b.write("RIFF");
b.writeUInt32LE(36 + len * 2, 4);
b.write("WAVEfmt ", 8);
b.writeUInt32LE(16, 16);
b.writeUInt16LE(1, 20);
b.writeUInt16LE(1, 22);
b.writeUInt32LE(rate, 24);
b.writeUInt32LE(rate * 2, 28);
b.writeUInt16LE(2, 32);
b.writeUInt16LE(16, 34);
b.write("data", 36);
b.writeUInt32LE(len * 2, 40);
out.forEach((v, i) => b.writeInt16LE(Math.round((v / top) * 28000), 44 + i * 2));
writeFileSync("public/video/cup.wav", b);
