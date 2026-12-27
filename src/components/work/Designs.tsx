import Image from "next/image";
import Link from "next/link";
import type { Design } from "@/content/designs";

/** Single designs in one row of equal height, each in its own shape. `link` opens the service behind each one. */
export function Designs({ items, link = false }: { items: Design[]; link?: boolean }) {
  return (
    <ul className="designs">
      {items.map((d) => {
        const body = (
          <>
            <span className="designs-pic" data-cut={link ? undefined : ""}>
              <Image
                src={`/design/${d.file}.webp`}
                alt={d.alt}
                width={d.w}
                height={d.h}
                sizes="(min-width: 900px) 34vw, 100vw"
                quality={82}
              />
            </span>
            <h3>{d.name}</h3>
            <p className="soft">
              {d.kind}, {d.client ? `made for ${d.client}` : "our own sample"}
            </p>
          </>
        );
        return (
          <li key={d.file} style={{ "--r": d.w / d.h } as React.CSSProperties}>
            {link ? (
              <Link href={`/services/${d.service}`} data-label="View" data-tilt>
                {body}
              </Link>
            ) : (
              body
            )}
          </li>
        );
      })}
    </ul>
  );
}
