/** Small in-memory limit. Enough for one server. Use a shared store if the site ever runs on several. */
const hits = new Map<string, { at: number[]; keep: number }>();
let timer: ReturnType<typeof setTimeout> | undefined;

/** Each key is judged by its own window, so a short one never clears a daily total. */
export function sweep(now = Date.now()) {
  for (const [k, v] of hits) if (!v.at.some((t) => now - t < v.keep)) hits.delete(k);
}
/** Clears old entries every five minutes. It never keeps the server running by itself. */
const later = () => {
  timer = setTimeout(() => {
    sweep();
    timer = undefined;
    if (hits.size) later();
  }, 300_000);
  timer.unref?.();
};

/** Keys: "v:" and "n:" belong to one visitor, everything else is a total for the whole site. */
export function allow(key: string, max: number, windowMs: number, now = Date.now()) {
  const recent = (hits.get(key)?.at || []).filter((t) => now - t < windowMs);
  const ok = recent.length < max;
  if (ok) recent.push(now);
  if (recent.length) hits.set(key, { at: recent, keep: windowMs });
  if (hits.size > 5000) sweep(now);
  // Too many different visitors at once: forget them, but never the totals.
  if (hits.size > 20000) for (const k of hits.keys()) if (/^[vn]:/.test(k)) hits.delete(k);
  if (!timer) later();
  return ok;
}
