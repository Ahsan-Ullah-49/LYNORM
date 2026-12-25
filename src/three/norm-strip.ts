import moves from "./norm-moves.json";
import type { Mood, Norm, Place } from "./norm";

type Sheet = keyof typeof moves.sheets;
type Shot = { sheet: Sheet; at: number; ms: number };
/** What he does by himself at the wall. Each one may have several parts. */
const ACTS = [["look"], ["hat"], ["knock"], ["nap", "nap1"], ["slip"], ["point"]];

/**
 * Plays Norm's moves from sheets of pictures. It answers to the same calls as the 3D figure, for computers
 * without a graphics card. The first sheet is enough to start. The other two follow when the page is quiet.
 */
export async function createStrip(canvas: HTMLCanvasElement, onReady: () => void): Promise<Norm> {
  const { w, h, cols } = moves,
    ctx = canvas.getContext("2d")!,
    sheets: Partial<Record<Sheet, HTMLImageElement>> = {};
  const load = async (name: Sheet) => {
    if (sheets[name]) return;
    const img = new Image();
    img.src = `/norm/${name}.webp`;
    await img.decode();
    sheets[name] = img;
  };
  await load("base");
  canvas.width = w;
  canvas.height = h;

  let want: Place = "hide",
    at: Place = "hide",
    mood: Mood = "idle",
    /** A mood that goes on until another one comes */
    held: "think" | "listen" | null = null,
    queue: Shot[] = [],
    last = -1,
    quiet = 0,
    on = false,
    dead = false,
    timer: ReturnType<typeof setTimeout> | undefined;

  const clip = (sheet: Sheet, name: string): Shot[] => {
    const [from, n, ms] = (moves.sheets[sheet] as unknown as Record<string, number[]>)[name];
    return Array.from({ length: n }, (_, i) => ({ sheet, at: from + i, ms }));
  };
  const paint = (s: Shot) => {
    const img = sheets[s.sheet];
    if (!img) return;
    ctx.clearRect(0, 0, w, h);
    if (s.at >= 0)
      ctx.drawImage(img, (s.at % cols) * w, Math.floor(s.at / cols) * h, w, h, 0, 0, w, h);
  };
  const gone: Shot = { sheet: "base", at: -1, ms: 60 };
  /** Three waves, with the swing in the middle repeated */
  const wave = (sheet: Sheet, key: string) => [
    ...clip(sheet, `${key}Up`),
    ...clip(sheet, `${key}Sway`),
    ...clip(sheet, `${key}Sway`),
    ...clip(sheet, `${key}Down`),
  ];
  const calm = (sheet: Sheet, name: string) => {
    quiet++;
    return [
      ...clip(sheet, name),
      ...(sheet === "base" && name === "out" ? [] : clip(sheet, "blink")),
    ];
  };

  /** What comes when the last move has ended. */
  function next(): Shot[] {
    if (at !== want) {
      quiet = 0;
      const from = at;
      if (want === "seat" || from === "seat") {
        at = want === "seat" ? "seat" : "hide";
        held = null;
        return want === "seat" ? [] : [gone];
      }
      if (from === "hide") {
        at = "peek";
        return clip("base", "enter");
      }
      if (from === "peek") {
        at = want;
        return want === "out" ? clip("base", "step") : [...clip("base", "leave"), gone];
      }
      at = "peek";
      return clip("base", "back");
    }
    if (at === "hide") return [];
    if (at === "seat") {
      if (held && mood !== held) {
        const was = held;
        held = null;
        return clip("seat", `${was}Out`);
      }
      if (held) return clip("seat", held);
      if (mood === "think" || mood === "listen") {
        held = mood;
        return clip("seat", `${mood}In`);
      }
      if (mood === "wave" || mood === "talk") {
        const now = mood;
        mood = "idle";
        return now === "wave" ? wave("seat", "wave") : clip("seat", "talk");
      }
      if (quiet > 2) {
        quiet = 0;
        return clip("seat", "hat");
      }
      return calm("seat", "rest");
    }
    if (mood === "wave") {
      mood = "idle";
      quiet = 0;
      return wave("base", at === "out" ? "outWave" : "wave");
    }
    if (at === "out") return calm("base", "out");
    if (quiet > 0 && sheets.acts) {
      quiet = 0;
      last = (last + 1 + Math.floor(Math.random() * (ACTS.length - 1))) % ACTS.length;
      return ACTS[last].flatMap((n) => clip("acts", n));
    }
    return calm("base", "rest");
  }
  const step = () => {
    timer = undefined;
    if (!on || dead || document.hidden) return;
    // Until its sheet is here, his place in the panel keeps the still picture.
    if (at === "seat" && !sheets.seat && want === "seat") {
      timer = setTimeout(step, 120);
      return;
    }
    for (let i = 0; i < 3 && !queue.length; i++) queue = next();
    const s = queue.shift();
    if (s) paint(s);
    timer = setTimeout(step, s?.ms ?? 90);
  };
  /** Drops what he is doing and starts the next thing at once. */
  const now = () => {
    queue = [];
    if (timer) clearTimeout(timer);
    step();
  };
  const run = (v: boolean) => {
    on = v;
    if (v && !timer) step();
  };
  const seen = () => run(on);
  document.addEventListener("visibilitychange", seen);
  const still = new Image();
  still.src = "/norm/full.webp";
  const more = setTimeout(() => {
    if (!dead)
      load("acts")
        .then(() => load("seat"))
        .catch(() => {});
  }, 3500);
  onReady();
  return {
    mood: (m) => {
      if (m === mood) return;
      mood = m;
      if (at === "seat" && at === want) now();
    },
    look: () => {},
    act: () => {},
    blink: () => {},
    place: (p) => {
      if (p === want) return;
      want = p;
      mood = "idle";
      if (p === "seat" && !sheets.seat) {
        ctx.clearRect(0, 0, w, h);
        if (still.complete && still.naturalWidth) ctx.drawImage(still, 0, 0, w, h);
        load("seat").catch(() => {});
      }
      now();
    },
    run,
    step: () => {},
    destroy: () => {
      dead = true;
      if (timer) clearTimeout(timer);
      clearTimeout(more);
      document.removeEventListener("visibilitychange", seen);
    },
  };
}
