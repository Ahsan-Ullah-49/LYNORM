/** A question mark with the 45 degree cuts of the logo. Slices behind the front give it a real body. */
const Shape = () => (
  <svg viewBox="0 0 100 140">
    <path d="M0 26L26 0h48l26 26v26L68 84v16H38V72l32-32v-6l-7-7H37l-8 8v10H0z" />
    <path className="ask-dot" d="M38 110h30v20l-10 10H38z" />
  </svg>
);

/** Turns slowly from side to side and leans towards the pointer. */
export function AskMark() {
  return (
    <div className="ask-mark" data-tilt aria-hidden>
      <div className="ask-turn">
        {Array.from({ length: 13 }, (_, k) => (
          <span key={k} style={{ "--k": 12 - k } as React.CSSProperties}>
            <Shape />
          </span>
        ))}
      </div>
    </div>
  );
}
