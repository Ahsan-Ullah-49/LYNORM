/**
 * A picture that tells the browser how a plate of thick glass bends what lies behind it.
 * Red moves the view sideways and green up or down, 128 leaves it in place. Only the rim bends,
 * the middle stays flat so the words on the plate are easy to read. The plate has two corners cut
 * at 45 degrees, top left and bottom right, and the rim follows those cuts too.
 */
export function lensMap(w: number, h: number, cut: number, rim: number): string {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(w, h);
  const k = Math.SQRT1_2;
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i += 4) {
      // Distance to the nearest of the six sides, and the direction that points inward from it
      let d = x + 0.5,
        nx = 1,
        ny = 0;
      const side = (to: number, ax: number, ay: number) => {
        if (to < d) {
          d = to;
          nx = ax;
          ny = ay;
        }
      };
      side(w - x - 0.5, -1, 0);
      side(y + 0.5, 0, 1);
      side(h - y - 0.5, 0, -1);
      side((x + y + 1 - cut) * k, k, k);
      side((w + h - x - y - 1 - cut) * k, -k, -k);
      // Round rim: strong at the very edge, gone where the flat part starts
      const t = Math.min(1, Math.max(0, 1 - d / rim));
      const bend = 1 - Math.sqrt(1 - t * t);
      img.data[i] = 128 + nx * bend * 127;
      img.data[i + 1] = 128 + ny * bend * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}
