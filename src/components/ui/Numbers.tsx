"use client";
import { site, whatsappLink } from "@/content/site";
import { track } from "@/lib/ui";

/** Both numbers, each with a chat and a call link. */
export function Numbers({ topic }: { topic?: string }) {
  return (
    <ul className="nums">
      {site.phones.map((n) => (
        <li key={n}>
          <b>{n}</b>
          <a
            className="link"
            href={whatsappLink(topic, n)!}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Message ${n} on WhatsApp`}
            onClick={() => track("whatsapp_open", { topic: topic || "" })}
          >
            WhatsApp
          </a>
          <a
            className="link"
            href={`tel:${n.replace(/[^+\d]/g, "")}`}
            aria-label={`Call ${n}`}
            onClick={() => track("call_open")}
          >
            Call
          </a>
        </li>
      ))}
    </ul>
  );
}
