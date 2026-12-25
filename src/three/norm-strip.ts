import moves from "./norm-moves.json";
import type { Norm, Place } from "./norm";

/** Names of the moves in the sheet. */
type Clip = keyof typeof moves.clips;
/** Pictures per second. */
const FPS = 20;
/** Plays Norm's moves from one sheet of pictures. It answers to the same calls as the 3D figure, for computers without a graphics card. */
export async function createStrip(canvas: HTMLCanvasElement, onReady: () => void): Promise<Norm> {
  const img = new Image();
  img.src = "/norm/moves.webp";
  await img.decode();
  const ctx = canvas.getContext("2d")!;
  canvas.width = moves.w;
  canvas.height = moves.h;
  const list = (c: Clip) => {
    const [from, n] = moves.clips[c] as [number, number];
    return Array.from({ length: n }, (_, i) => from + i);
  };
  const back = (c: Clip) => list(c).reverse();
  const quick = (l: number[]) => l.filter((_, i) => i % 2 === 0);
  let want: Place = "hide",
    at: "hide" | "peek" | "peekWave" | "out" | "outWave" = "hide",
    queue: number[] = [],
    waves = 0,
    shown = -2,
    on = false,
    timer: ReturnType<typeof setInterval> | undefined;
  const paint = (f: number) => {
    if (f === shown) return;
    shown = f;
    ctx.clearRect(0, 0, moves.w, moves.h);
    if (f >= 0)
      ctx.drawImage(
        img,
        (f % moves.cols) * moves.w,
        Math.floor(f / moves.cols) * moves.h,
        moves.w,
        moves.h,
        0,
        0,
        moves.w,
        moves.h,
      );
  };
  const next = () => {
    if (at === "hide") {
      if (want === "peek" || want === "out") {
        queue = list("enter");
        at = "peek";
      }
      return;
    }
    if (at === "peek") {
      if (want === "hide" || want === "seat") {
        queue = [...quick(back("enter")), -1];
        at = "hide";
      } else if (want === "out") {
        queue = list("step");
        at = "out";
      } else if (waves > 0) {
        queue = list("rise");
        at = "peekWave";
      } else queue = list("peek");
      return;
    }
    if (at === "out") {
      if (want !== "out") {
        queue = quick(back("step"));
        at = "peek";
      } else if (waves > 0) {
        queue = list("outRise");
        at = "outWave";
      } else queue = list("out");
      return;
    }
    const outside = at === "outWave";
    if (waves > 0 && want === (outside ? "out" : "peek")) {
      waves--;
      queue = list(outside ? "outSway" : "sway");
    } else {
      waves = 0;
      queue = quick(back(outside ? "outRise" : "rise"));
      at = outside ? "out" : "peek";
    }
  };
  const tick = () => {
    if (!queue.length) next();
    if (queue.length) paint(queue.shift()!);
  };
  const run = (v: boolean) => {
    on = v;
    const go = v && !document.hidden;
    if (go && !timer) timer = setInterval(tick, 1000 / FPS);
    if (!go && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
  const seen = () => run(on);
  document.addEventListener("visibilitychange", seen);
  onReady();
  return {
    mood: (m) => {
      if (m === "wave") waves = 3;
    },
    look: () => {},
    // Leaving never waits for the end of a wave.
    place: (p) => {
      if (p === want) return;
      want = p;
      if (at === "peekWave" || at === "outWave") queue = [];
      if (p === "hide") waves = 0;
    },
    run,
    step: () => {},
    destroy: () => {
      run(false);
      document.removeEventListener("visibilitychange", seen);
    },
  };
}
