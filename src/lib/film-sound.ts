/**
 * Sound of a clip. It is taken from the video file itself, or from a separate file when one is given.
 * Browsers keep a page silent until the visitor clicks, taps or presses a key once. Until then the sound waits.
 */
export type FilmSound = {
  play: () => void;
  stop: () => void;
  open: (raw: number) => void;
  level: () => number;
  close: () => void;
};

/**
 * Path of the sound: source, filter (dull or clear), loudness, fade in and out, speakers.
 * A second branch measures the loudness, so the blocks under the clip can move with it.
 */
export async function createFilmSound(
  v: HTMLVideoElement,
  file: string | undefined,
  ctx: AudioContext,
): Promise<FilmSound> {
  const filter = new BiquadFilterNode(ctx, { type: "lowpass", frequency: 9000 }),
    side = new GainNode(ctx, { gain: 0.5 }),
    fade = new GainNode(ctx, { gain: 0 });
  const ear = new AnalyserNode(ctx, { fftSize: 256 }),
    bins = new Uint8Array(ear.fftSize);
  filter.connect(side).connect(fade).connect(ctx.destination);
  side.connect(ear);
  let node: AudioBufferSourceNode | undefined,
    buf: AudioBuffer | undefined,
    on = false,
    timer = 0;
  if (file) buf = await ctx.decodeAudioData(await (await fetch(file)).arrayBuffer());
  else ctx.createMediaElementSource(v).connect(filter);
  const cut = () => {
    node?.stop();
    node = undefined;
    if (!file) v.muted = true;
  };
  return {
    play() {
      clearTimeout(timer);
      if (buf) {
        node?.stop();
        node = new AudioBufferSourceNode(ctx, { buffer: buf, loop: true });
        node.connect(filter);
        node.start(0, v.currentTime % buf.duration);
      } else v.muted = false;
      on = true;
      fade.gain.setTargetAtTime(1, ctx.currentTime, 0.35);
    },
    stop() {
      if (!on) return;
      on = false;
      fade.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
      timer = window.setTimeout(cut, 500);
    },
    // The raw side sounds like a raw file: dull and quiet. Moving the edge opens it up.
    open(raw) {
      const o = 1 - raw;
      filter.frequency.setTargetAtTime(320 + o * o * 12000, ctx.currentTime, 0.08);
      side.gain.setTargetAtTime(0.16 + o * 0.5, ctx.currentTime, 0.08);
    },
    level() {
      ear.getByteTimeDomainData(bins);
      let sum = 0;
      for (const b of bins) sum += (b - 128) ** 2;
      return on ? Math.min(1, Math.sqrt(sum / bins.length) / 26) : 0;
    },
    close() {
      clearTimeout(timer);
      node?.stop();
      ctx.close();
    },
  };
}
