"use client";
import { useCallback, useState } from "react";
import { ContactForm } from "@/components/ContactForm";
import { Sign } from "@/components/services/Sign";
import { serviceColors } from "@/content/service-colors";
import { services } from "@/content/services";

const SEATS = [
  { slug: "message", name: "Write to us", face: "#74182a", ink: "#e2eef7" },
  ...services.map((s) => ({
    slug: s.slug,
    name: s.name,
    face: serviceColors[s.slug][0],
    ink: serviceColors[s.slug][1],
  })),
];

/** The form, with a plate beside it that turns into the sign of the service you choose. */
export function WriteUs() {
  const [topic, setTopic] = useState("");
  const on = Math.max(
    0,
    SEATS.findIndex((s) => s.name === topic),
  );
  const pick = useCallback((t: string) => setTopic(t), []);
  return (
    <div className="wu">
      <div className="wu-stage" aria-hidden>
        {SEATS.map((s, i) => (
          <div
            key={s.slug}
            className="ns-plate"
            data-on={i === on}
            style={{ "--c": s.face, "--ci": s.ink } as React.CSSProperties}
          >
            <Sign slug={s.slug} />
            <p>{s.name}</p>
          </div>
        ))}
      </div>
      <div className="wu-form" id="form">
        <h2 id="wu" className="head" data-lines>
          Write to us
        </h2>
        <p className="lead">
          A few lines are enough. Asking is free, and you are not signing up for anything.
        </p>
        <ContactForm onTopic={pick} />
      </div>
    </div>
  );
}
