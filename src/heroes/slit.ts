import { clamp, damp, mix, pointer, rnd, type Make } from "./play";

/**
 * Video editing: one clip, cut into upright slices. Each slice shows another moment. They come together
 * where the pointer is, and a press cuts them loose. The clip is read once and then kept as pictures, so
 * no video runs behind the page.
 */
const make: Make = ({ canvas, box, tier, still }) => {
  const x = canvas.getContext("2d", { willReadFrequently: tier === "soft" })!,
    small = tier !== "full",
    FRAMES = small ? 34 : 48,
    FW = small ? 640 : 960,
    video = document.createElement("video"),
    first = new Image();
  const reel: HTMLCanvasElement[] = [];
  let w = 1,
    h = 1,
    dpr = 1,
    n = 0,
    fw = FW,
    fh = 0,
    clock = 0,
    play = 0,
    dead = false,
    cut = 0;
  /** For each slice how many pictures it is off, and how far it has slipped down */
  let off: number[] = [],
    slip: number[] = [],
    fall: number[] = [];
  const src = "/video/cup";
  first.src = `${src}.webp`;
  first.onload = () => still && draw();
  const ready = () => reel.length === FRAMES;

  // Reads the clip once from the start, evenly over its length.
  const take = () => {
    if (dead || ready()) return;
    const at = (reel.length / FRAMES) * (video.duration || 1);
    if (video.currentTime >= at) {
      const c = document.createElement("canvas");
      fw = FW;
      fh = Math.round((FW * video.videoHeight) / video.videoWidth);
      c.width = fw;
      c.height = fh;
      c.getContext("2d", { willReadFrequently: tier === "soft" })!.drawImage(video, 0, 0, fw, fh);
      reel.push(c);
      if (ready()) {
        video.pause();
        video.removeAttribute("src");
        video.load();
        return;
      }
    }
    video.requestVideoFrameCallback?.(take);
  };
  if (!still) {
    video.muted = true;
    video.playsInline = true;
    video.src = `${src}.mp4`;
    video.playbackRate = 1.5;
    video.requestVideoFrameCallback?.(take);
    video.play().catch(() => {});
  }
  const hand = pointer(box, canvas, (px) => {
    cut = 1;
    for (let i = 0; i < n; i++) {
      const d = Math.abs((i + 0.5) / n - px / w);
      fall[i] += (rnd(i + clock) - 0.5) * 2600 * Math.exp(-d * 3.4);
      off[i] += (rnd(i * 3 + clock) - 0.5) * FRAMES * 0.9 * Math.exp(-d * 2.4);
    }
  });

  /** Draws a slice of a picture the way "cover" would lay it out. */
  const slice = (img: CanvasImageSource, iw: number, ih: number, i: number, y: number) => {
    const k = Math.max(w / iw, h / ih),
      left = (iw - w / k) / 2,
      top = (ih - h / k) / 2,
      a = Math.round((i / n) * w * dpr) / dpr,
      b = Math.round(((i + 1) / n) * w * dpr) / dpr;
    x.drawImage(img, left + a / k, top, (b - a) / k, h / k, a, y, b - a, h);
  };
  function draw() {
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!reel.length) {
      if (first.complete && first.naturalWidth)
        for (let i = 0; i < n; i++)
          slice(first, first.naturalWidth, first.naturalHeight, i, still ? 0 : slip[i]);
      return;
    }
    if (cut > 0.01) x.clearRect(0, 0, w, h);
    const len = reel.length;
    for (let i = 0; i < n; i++) {
      // Back and forth, so the end of the clip never jumps to its start.
      const at = play + off[i],
        two = len * 2 - 2 || 1,
        m = ((Math.round(at) % two) + two) % two;
      slice(reel[m < len ? m : two - m], fw, fh, i, Math.round(slip[i]));
    }
    // Where each slice is in the clip: one mark per slice on the ruler at the lower edge
    x.fillStyle = "rgb(28 3 8 / 0.82)";
    x.fillRect(0, h - 18, w, 18);
    x.fillStyle = "#cfe3f2";
    for (let i = 0; i < n; i++) x.fillRect(((i + 0.5) / n) * w, h - 7, 1, 4);
    x.fillStyle = "#f24424";
    for (let i = 0; i < n; i++) {
      const s = clamp(Math.abs(off[i]) / (len * 0.5));
      x.fillRect((i / n) * w + 1, h - 15, Math.max(2, (w / n - 2) * (1 - s)), 5);
    }
  }
  return {
    size(nw, nh, nd) {
      w = nw;
      h = nh;
      dpr = Math.min(nd, small ? 1.5 : 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const want = clamp(Math.round(w / 26), 16, 64);
      if (want !== n) {
        n = want;
        off = Array(n).fill(0);
        slip = Array(n).fill(0);
        fall = Array(n).fill(0);
      }
    },
    frame(dt) {
      clock += dt;
      play += dt * 11;
      cut = damp(cut, 0, 0.9, dt);
      const p = hand.p,
        at = p.on ? p.x / w : 0.5 + Math.sin(clock * 0.42) * 0.42,
        wide = p.on ? 0.17 : 0.1;
      for (let i = 0; i < n; i++) {
        const c = (i + 0.5) / n,
          d = Math.abs(c - at),
          // Close to the pointer the slices agree on one moment. Further away they drift apart.
          loose = clamp((d - wide) / 0.4),
          wave =
            Math.sin(c * 7.5 + clock * 0.55) * 0.62 + Math.sin(c * 17 - clock * 0.8 + 1.3) * 0.38;
        off[i] = damp(off[i], wave * loose * reel.length * 0.62, 4.2, dt);
        fall[i] += (-slip[i] * 60 - fall[i] * 9) * dt;
        slip[i] += fall[i] * dt;
        slip[i] = mix(slip[i], clamp(slip[i], -h * 0.4, h * 0.4), 1);
      }
      draw();
    },
    end() {
      dead = true;
      hand.end();
      video.pause();
      video.removeAttribute("src");
      video.load();
      reel.length = 0;
    },
  };
};
export default make;
