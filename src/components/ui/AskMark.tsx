import { ASK } from "@/lib/shapes";
import { Prop } from "./Prop";

/** A question mark made of blocks. The 3D scene takes this place when it runs. */
export function AskMark() {
  return (
    <Prop kind="ask" className="ask-mark">
      <svg viewBox="0 0 70 100">
        {ASK.flatMap((l, y) =>
          [...l].map(
            (v, x) =>
              v === "x" && (
                <rect
                  key={`${x}-${y}`}
                  x={x * 10}
                  y={y * 10}
                  width="9.6"
                  height="9.6"
                  fill={y > 6 ? "#f24424" : (x + y) % 2 ? "#74182a" : "#5f1323"}
                />
              ),
          ),
        )}
      </svg>
    </Prop>
  );
}
