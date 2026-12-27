/** What the contact panel should open with. */
export type TalkDetail = {
  topic?: string;
  view?: "choose" | "form" | "call";
  /** First words of the message */ note?: string;
};

/** Opens the contact panel from anywhere on the site. */
export function openTalk(detail: TalkDetail = {}) {
  window.dispatchEvent(new CustomEvent<TalkDetail>("lynorm:talk", { detail }));
}
/** True only while the visitor's answer to the cookie question is Yes. */
let allowed = false;
/** Only the cookie bar calls this. track() sends nothing while the answer is not Yes, also when the question is opened again. */
export function allowTracking(yes: boolean) {
  allowed = yes;
}
/** Returns true when analytics is on and took the event, so a one-time event can try again after consent. */
export function track(name: string, data: Record<string, string> = {}): boolean {
  if (!allowed) return false;
  const w = window as unknown as {
    gtag?: (...a: unknown[]) => void;
    fbq?: (...a: unknown[]) => void;
  };
  w.gtag?.("event", name, data);
  if (name === "lead_sent") w.fbq?.("track", "Lead");
  if (name === "whatsapp_open" || name === "call_open") w.fbq?.("track", "Contact");
  return Boolean(w.gtag);
}
/**
 * Tells when the fixed parts of the page should step aside: true while the visitor scrolls down,
 * false on the way up and as soon as the page stands still. Returns a function that ends it.
 */
export function watchTravel(tell: (away: boolean) => void) {
  if (prefersStill()) return () => {};
  let last = window.scrollY,
    rest: ReturnType<typeof setTimeout>;
  const onScroll = () => {
    const y = window.scrollY;
    clearTimeout(rest);
    rest = setTimeout(() => tell(false), 240);
    if (Math.abs(y - last) < 5) return;
    tell(y > last && y > 80);
    last = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    clearTimeout(rest);
    window.removeEventListener("scroll", onScroll);
  };
}
/** Pause and resume smooth scrolling while a panel is open. */
export function lockScroll(lock: boolean) {
  window.dispatchEvent(new CustomEvent("lynorm:lock", { detail: lock }));
  document.documentElement.style.overflow = lock ? "hidden" : "";
}
/** Scroll to a height on the page, smoothly where that is on. */
export function scrollToY(y: number) {
  if (document.documentElement.dataset.smooth)
    window.dispatchEvent(new CustomEvent("lynorm:to", { detail: { y } }));
  else window.scrollTo({ top: y });
}
/** True when the visitor's device asks for less motion. */
export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Runs a silent film only while it is seen, and fetches it before it is reached. `margin` is how far ahead.
 * Returns the function that stops watching.
 */
export function playSeen(
  v: HTMLVideoElement,
  margin: string,
  threshold: number,
  seen?: (now: boolean) => void,
) {
  if (prefersStill()) return () => {};
  const near = new IntersectionObserver(
    (l) => {
      if (!l[l.length - 1].isIntersecting) return;
      near.disconnect();
      v.preload = "auto";
      // A jump down the page can ask it to play first. Loading again would stop it for good.
      if (v.paused) v.load();
    },
    { rootMargin: margin },
  );
  const on = new IntersectionObserver(
    (l) => {
      const now = l[l.length - 1].isIntersecting;
      seen?.(now);
      if (now) v.play().catch(() => {});
      else v.pause();
    },
    { threshold },
  );
  near.observe(v);
  on.observe(v);
  return () => {
    near.disconnect();
    on.disconnect();
  };
}
