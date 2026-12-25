"use client";
import { useEffect, useState } from "react";

/**
 * Switches between the dark and the light theme and remembers the choice.
 * The "lynorm:theme" event tells the 3D scene and the other switch.
 */
export function ThemeToggle({ withText }: { withText?: boolean }) {
  const [light, setLight] = useState<boolean | null>(null);
  useEffect(() => {
    const read = () => setLight(document.documentElement.dataset.theme === "light");
    read();
    window.addEventListener("lynorm:theme", read);
    return () => window.removeEventListener("lynorm:theme", read);
  }, []);
  const flip = () => {
    const next = document.documentElement.dataset.theme === "light" ? "story" : "light";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("lynorm-theme", next);
    } catch {}
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", next === "light" ? "#e6ebec" : "#3b0a16");
    window.dispatchEvent(new Event("lynorm:theme"));
  };
  return (
    <button
      type="button"
      className={withText ? "theme-toggle has-text" : "theme-toggle icon-btn"}
      onClick={flip}
      aria-pressed={light ?? false}
      aria-label="Light theme"
    >
      <svg viewBox="0 0 22 22" aria-hidden>
        <rect
          x="1"
          y="1"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path className="tt-half" d="M21 1v20H1z" fill="currentColor" />
      </svg>
      {withText && <span aria-hidden>{light ? "Dark version" : "Light version"}</span>}
    </button>
  );
}
