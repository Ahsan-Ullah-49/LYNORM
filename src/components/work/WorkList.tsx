"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { byCategory, categories } from "@/content/projects";
import { ProjectCard } from "./ProjectCard";

/** Two columns that keep every project in its own shape. */
function List({ type }: { type?: string }) {
  const on = categories.find((c) => c.id === type)?.id;
  const list = byCategory(on);
  const cols: (typeof list)[] = [[], []];
  const h = [0, 0.35];
  list.forEach((p) => {
    const k = h[0] <= h[1] ? 0 : 1;
    cols[k].push(p);
    h[k] += p.cover.h / p.cover.w + 0.28;
  });
  return (
    <>
      <nav className="filter" aria-label="Type of work">
        <Link href="/work" scroll={false} data-plain aria-current={!on}>
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/work?type=${c.id}`}
            scroll={false}
            data-plain
            aria-current={on === c.id}
          >
            {c.name}
          </Link>
        ))}
      </nav>
      <p className="vh" role="status">
        {list.length} projects
      </p>
      <div className="cols" key={on || "all"}>
        {cols.map((c, i) => (
          <div key={i}>
            {c.map((p, k) => (
              <ProjectCard key={p.slug} p={p} eager={k === 0} />
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

/** The list with the filter from the address, for example /work?type=video. */
export function WorkList() {
  return <List type={useSearchParams().get("type") || undefined} />;
}
/** Every project. Shown until the browser has read the address. */
export function AllWork() {
  return <List />;
}
