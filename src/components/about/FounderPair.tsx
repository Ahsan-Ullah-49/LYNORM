import Image from "next/image";
import { SellerBadge } from "@/components/ui/SellerBadge";
import type { Founder } from "@/content/about";

/**
 * The two founders as one piece. Each photo gives up a corner at 45 degrees, and the two corners meet as
 * one triangle, the one in the mark. It opens while the pair scrolls in.
 */
export function FounderPair({ people }: { people: Founder[] }) {
  return (
    <div className="fp" data-scrub="enter">
      {people.map((f, i) => {
        const [first, last] = f.name.split(" ");
        return (
          <article key={f.name} className={`fp-one fp-${i}`} data-tone={i ? "lacquer" : "chalk"}>
            <div className="fp-top">
              <Image
                src={f.photo}
                alt={`${f.name}, co-founder of LYNORM`}
                width={900}
                height={1125}
                sizes="(min-width: 700px) 50vw, 100vw"
                quality={90}
              />
              <p className="fp-years">
                <strong>{f.years}</strong> years of experience
              </p>
            </div>
            <div className="fp-text">
              <h3 className="fp-name" data-lines>
                <span>{first}</span> <span>{last}</span>
              </h3>
              <div className="fp-more">
                <p className="fp-role">{f.role}</p>
                <p>{f.text}</p>
                {f.badge && (
                  <p className="fp-badge">
                    <SellerBadge text={f.badge} profile={f.profile} />
                  </p>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
