import { level, record } from "@/content/about";
import { Count } from "./Count";
import { Seal } from "./Seal";

/** The founders' numbers, on three solid plates. */
export function Record() {
  return (
    <div className="rec">
      <ul className="rec-plates">
        {record.map((r, i) => (
          <li key={r.label} className={`slab rec-${i}`} data-tilt>
            {i === 0 && <p className="rec-title">Our founders&apos; record, before LYNORM</p>}
            <strong>
              <Count to={r.to} />
            </strong>
            <span>{r.label}</span>
          </li>
        ))}
        <li className="slab rec-2" data-tilt>
          <Seal />
          <strong>{level.title}</strong>
          <span>
            <a className="rec-link" href={level.profile} target="_blank" rel="noopener noreferrer">
              {level.text}
            </a>
          </span>
        </li>
      </ul>
    </div>
  );
}
