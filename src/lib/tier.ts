/** How 3D is drawn: with a graphics card, lighter for phones, or as plain shapes without one. */
export type Tier = "full" | "phone" | "soft";
let known: Tier | undefined;

/** Picks the renderer for this device. null means a still picture, for people who ask for less. */
export function pickTier(): Tier | null {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  // For testing: localStorage "lynorm-tier" = full, phone, soft or off
  try {
    const t = localStorage.getItem("lynorm-tier");
    if (t === "off") return null;
    if (t === "full" || t === "phone" || t === "soft") return t;
  } catch {}
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  if (nav.connection?.saveData) return null;
  if (known) return known;
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return (known = "soft");
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  if (/swiftshader|llvmpipe|basic render|software/i.test(name)) return (known = "soft");
  const light =
    window.innerWidth < 760 ||
    matchMedia("(pointer: coarse)").matches ||
    (nav.deviceMemory || 8) < 4;
  return (known = light ? "phone" : "full");
}
