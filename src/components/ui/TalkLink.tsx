"use client";
import { openTalk, type TalkDetail } from "@/lib/ui";
import { Roll } from "./Roll";

/** Opens the contact panel. Without JavaScript it is a normal link to the contact page. */
export function TalkLink({
  children = "Let's talk",
  className = "btn btn-main",
  plain,
  ...detail
}: { children?: string; className?: string; plain?: boolean } & TalkDetail) {
  return (
    <a
      href="/contact"
      data-talk
      className={className}
      aria-haspopup="dialog"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        openTalk(detail);
      }}
    >
      {plain ? children : <Roll>{children}</Roll>}
    </a>
  );
}
