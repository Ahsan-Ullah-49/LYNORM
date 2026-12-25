"use client";
import { useEffect, useState } from "react";
import { openTalk } from "@/lib/ui";

/** A visitor can pick any of the next seven days, starting tomorrow. */
const WEEK = [0, 1, 2, 3, 4, 5, 6];
/** Hours a visitor can pick, in their own time zone. */
const HOURS = Array.from({ length: 15 }, (_, i) => i + 8);
const clock = (h: number) => `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`;
const day = (d: Date) => new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(d);
const date = (d: Date) =>
  new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric" }).format(d);

const short = (d: Date) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(d);

/** Pick a day and an hour in your own time. It fills in the first line of a call request; nothing is booked until we confirm. */
export function CallTime() {
  const [days, setDays] = useState<Date[]>([]);
  const [zone, setZone] = useState("");
  const [d, setD] = useState(0);
  const [h, setH] = useState(16);
  useEffect(() => {
    const now = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the visitor's own clock exists only in the browser
    setDays(WEEK.map((n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n + 1)));
    setZone(Intl.DateTimeFormat().resolvedOptions().timeZone?.replace(/_/g, " ") || "");
  }, []);
  const pick = days[d],
    words = pick ? `${day(pick)} at ${clock(h)}` : "";
  const ask = () =>
    openTalk({
      view: "call",
      note: pick
        ? `Call request: ${day(pick)}, ${date(pick)} at ${clock(h)}${zone ? ` (${zone} time)` : ""}.`
        : undefined,
    });
  return (
    <div className="ct-call">
      <div className="ct-days" role="group" aria-label="Day">
        {(days.length ? days : WEEK).map((x, i) => (
          <button key={i} type="button" aria-pressed={i === d} onClick={() => setD(i)}>
            {x instanceof Date ? (
              <>
                <b>
                  {day(x).slice(0, 3)}
                  <i>{day(x).slice(3)}</i>
                </b>
                <span>{short(x)}</span>
              </>
            ) : (
              <b>&nbsp;</b>
            )}
          </button>
        ))}
      </div>
      <div className="ct-hours" role="group" aria-label="Hour, in your own time">
        {HOURS.map((x) => (
          <button
            key={x}
            type="button"
            aria-pressed={x === h}
            aria-label={clock(x)}
            style={
              { "--a": Math.max(0, 1 - Math.abs(x - h) / 3.2).toFixed(3) } as React.CSSProperties
            }
            onClick={() => setH(x)}
          >
            <i />
            <span>
              {x % 12 || 12}
              <small>{x < 12 ? "am" : "pm"}</small>
            </span>
          </button>
        ))}
      </div>
      <div className="ct-ask">
        <p className="lead" role="status">
          {words}
          {zone && <span> in your time, {zone}</span>}
        </p>
        <button type="button" className="btn btn-main" onClick={ask}>
          {words ? `Ask for ${words}` : "Ask for a call"}
        </button>
      </div>
    </div>
  );
}
