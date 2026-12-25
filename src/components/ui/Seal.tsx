/** Checked mark: three squares turned by 30 degrees, and a check made from the brand's 45 degree corner. */
export function Seal({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`seal ${className}`} aria-hidden>
      <g className="seal-star" fill="var(--seal, #1f6fa8)">
        {[0, 30, 60].map((r) => (
          <rect
            key={r}
            x="9"
            y="9"
            width="30"
            height="30"
            rx="2.5"
            transform={`rotate(${r} 24 24)`}
          />
        ))}
      </g>
      <path
        className="seal-check"
        d="M15.5 24.5l6 6 11.5-12"
        fill="none"
        stroke="#fff"
        strokeWidth="4.4"
        pathLength="1"
      />
    </svg>
  );
}
