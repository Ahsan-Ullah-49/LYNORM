// How Norm moves: soft marks, steady springs, and acts that start and end where he rests. Run with npm test.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ACTS, key, pose, Spring, type Act, type Now } from "@/three/norm-pose";

const now: Now = {
  place: "peek",
  mood: "idle",
  act: null,
  t: 4,
  placed: 4,
  felt: 0,
  acted: 0,
};

test("a value between two marks moves softly and never past them", () => {
  assert.equal(key(0, [1, 5], [2, 9]), 5);
  assert.equal(key(1.5, [1, 5], [2, 9]), 7);
  assert.equal(key(9, [1, 5], [2, 9]), 9);
});

test("a stiff spring stays steady on a slow page", () => {
  const s = new Spring(0, 13, 0.9);
  for (let i = 0; i < 100; i++) assert.ok(Math.abs(s.to(1, 0.1)) < 1.3);
  assert.ok(Math.abs(s.x - 1) < 0.001);
});

test("every act starts and ends close to his rest, so nothing jumps", () => {
  for (const act of Object.keys(ACTS) as Act[])
    for (const place of ACTS[act].at)
      for (const acted of [0, ACTS[act].time]) {
        const from = pose({ ...now, place }).p,
          p = pose({ ...now, place, act, acted }).p;
        for (const k of ["y", "lean", "yaw", "pitch", "roll", "left", "grin", "hat"] as const)
          assert.ok(Math.abs(p[k] - from[k]) < 0.05, `${act} at ${acted}: ${k}`);
      }
});

test("a wave and an answer end by themselves, thinking goes on", () => {
  assert.equal(pose({ ...now, mood: "wave", felt: 1 }).over, false);
  assert.equal(pose({ ...now, mood: "wave", felt: 3 }).over, true);
  assert.equal(pose({ ...now, mood: "talk", felt: 3 }).over, true);
  assert.equal(pose({ ...now, mood: "think", felt: 99 }).over, false);
});
