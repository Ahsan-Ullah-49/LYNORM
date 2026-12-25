"use client";
import { useState } from "react";
import type { SubService } from "@/content/services";

/** The parts of one service. Touch a name and its line appears under the list. */
export function SubPicker({ subs, label }: { subs: SubService[]; label: string }) {
  const [on, setOn] = useState(0);
  return (
    <div className="sx-subs">
      <ul aria-label={label}>
        {subs.map((s, i) => (
          <li key={s.name}>
            <button
              type="button"
              aria-pressed={i === on}
              onClick={() => setOn(i)}
              onPointerMove={(e) => {
                if (i !== on && e.pointerType === "mouse" && (e.movementX || e.movementY)) setOn(i);
              }}
            >
              {s.name}
            </button>
          </li>
        ))}
      </ul>
      {/* Every line is in the page and holds its place, so the scene never changes height. */}
      <div className="sx-say" aria-live="polite">
        {subs.map((s, i) => (
          <p key={s.name} data-on={i === on} aria-hidden={i !== on}>
            {s.text}
          </p>
        ))}
      </div>
    </div>
  );
}
