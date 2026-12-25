import { SIGNS } from "@/three/signs";

/** Color name of each letter used in src/three/signs.ts. It becomes a class name. */
const NAME: Record<string, string> = {
  "#": "oxide",
  "-": "blue",
  o: "chalk",
  "=": "dark",
  "*": "signal",
  e: "blue",
};

/** The block sign of a service as a flat drawing, for devices and people that do not get the 3D one. */
export function Sign({ slug }: { slug: string }) {
  const s = SIGNS[slug],
    front = s.cells.filter((c) => c.z === 0),
    of = (list: typeof front, cut: (x: number, y: number) => string) =>
      list.map((c) => cut(c.x, c.y)).join("");
  return (
    <svg className="sg" viewBox={`-0.4 -0.4 ${s.w + 1.4} ${s.h + 1.4}`} aria-hidden>
      <path className="sg-side" d={of(front, (x, y) => `M${x} ${y}h.94l.6.6v.94h-.94l-.6-.6z`)} />
      {[...new Set(front.map((c) => NAME[c.c]))].map((n) => (
        <path
          key={n}
          className={`sg-${n}`}
          d={of(
            front.filter((c) => NAME[c.c] === n),
            (x, y) => `M${x} ${y}h.94v.94h-.94z`,
          )}
        />
      ))}
    </svg>
  );
}
