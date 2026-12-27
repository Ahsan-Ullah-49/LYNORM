import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/projects";
import { serviceColors } from "@/content/service-colors";

/** The corner opens along 45 degrees on hover and focus. */
export function ProjectCard({
  p,
  sizes = "(min-width: 900px) 50vw, 100vw",
  eager,
  className = "",
}: {
  p: Project;
  sizes?: string;
  eager?: boolean;
  className?: string;
}) {
  return (
    <article className={`pj ${className}`}>
      <Link href={`/work/${p.slug}`} className="pj-link" data-label="View">
        <div className="pj-top">
          {(p.sample || p.concept) && (
            <span className="pj-tag">{p.sample ? "Sample project" : "Concept"}</span>
          )}
          <div
            className="pj-pic"
            data-cut
            // The cut is set by the page before this list is ready on the Work page.
            suppressHydrationWarning
            style={
              {
                aspectRatio: `${p.cover.w} / ${p.cover.h}`,
                "--c": serviceColors[p.service][0],
              } as React.CSSProperties
            }
          >
            <Image
              src={p.cover.src}
              alt={p.cover.alt}
              fill
              sizes={sizes}
              quality={82}
              priority={eager}
            />
          </div>
        </div>
        <div className="pj-text">
          <h3 className="sub">{p.name}</h3>
          <p className="soft">{p.type}</p>
        </div>
        <p className="pj-line">{p.line}</p>
      </Link>
      {p.live && (
        <a className="link pj-live" href={p.live} target="_blank" rel="noopener noreferrer">
          {p.concept ? "Open the redesign" : "Open the website"}
        </a>
      )}
    </article>
  );
}
