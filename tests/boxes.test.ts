import { test } from "node:test";
import assert from "node:assert/strict";
import { stepBoxes, touches, type Box } from "../src/lib/boxes";

const box = (x: number, y: number, w: number, h: number, more: Partial<Box> = {}): Box => ({
  x,
  y,
  w,
  h,
  a: 0,
  vx: 0,
  vy: 0,
  va: 0,
  ...more,
});
const floor = () => box(500, 640, 900, 40, { fixed: true });

test("boxes that are apart do not touch", () => {
  assert.equal(touches(box(0, 0, 10, 10), box(30, 0, 10, 10)).length, 0);
});
test("the direction of a touch goes from the first box to the second", () => {
  for (const [a, b] of [
    [box(0, 0, 10, 10), box(3, 18, 10, 10)],
    [box(0, 0, 10, 10), box(3, 18, 40, 10)],
  ]) {
    const t = touches(a, b);
    assert.equal(t.length, 2);
    assert.ok(t.every((x) => x.ny > 0.99 && Math.abs(x.deep - 2) < 1e-6));
  }
});
test("a picture falls, lies flat on the floor and stays there", () => {
  const b = box(500, 0, 100, 60, { a: 0.6 }),
    list = [floor(), b];
  for (let i = 0; i < 600; i++) stepBoxes(list, 1 / 90, 2400);
  assert.ok(Math.abs(b.y - 540) < 3, String(b.y));
  assert.ok(Math.abs(Math.sin(2 * b.a)) < 0.05 || Math.abs(b.y - 500) < 3, String(b.a));
  const before = b.x;
  for (let i = 0; i < 90; i++) stepBoxes(list, 1 / 90, 2400);
  assert.ok(Math.abs(b.x - before) < 1);
});
test("ten pictures stay on the floor, inside the walls, and hardly overlap", () => {
  const cards = Array.from({ length: 10 }, (_, i) =>
      box(420 + (i % 4) * 60, -200 * i, 70 + (i % 3) * 20, 50 + (i % 4) * 20, { a: i }),
    ),
    list = [
      floor(),
      box(-40, 0, 40, 4000, { fixed: true }),
      box(1040, 0, 40, 4000, { fixed: true }),
      ...cards,
    ];
  for (let i = 0; i < 1100; i++) stepBoxes(list, 1 / 90, 2400);
  for (const c of cards) {
    assert.ok(c.x > 0 && c.x < 1000 && c.y < 600, `${c.x} ${c.y}`);
    assert.ok(Math.hypot(c.vx, c.vy) < 40, `still moving ${c.vx} ${c.vy}`);
  }
  for (let i = 0; i < 10; i++)
    for (let j = i + 1; j < 10; j++)
      for (const t of touches(cards[i], cards[j])) assert.ok(t.deep < 6, `overlap ${t.deep}`);
});
