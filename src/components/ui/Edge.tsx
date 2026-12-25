/** The next section arrives as a row of blocks of different heights and sets into a straight line. */
const heights = [0.5, 0.9, 0.35, 1, 0.62, 0.28, 0.8, 0.45, 0.95, 0.3, 0.7, 0.55];
export function Edge() {
  return (
    <div className="edge" data-scrub="enter" aria-hidden>
      {heights.map((h, i) => (
        <i key={i} style={{ "--h": h } as React.CSSProperties} />
      ))}
    </div>
  );
}
