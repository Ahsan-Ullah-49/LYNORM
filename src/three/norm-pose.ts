/** How Norm moves. Everything here is plain numbers: norm.ts builds the figure and brings it to these poses. */
export type Mood = "idle" | "listen" | "think" | "talk" | "wave";
export type Place = "hide" | "peek" | "out" | "seat";
/** Small performances he gives when nobody asks for anything */
export type Act =
  "look" | "drum" | "hat" | "knock" | "nap" | "slip" | "point" | "call" | "giggle" | "stretch";

export type Three = [number, number, number];
/** Where a hand goes. On the wall it is a place in the picture, else a place on his body. */
export type HandPose = {
  wall: boolean;
  at: Three;
  /** Direction of the fingers, and what the palm looks at */
  along: Three;
  palm: Three;
  curl: number;
  spread: number;
  /** Extra bend of each finger, from the index to the little one */
  each: [number, number, number, number];
};
export type Pose = {
  /** Distance from the wall, height, lean round the wall */
  x: number;
  y: number;
  lean: number;
  yaw: number;
  pitch: number;
  roll: number;
  /** Where the eyes look, before the head follows. -1 to 1 */
  gx: number;
  gy: number;
  /** How far each eye is open, and how big it is */
  left: number;
  right: number;
  wide: number;
  /** Width of the smile and how far the mouth opens */
  grin: number;
  mouth: number;
  hat: number;
  hatUp: number;
  /** Above 1 he is stretched, below 1 pressed together */
  tall: number;
  feet: number;
  hold: HandPose;
  free: HandPose;
};

export const OUT = 68,
  HIDE = -92,
  LEAN = 0.36;
/** Where the hand holds the wall. */
const GRIP: Three = [33, 24, 30],
  EDGE: Three = [-1, 0.16, 0.1],
  FLAT: Three = [-0.1, 0, -1];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Reads a value from marks in time: [second, value], ... with soft starts and stops between them. */
export function key(t: number, ...marks: [number, number][]) {
  if (t <= marks[0][0]) return marks[0][1];
  for (let i = 1; i < marks.length; i++) {
    const [b, vb] = marks[i],
      [a, va] = marks[i - 1];
    if (t < b) {
      const k = (t - a) / (b - a);
      return va + (vb - va) * k * k * (3 - 2 * k);
    }
  }
  return marks[marks.length - 1][1];
}
/** 1 between two moments, soft at both ends */
const during = (t: number, a: number, b: number, soft = 0.22) =>
  key(t, [a, 0], [a + soft, 1], [b - soft, 1], [b, 0]);
/** One short hit that rings out */
const hit = (t: number, at: number, len = 0.22) =>
  t < at ? 0 : Math.sin(clamp((t - at) / len) * Math.PI);

const hand = (side: number, t: number): HandPose => ({
  wall: false,
  at: [33, 8 + Math.sin(t * 1.9 + side) * 0.9, 6],
  along: [side * 0.16, -1, 0.1],
  palm: [-side * 0.9, 0, 0.45],
  curl: 0.42,
  spread: 0.03,
  each: [0, 0, 0, 0],
});
const put = (h: HandPose, to: Partial<HandPose>) => Object.assign(h, to);
/** Mixes a hand towards another place. k is 0 to 1. */
const lean = (h: HandPose, to: Partial<HandPose>, k: number) => {
  if (k <= 0) return;
  if (k > 0.5 && to.wall !== undefined) h.wall = to.wall;
  for (const n of ["at", "along", "palm"] as const) {
    const v = to[n];
    if (v) h[n] = h[n].map((o, i) => o + (v[i] - o) * k) as Three;
  }
  if (to.curl !== undefined) h.curl += (to.curl - h.curl) * k;
  if (to.spread !== undefined) h.spread += (to.spread - h.spread) * k;
};

/** Length of each act in seconds, and where it may happen. */
export const ACTS: Record<Act, { time: number; at: Place[] }> = {
  look: { time: 3.2, at: ["peek", "out", "seat"] },
  drum: { time: 2.7, at: ["peek"] },
  hat: { time: 2.3, at: ["peek", "out", "seat"] },
  knock: { time: 2.2, at: ["peek", "out"] },
  nap: { time: 5.6, at: ["peek"] },
  slip: { time: 2.8, at: ["peek"] },
  point: { time: 2.8, at: ["peek", "out"] },
  call: { time: 3.4, at: ["peek", "out", "seat"] },
  giggle: { time: 1.5, at: ["peek", "out", "seat"] },
  stretch: { time: 2.9, at: ["out", "seat"] },
};

/** Where he rests in each place, alive but calm. `s` is the time since he came here. */
function rest(place: Place, t: number, s: number, drift: number): Pose {
  const breath = Math.sin(t * 1.9),
    p: Pose = {
      x: place === "seat" ? 0 : place === "out" ? OUT : place === "peek" ? 0 : HIDE,
      y: breath * 0.5,
      lean: 0,
      yaw: place === "seat" ? 0 : place === "out" ? 0.1 : 0.26,
      pitch: Math.sin(t * 0.7) * 0.015 * drift,
      roll: Math.sin(t * 0.53) * 0.02 * drift,
      gx: 0,
      gy: 0,
      left: 1,
      right: 1,
      wide: 1,
      grin: 1,
      mouth: 0,
      hat: Math.sin(t * 1.9 - 0.7) * 0.015,
      hatUp: 0,
      tall: 1 + breath * 0.008,
      feet: place === "seat" ? Math.sin(t * 1.9) * 0.12 : 0,
      hold: hand(-1, t),
      free: hand(1, t),
    };
  if (place === "peek") {
    // First the fingers come round the edge, one after the other. Then his eyes. Then all of him.
    const land = [0, 1, 2, 3].map((i) => 1 - clamp((s - 0.04 - (3 - i) * 0.07) / 0.12));
    p.x = key(s, [0.16, HIDE], [0.4, -7], [0.86, -7], [1.02, -18], [1.12, 0]);
    p.lean = key(s, [0.16, 0.02], [0.42, 0.17], [0.86, 0.17], [1.02, 0.1], [1.12, LEAN]);
    p.tall *= 1 - during(s, 0.84, 1.1, 0.1) * 0.05;
    p.roll += key(s, [0.3, 0.1], [0.9, 0.1], [1.2, 0]);
    p.gx = key(s, [0.4, 0], [0.5, 0.9], [0.66, 0.9], [0.74, 0.1], [0.9, 0]);
    p.wide = 1 + during(s, 0.4, 1.1, 0.12) * 0.12;
    put(p.hold, {
      wall: true,
      at: [...GRIP],
      along: EDGE,
      palm: FLAT,
      curl: 0.3,
      spread: 0.1,
      each: land.map((l) => -l * 0.9) as HandPose["each"],
    });
    const second = {
      wall: true,
      at: [GRIP[0] + 1, GRIP[1] - 23, GRIP[2] + 4] as Three,
      along: [-1, -0.1, 0.1] as Three,
      palm: FLAT,
      curl: 0.3,
      spread: 0.1,
    };
    if (s > 0.95) put(p.free, second);
  }
  if (place === "out")
    put(p.hold, { wall: true, at: [...GRIP], along: EDGE, palm: FLAT, curl: 0.3, spread: 0.1 });
  if (place === "hide") {
    // His hand lets go last.
    p.lean = 0.05;
    p.wide = 1.1;
    put(p.hold, {
      wall: true,
      at: s < 0.09 ? [...GRIP] : [-52, GRIP[1], GRIP[2]],
      along: EDGE,
      palm: FLAT,
      curl: 0.1,
      spread: 0.1,
    });
  }
  return p;
}

/** Changes a pose for a mood. `s` is the time since the mood began. Returns true when the mood is over. */
function feel(p: Pose, mood: Mood, place: Place, t: number, s: number): boolean {
  const peek = place === "peek";
  if (mood === "wave") {
    // A little start, the arm winds up, then the hand leads and the arm follows.
    const wind = hit(s, 0, 0.26),
      up = key(s, [0.12, 0], [0.34, 1], [2.25, 1], [2.6, 0]),
      beat = Math.sin((s - 0.3) * 10.2),
      calm = key(s, [0.4, 1], [2.1, 0.55]);
    p.wide = 1 + hit(s, 0, 0.5) * 0.16;
    p.y += hit(s, 0.02, 0.36) * (peek ? 2 : 6) - wind * 1.5;
    p.tall += hit(s, 0.02, 0.3) * 0.05 - hit(s, 0.34, 0.2) * 0.05;
    p.roll += -0.1 * up + beat * 0.035 * up;
    p.pitch += -0.05 * up;
    p.grin = 1 + up * 0.2;
    p.mouth = up * 0.35;
    const smile = during(s, 0.7, 2.2, 0.16) * 0.42;
    p.left -= smile;
    p.right -= smile;
    p.hat += beat * 0.03;
    lean(
      p.free,
      {
        wall: false,
        at: [
          (peek ? 47 : 43) + Math.sin((s - 0.36) * 10.2) * 6 * calm,
          (peek ? 47 : 52) + Math.cos((s - 0.3) * 20.4) * 1.2,
          22,
        ],
        along: [0.18 + beat * 0.52 * calm + (peek ? LEAN : 0), 1, 0.06],
        palm: [0, -0.06, 1],
        curl: 0.05,
        spread: 0.24,
      },
      up,
    );
    p.free.each = [0, 1, 2, 3].map(
      (i) => Math.max(0, Math.sin((s - 0.44 - i * 0.02) * 10.2)) * 0.16 * up,
    ) as HandPose["each"];
    return s > 2.7;
  }
  if (mood === "listen") {
    const nod = hit(s % 2.6, 0.9, 0.34) + hit(s % 2.6, 1.3, 0.3) * 0.7;
    p.roll += 0.12;
    p.pitch += 0.06 + nod * 0.09;
    p.gy = 0.55;
    p.gx = Math.sin(s * 1.3) * 0.25;
    p.wide = 1.05;
    p.tall -= nod * 0.012;
    for (const h of [p.hold, p.free]) {
      const n = h === p.hold ? -1 : 1;
      put(h, {
        wall: false,
        at: [24, 9, 21],
        along: [-n * 0.85, 0.35, 0.35],
        palm: [0, 0.2, -1],
        curl: 0.5,
      });
    }
  }
  if (mood === "think") {
    const side = Math.sin(s * 1.15) > 0 ? 1 : -1;
    p.yaw = 0.3 * side;
    p.pitch = -0.17;
    p.roll = -0.1 * side + Math.sin(s * 2.3) * 0.02;
    p.gx = 0.75 * side;
    p.gy = -0.9;
    p.left = side > 0 ? 0.6 : 0.92;
    p.right = side > 0 ? 0.92 : 0.6;
    p.grin = 0.5;
    p.hat += Math.sin(s * 5) * 0.03;
    put(p.free, {
      wall: false,
      at: [26, 19 + Math.sin(s * 2.3) * 0.8, 25],
      along: [-0.5, 1, 0.05],
      palm: [-0.3, 0, -1],
      curl: 0.95,
      // The index finger taps his chin.
      each: [-0.7 + Math.max(0, Math.sin(s * 9)) * 0.45, 0, 0, 0],
    });
  }
  if (mood === "talk") {
    // Syllables of uneven length, and a gesture for each part of the sentence
    const voice = Math.max(0, Math.sin(s * 14.5) * 0.6 + Math.sin(s * 8.7 + 1) * 0.5),
      part = Math.floor(s / 0.95) % 3,
      u = (s % 0.95) / 0.95,
      g = during(u, 0, 1, 0.24);
    p.mouth = voice;
    p.grin = 1.02 + voice * 0.08;
    p.pitch += -0.03 + hit(u, 0.18, 0.3) * 0.1;
    p.roll += (part - 1) * 0.07;
    p.yaw += (1 - part) * 0.13;
    p.y += hit(u, 0.16, 0.3) * 1.4;
    p.hat += hit(u, 0.26, 0.4) * -0.06;
    for (const h of [p.hold, p.free]) {
      const n = h === p.hold ? -1 : 1;
      put(h, { wall: false, at: [34, 11, 16], along: [n * 0.4, 0.2, 0.9], palm: [0, 1, 0.1] });
      if (part === 0 || (part === 1 && n === 1))
        lean(h, { at: [42, 21, 24], along: [n * 0.6, 0.55, 0.8], curl: 0.14, spread: 0.2 }, g);
      if (part === 2)
        lean(
          h,
          { at: [n > 0 ? 17 : 34, n > 0 ? 24 : 12, 24], along: [-n, 0.4, 0.1], palm: [0, 0, -1] },
          g,
        );
    }
    return s > 2.85;
  }
  return false;
}

/** Changes a pose for one of his small performances. */
function perform(p: Pose, act: Act, place: Place, s: number) {
  const time = ACTS[act].time,
    on = during(s, 0, time, 0.25),
    peek = place === "peek";
  if (act === "look") {
    // The eyes go first and the head comes after them.
    const way = (t: number) =>
      key(t, [0.1, 0], [0.2, 1], [1.25, 1], [1.4, -0.8], [2.4, -0.8], [2.55, 0]);
    p.gx = way(s);
    p.gy = key(s, [0.1, 0], [0.2, -0.5], [1.25, -0.5], [1.4, 0.5], [2.4, 0.5], [2.55, 0]);
    p.yaw += way(s - 0.14) * 0.26;
    p.pitch += key(s, [0.3, 0], [0.5, -0.09], [1.4, -0.09], [1.6, 0.08], [2.5, 0.08], [2.7, 0]);
    p.roll += way(s - 0.2) * -0.06;
    p.lean += way(s - 0.24) * (peek ? 0.05 : 0.02);
  }
  if (act === "drum") {
    // Waiting: his fingers run over the edge, twice.
    const run = during(s, 0.25, 1.15, 0.05) + during(s, 1.5, 2.4, 0.05);
    p.hold.each = [0, 1, 2, 3].map(
      (i) => -Math.max(0, Math.sin(s * 15 - (3 - i) * 1.1)) * 0.75 * run,
    ) as HandPose["each"];
    p.hold.at[0] += 8 * on;
    p.gx = -0.75 * on;
    p.gy = 0.5 * on;
    p.left = p.right = 1 - 0.34 * on;
    p.roll += 0.12 * on;
    p.grin = 1 - 0.35 * on;
    p.pitch += 0.05 * on;
  }
  if (act === "hat") {
    // He takes his hat off for you.
    const up = key(s, [0.05, 0], [0.45, 1], [1.7, 1], [2.1, 0]),
      off = key(s, [0.5, 0], [0.72, 1], [1.15, 1], [1.4, 0]);
    lean(
      p.free,
      {
        wall: false,
        // The arm goes round his face, not across it.
        at: [16 + Math.sin(up * Math.PI) * 46, 84 + off * 13, 14],
        along: [-0.9, 0.5, -0.1],
        palm: [-0.3, -0.6, -0.4],
        curl: 0.75,
        spread: 0.05,
      },
      up,
    );
    p.hatUp = off * 11;
    p.hat = off * 0.3 + hit(s, 1.4, 0.3) * -0.08;
    p.pitch += off * 0.16 + hit(s, 1.42, 0.24) * 0.05;
    p.roll += off * 0.1;
    p.left -= off * 0.45;
    p.right -= off * 0.45;
    p.grin = 1 + off * 0.2;
    p.tall -= hit(s, 1.4, 0.2) * 0.03;
  }
  if (act === "knock") {
    // Knuckles on the inside of the screen
    const up = key(s, [0, 0], [0.3, 1], [1.75, 1], [2.1, 0]),
      k = hit(s, 0.5, 0.2) + hit(s, 0.76, 0.2) + hit(s, 1.16, 0.24);
    lean(
      p.free,
      {
        wall: false,
        at: [50, 43, 26 + k * 20],
        along: [-0.12, 0.45 - k * 0.3, 1],
        palm: [0, -1, 0.3],
        curl: 1.35,
        spread: 0,
      },
      up,
    );
    p.pitch += k * 0.07;
    p.y += k * 1.1;
    p.wide = 1 + up * 0.1;
    p.roll += key(s, [1.3, 0], [1.5, 0.13], [1.9, 0.13], [2.15, 0]);
    p.grin = 1 + key(s, [1.35, 0], [1.5, 0.2], [2, 0.2], [2.2, 0]);
  }
  if (act === "nap") {
    // He nods off, slides, and wakes with a start.
    const drop = key(s, [0.3, 0], [2.1, 1], [3.55, 1], [3.62, 0]),
      snore = Math.sin(s * 3.1) * drop,
      wake = s - 3.58;
    p.left = p.right =
      1 - key(s, [0, 0], [0.7, 0.55], [1, 0.35], [2, 0.93], [3.55, 0.93], [3.6, 0]);
    p.pitch += drop * (0.3 + snore * 0.05);
    p.roll += drop * 0.24;
    p.y -= drop * 3 + snore;
    p.lean += drop * 0.06;
    p.grin = 1 - drop * 0.45;
    p.hat += drop * 0.12;
    p.hold.at[1] -= drop * 6;
    if (wake > 0) {
      p.wide = 1 + during(wake, 0, 0.75, 0.06) * 0.24;
      p.y += hit(wake, 0, 0.3) * 6;
      p.yaw += Math.sin(wake * 24) * 0.2 * during(wake, 0.45, 1, 0.1);
      p.gx = key(wake, [0.1, 0], [0.16, 1], [0.4, 1], [0.46, -1], [0.7, -1], [0.8, 0]);
      p.grin = 1 + during(wake, 1, 1.95, 0.2) * 0.2;
    }
  }
  if (act === "slip") {
    // His hand loses the wall. He catches it again and pulls himself up as if nothing had happened.
    const fall = key(s, [0.45, 0], [0.62, 1], [1.15, 1], [1.75, 0]),
      paddle = during(s, 0.5, 1.1, 0.08);
    p.y -= fall * 17;
    p.lean += fall * 0.2;
    p.roll += fall * -0.18;
    p.wide = 1 + fall * 0.24;
    p.mouth = fall * 0.7;
    p.grin = 1 - fall * 0.35 + during(s, 1.9, 2.7, 0.2) * 0.25;
    p.hold.at[1] -= fall * 21;
    p.hold.each = [0, 1, 2, 3].map((i) => Math.sin(s * 30 + i) * 0.3 * paddle) as HandPose["each"];
    lean(
      p.free,
      {
        wall: false,
        at: [49 + Math.sin(s * 25) * 5, 30 + Math.cos(s * 25) * 7, 18],
        along: [0.7, 0.8, 0.1],
        palm: [0, 0, 1],
        curl: 0.1,
        spread: 0.3,
      },
      paddle,
    );
    p.hatUp = hit(s, 0.5, 0.45) * 7;
    p.gx = during(s, 1.85, 2.35, 0.1) * -0.9;
  }
  if (act === "point") {
    // Look there. He checks that you do.
    const up = key(s, [0.05, 0], [0.32, 1], [2.3, 1], [2.65, 0]),
      jab = hit(s, 0.42, 0.24) + hit(s, 1.55, 0.24);
    lean(
      p.free,
      {
        wall: false,
        at: [47 + jab * 7, 33, 20],
        along: [1, 0.22, 0.12],
        palm: [0, -1, 0.2],
        curl: 1.25,
        spread: 0,
      },
      up,
    );
    p.free.each = [-1.2 * up, 0, 0, 0];
    const eyes = key(
      s,
      [0.1, 0],
      [0.2, 1],
      [1, 1],
      [1.08, 0],
      [1.45, 0],
      [1.53, 1],
      [2.1, 1],
      [2.2, 0],
    );
    p.gx = eyes;
    p.yaw += key(
      s,
      [0.2, 0],
      [0.42, 0.2],
      [1.02, 0.2],
      [1.2, -0.12],
      [1.5, -0.12],
      [1.7, 0.2],
      [2.2, 0],
    );
    p.lean += up * 0.05;
    p.grin = 1 + up * 0.12;
  }
  if (act === "call") {
    // Somebody is on the headset.
    const up = key(s, [0, 0], [0.3, 1], [2.95, 1], [3.3, 0]),
      nod = hit(s, 1.1, 0.3) + hit(s, 1.45, 0.3) + hit(s, 2.55, 0.3);
    lean(
      p.free,
      {
        wall: false,
        at: [48, 58, 6],
        along: [-0.35, 1, 0],
        palm: [-1, 0, 0],
        curl: 0.7,
        spread: 0,
      },
      up,
    );
    p.free.each = [-0.55 * up, -0.4 * up, 0, 0];
    p.roll += up * 0.1;
    p.pitch += nod * 0.1;
    p.gx = up * 0.6;
    p.gy = up * -0.55;
    p.mouth = during(s, 1.75, 2.45, 0.1) * Math.max(0, Math.sin(s * 15)) * 0.8;
  }
  if (act === "giggle") {
    const b = Math.max(0, Math.sin(s * 19)) * during(s, 0.1, 1.2, 0.14);
    p.y += b * 2.6;
    p.tall += b * 0.025;
    p.left -= on * 0.52;
    p.right -= on * 0.52;
    p.grin = 1 + on * 0.26;
    p.mouth = on * 0.6;
    p.pitch -= on * 0.09;
    p.roll += on * 0.07;
    p.hat += b * 0.05;
  }
  if (act === "stretch") {
    const up = key(s, [0.1, 0], [0.8, 1], [1.75, 1], [2.3, 0]);
    p.tall += up * 0.07 - hit(s, 2.1, 0.4) * 0.05;
    p.left -= up * 0.7;
    p.right -= up * 0.7;
    p.mouth = up * 0.8;
    p.pitch -= up * 0.17;
    const arm = { along: [0.35, 1, 0] as Three, palm: [0, 0, 1] as Three, curl: 0.1, spread: 0.26 };
    lean(p.free, { ...arm, wall: false, at: [45, 62, 10] }, up);
    if (place === "seat")
      lean(p.hold, { ...arm, along: [-0.35, 1, 0], wall: false, at: [45, 62, 10] }, up);
  }
}

export type Now = {
  place: Place;
  mood: Mood;
  act: Act | null;
  /** The clock, and the time since the place, the mood and the act began */
  t: number;
  placed: number;
  felt: number;
  acted: number;
  /** The picture sheets need a rest that repeats, so they leave out his slow drifting. */
  steady?: boolean;
};
/** The pose for this moment, and whether the mood has ended. */
export function pose(n: Now): { p: Pose; over: boolean } {
  const p = rest(n.place, n.t, n.placed, n.steady ? 0 : 1);
  if (n.place === "hide") return { p, over: n.mood === "wave" };
  if (n.act && n.mood === "idle") perform(p, n.act, n.place, n.acted);
  const over = n.mood !== "idle" && feel(p, n.mood, n.place, n.t, n.felt);
  return { p, over };
}

/** A value on a spring. It starts softly, goes a little too far and comes back, like something with weight. */
export class Spring {
  v = 0;
  x: number;
  private hz: number;
  private damping: number;
  constructor(x: number, hz: number, damping: number) {
    this.x = x;
    this.hz = hz;
    this.damping = damping;
  }
  to(goal: number, dt: number, hz = this.hz) {
    // A stiff spring needs small steps, or it flies apart when the page is slow.
    const w = hz * Math.PI * 2,
      n = Math.max(1, Math.ceil(dt * w * 3)),
      d = dt / n;
    for (let i = 0; i < n; i++) {
      this.v += ((goal - this.x) * w * w - this.v * 2 * this.damping * w) * d;
      this.x += this.v * d;
    }
    return this.x;
  }
  set(x: number) {
    this.x = x;
    this.v = 0;
  }
}
