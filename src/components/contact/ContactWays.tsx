"use client";
import { site, whatsappLink } from "@/content/site";
import { openTalk, track } from "@/lib/ui";

const tel = (n: string) => `tel:${n.replace(/[^+\d]/g, "")}`;
/** Three ways to reach us, as three solid doors. */
export function ContactWays() {
  return (
    <ul className="cw">
      <li className="cw-0">
        <h3>WhatsApp</h3>
        <p>The quickest way to ask something. Your first line is already typed.</p>
        <ul>
          {site.phones.map((n) => (
            <li key={n}>
              <a
                href={whatsappLink(undefined, n)!}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Message ${n} on WhatsApp`}
                onClick={() => track("whatsapp_open", { topic: "contact" })}
              >
                {n}
              </a>
            </li>
          ))}
        </ul>
      </li>
      <li className="cw-1">
        <h3>Call</h3>
        <p>Ring either of us, or pick an hour below and we will confirm it by email.</p>
        <ul>
          {site.phones.map((n) => (
            <li key={n}>
              <a href={tel(n)} aria-label={`Call ${n}`} onClick={() => track("call_open")}>
                {n}
              </a>
            </li>
          ))}
          {site.bookingUrl && (
            <li>
              <a
                href={site.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track("call_open")}
              >
                Book a time
              </a>
            </li>
          )}
        </ul>
      </li>
      <li className="cw-2">
        <h3>Email</h3>
        <p>Good for longer briefs, links and files.</p>
        <ul>
          <li>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </li>
          <li>
            <button type="button" onClick={() => openTalk({ view: "form" })}>
              Use the form
            </button>
          </li>
        </ul>
      </li>
    </ul>
  );
}
