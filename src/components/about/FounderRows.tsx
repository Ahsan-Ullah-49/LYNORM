import Image from "next/image";
import { SellerBadge } from "@/components/ui/SellerBadge";
import type { Founder } from "@/content/about";

/**
 * The first design of the founder cards on the About page: one full screen each, the second climbs over
 * the first. Kept on purpose. `founderCards` in src/content/about.ts brings it back.
 */
export function FounderRows({ people }: { people: Founder[] }) {
  return (
    <>
      {people.map((f, i) => (
        <article key={f.name} className={`fo-one fo-${i}`} data-tone={i ? "wine" : "chalk"}>
          <div className="wrap">
            <div className="fo-pic slab">
              <Image
                src={f.photo}
                alt={`${f.name}, co-founder of LYNORM`}
                width={900}
                height={1125}
                sizes="(min-width: 900px) 40vw, 90vw"
                quality={90}
              />
            </div>
            <div className="fo-text">
              <p className="lead">{f.role}</p>
              <h3 className="fo-name" data-lines>
                {f.name}
              </h3>
              <p className="fo-say">{f.text}</p>
              <ul className="fo-tags">
                <li>{f.years} years of experience</li>
                {f.badge && (
                  <li>
                    <SellerBadge text={f.badge} profile={f.profile} />
                  </li>
                )}
              </ul>
            </div>
          </div>
        </article>
      ))}
    </>
  );
}
