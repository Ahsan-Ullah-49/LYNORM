import { Color, Euler, Quaternion } from "three";
import { Stage } from "@/three/stage";
import { dots } from "./font";
import { clamp, damp, isLight, onTheme, pointer, rnd, type Make } from "./play";

/** Things people come to us for. They are typed while nobody writes. */
const IDEAS = [
  "A new website",
  "An online store",
  "A WhatsApp bot",
  "A short video",
  "A new logo",
  "More customers",
];
/** The longest text the wall shows. Of a longer one, the end. */
const MOST = 34;
/** Letters with less than this many points in all are drawn. The rest is left out from the start. */
const BLOCKS = 560;

type Letter = {
  c: string;
  /** Points of the letter and the time each one was let go */
  dots: [number, number][];
  born: number;
  /** When it was taken away. 0 while it stands. */
  gone: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  word: number;
  seed: number;
};

/** Contact: what the visitor writes is built from blocks, letter by letter. */
const make: Make = ({ canvas, box, tier, still }) => {
  const stage = new Stage(canvas, BLOCKS, tier),
    input = box.querySelector<HTMLInputElement>("input");
  let letters: Letter[] = [],
    old: Letter[] = [],
    shown = "",
    cell = 10,
    goal = 10,
    clock = 0,
    seed = 1,
    idea = 0,
    typed = 0,
    next = 0.5,
    back = false;
  const eu = new Euler(),
    q = new Quaternion(),
    c = new Color();
  let paints: Color[] = [];
  const colors = () => {
    paints = (
      isLight() ? ["#74182a", "#f24424", "#3b0a16"] : ["#cfe3f2", "#f24424", "#7db0d4"]
    ).map((x) => new Color(x));
  };
  colors();
  const hand = pointer(box, canvas);

  /** Room a letter takes. A gap between words is narrower than a letter. */
  const step = (l: Letter) => (l.c === " " ? 4 : 6);
  const long = (l: Letter[]) =>
    l.reduce((s, x, i) => s + (x.c === " " && i === l.length - 1 ? 0 : step(x)), -1);
  /** Splits the text over lines, so that its blocks get as big as they can. */
  function lay() {
    const words = letters.reduce<Letter[][]>(
      (l, x) => {
        l[l.length - 1].push(x);
        if (x.c === " ") l.push([]);
        return l;
      },
      [[]],
    );
    let best = { cell: 0, lines: [] as Letter[][] };
    for (let most = 6; most <= MOST; most++) {
      const lines: Letter[][] = [[]];
      for (const w of words) {
        const last = lines[lines.length - 1],
          len = w.filter((x) => x.c !== " ").length;
        if (last.length && last.length + len > most) lines.push([...w]);
        else last.push(...w);
      }
      const size = Math.min(
        (stage.w * 0.82) / (Math.max(1, ...lines.map(long)) + 4),
        stage.h / (lines.length * 9 + 3),
        stage.w < 700 ? 13 : 24,
      );
      if (size > best.cell + 0.01) best = { cell: size, lines };
    }
    goal = best.cell || 10;
    let word = 0;
    best.lines.forEach((l, row) => {
      let x = -long(l) / 2 + 0.5;
      l.forEach((o) => {
        o.tx = x;
        o.ty = ((best.lines.length - 1) / 2 - row) * 9 + 3;
        o.word = word;
        x += step(o);
        if (o.c === " ") word++;
      });
    });
  }
  function write(text: string) {
    const cut = text.replace(/\s+/g, " ").trimStart(),
      now = cut.length > MOST ? cut.slice(-MOST).replace(/^\S*\s/, "") : cut;
    if (now === shown) return;
    let same = 0;
    while (same < now.length && same < shown.length && now[same] === shown[same]) same++;
    for (const l of letters.slice(same)) {
      l.gone = clock;
      old.push(l);
    }
    letters = letters.slice(0, same);
    [...now.slice(same)].forEach((ch, i) => {
      letters.push({
        c: ch,
        dots: dots(ch),
        born: clock + i * 0.03,
        gone: 0,
        x: 0,
        y: 0,
        tx: 0,
        ty: 0,
        word: 0,
        seed: seed++,
      });
    });
    shown = now;
    const fresh = letters.slice(same);
    lay();
    for (const l of fresh) {
      l.x = l.tx;
      l.y = l.ty;
    }
    if (!same) cell = goal;
  }
  const theme = onTheme(() => {
    colors();
    if (still) draw(0);
  });
  const own = () => input?.value ?? "";
  /** The demo: type an idea, wait, take it away, take the next one. */
  function idle() {
    if (clock < next) return;
    const text = IDEAS[idea];
    if (!back) {
      typed++;
      next = clock + 0.055 + rnd(typed + idea * 20) * 0.07;
      if (typed >= text.length) {
        back = true;
        next = clock + 2.6;
      }
      write(text.slice(0, typed));
    } else {
      write("");
      back = false;
      typed = 0;
      idea = (idea + 1) % IDEAS.length;
      next = clock + 0.55;
    }
  }
  function draw(dt: number) {
    const mx = hand.p.on ? hand.p.x - stage.w / 2 : 0,
      my = hand.p.on ? stage.h / 2 - hand.p.y : 0;
    cell = dt ? damp(cell, goal, 9, dt) : goal;
    stage.unit = cell;
    eu.set(
      0.13 - clamp(my / stage.h, -1, 1) * 0.16,
      -0.16 + clamp(mx / stage.w, -0.5, 0.5) * 0.5 + Math.sin(clock * 0.5) * 0.04,
      0,
    );
    stage.seat.setFromEuler(eu);
    stage.begin();
    const put = (l: Letter) => {
      if (dt) {
        l.x = damp(l.x, l.tx, 11, dt);
        l.y = damp(l.y, l.ty, 11, dt);
      } else {
        l.x = l.tx;
        l.y = l.ty;
      }
      l.dots.forEach(([dx, dy], i) => {
        const r = rnd(l.seed * 7 + i),
          age = dt ? clamp((clock - l.born - r * 0.16) / 0.5) : 1;
        if (age <= 0) return;
        // A block falls in from above and in front, turns and locks into its place.
        const e = 1 - (1 - age) ** 3,
          fall = 1 - e;
        let x = l.x + dx + (r - 0.5) * 9 * fall,
          y = l.y - dy + 15 * fall * (0.5 + r),
          z = 16 * fall * r;
        eu.set(4 * fall * (r - 0.3), 3.4 * fall * (0.6 - r), 0);
        q.setFromEuler(eu);
        let size = 0.95 * clamp(age * 3);
        if (l.gone) {
          const t = clock - l.gone - r * 0.12;
          if (t > 0) {
            x += (r - 0.5) * 12 * t;
            y -= 60 * t * t - 5 * t;
            z += 7 * t * (rnd(i + 3) - 0.3);
            eu.set(5 * t * r, 6 * t * (r - 0.5), 3 * t);
            q.setFromEuler(eu);
            size *= clamp(1.6 - t * 2.1);
          }
        }
        // The pointer presses letters in.
        if (hand.p.on) {
          const d = Math.hypot(x * cell - mx, y * cell - my) / (cell * 7);
          if (d < 1) z -= (1 - d) ** 2 * 5;
        }
        c.copy(paints[l.word % 3]);
        stage.add(x, y, z, q, size, size, size * 1.7, c);
      });
    };
    old = old.filter((l) => clock - l.gone < 1);
    old.forEach(put);
    letters.forEach(put);
    // The place where the next letter will stand
    const end = letters.at(-1);
    if (!still && clock % 1 < 0.6)
      stage.add(
        end ? end.x + step(end) + 0.4 : 0,
        (end ? end.y : 3) - 3,
        0,
        null,
        0.9,
        6.9,
        0.9,
        c.copy(paints[1]),
      );
    stage.end();
  }
  return {
    size(w, h, dpr) {
      stage.size(w, h, dpr);
      if (still && !shown) write(own() || IDEAS[0]);
      lay();
      cell = goal;
      for (const l of letters) {
        l.x = l.tx;
        l.y = l.ty;
      }
    },
    frame(dt) {
      clock += dt;
      if (!still) {
        // The visitor's words always come first.
        if (own() || document.activeElement === input) {
          write(own());
          typed = 0;
          back = false;
          next = clock + 0.8;
        } else idle();
      }
      draw(dt);
    },
    end() {
      hand.end();
      theme();
      stage.destroy();
    },
  };
};
export default make;
