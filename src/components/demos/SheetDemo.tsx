"use client";
import Image from "next/image";
import { useState } from "react";

const head = ["Item", "Left", "Reorder?", "Who", "Note"];
/** The tired spreadsheet, with its mistakes on purpose. Invented data. */
const rows = [
  ["Oak board 27", "4", "YES", "Sam", "ordered??"],
  ["oak board 27mm", "11", "", "", "same as above?"],
  ["Wood glue", "11", "soon", "Dee", ""],
  ["Hinge soft close", "60?", "", "Sam", "count again"],
  ["Linen", "38 m", "no", "", "see other sheet"],
  ["Brass screw 40", "#REF!", "", "Dee", ""],
  ["Matt varnish", "27", "", "", "ask supplier"],
  ["Oak board 40", "", "yes", "Sam", "who took 6?"],
  ["Edge sample", "6", "", "", "OLD, do not use"],
];

/** Example only. The same stock, once in a tired spreadsheet and once in its own system. The cut can be moved. */
export function SheetDemo() {
  const [cut, setCut] = useState(46);
  return (
    <div className="sh">
      <div className="sh-frame slab" style={{ "--cut": cut } as React.CSSProperties}>
        <div className="sh-in">
          <Image
            src="/work/stokkline-1.webp"
            alt="Inventory system that shows what to reorder today"
            width={1600}
            height={1000}
            sizes="(min-width: 1080px) 1100px, 100vw"
            quality={84}
          />
          <div className="sh-old" aria-hidden>
            <p className="sh-tabs">
              <span>Stock_FINAL_v7</span>
              <span>copy of Stock</span>
              <span>Sheet3</span>
            </p>
            <table>
              <tbody>
                <tr>
                  {head.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
                {rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((c, k) => (
                      <td key={k} data-bad={/\?|#REF|OLD|YES|other/.test(c)}>
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <span className="sh-line" aria-hidden>
            <i />
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={cut}
            aria-label="Show the spreadsheet or the system"
            aria-valuetext={
              cut > 60 ? "Mostly the spreadsheet" : cut < 40 ? "Mostly the system" : "Half and half"
            }
            onChange={(e) => setCut(Number(e.target.value))}
          />
        </div>
      </div>
      <div className="dm-bar">
        <p className="small soft">Sample project. Drag the line across the screen.</p>
        <div className="switch" role="group" aria-label="View">
          <button type="button" aria-pressed={cut === 100} onClick={() => setCut(100)}>
            Spreadsheet
          </button>
          <button type="button" aria-pressed={cut === 0} onClick={() => setCut(0)}>
            System
          </button>
        </div>
      </div>
    </div>
  );
}
