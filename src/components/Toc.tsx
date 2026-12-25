"use client";
import { useEffect, useState } from "react";

/** The headings of a long page, with a marker on the one being read. */
export function Toc() {
  const [list, setList] = useState<{ id: string; text: string }[]>([]);
  const [on, setOn] = useState("");
  useEffect(() => {
    const heads = [...document.querySelectorAll<HTMLElement>(".prose h2")];
    heads.forEach((h) => {
      h.id ||= (h.textContent || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read from the finished page
    setList(heads.map((h) => ({ id: h.id, text: h.textContent || "" })));
    const look = () => {
      const past = heads.filter((h) => h.getBoundingClientRect().top < window.innerHeight * 0.4);
      setOn((past.at(-1) || heads[0])?.id || "");
    };
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, []);
  return (
    <nav className="toc" aria-label="On this page">
      <ol>
        {list.map((x) => (
          <li key={x.id}>
            <a href={`#${x.id}`} aria-current={x.id === on ? "true" : undefined}>
              {x.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
