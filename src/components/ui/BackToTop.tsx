"use client";
import { scrollToY } from "@/lib/ui";
import { Roll } from "./Roll";

/** Scrolls up and moves the keyboard focus to the logo. */
export function BackToTop() {
  return (
    <button
      type="button"
      className="btn btn-sm to-top"
      onClick={() => {
        scrollToY(0);
        document.querySelector<HTMLElement>(".head-logo")?.focus({ preventScroll: true });
      }}
    >
      <Roll>Back to top</Roll>
      <svg viewBox="0 0 22 22" aria-hidden>
        <path d="M3 17h16L11 4z" fill="currentColor" />
      </svg>
    </button>
  );
}
