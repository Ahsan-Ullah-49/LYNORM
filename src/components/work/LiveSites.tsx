import { Laptop, Phone } from "@/components/ui/Device";
import { liveSites } from "@/content/site";

/** Websites we built. Scrolling the page opens the computer and then scrolls the site inside it. */
export function LiveSites() {
  return (
    <div className="ls">
      {liveSites.map((s, i) => (
        <article key={s.key} id={s.key} className={`ls-one ls-${i}`} data-scrub="through">
          <div className="ls-stage">
            <div className="ls-wide">
              <Laptop address={new URL(s.url).host}>
                <div className="ls-page">
                  {s.parts.wide.map((n, k) => (
                    <img
                      key={n}
                      src={`/live/${s.key}-wide-${n}.webp`}
                      alt={k ? "" : `${s.name}, desktop version of the website`}
                      width={1440}
                      height={900}
                      loading="lazy"
                      decoding="async"
                    />
                  ))}
                </div>
              </Laptop>
            </div>
            {s.parts.phone.length > 0 && (
              <div className="ls-phone" aria-hidden>
                <Phone>
                  <div className="ls-page">
                    {s.parts.phone.map((n) => (
                      <img
                        key={n}
                        src={`/live/${s.key}-phone-${n}.webp`}
                        alt=""
                        width={780}
                        height={1688}
                        loading="lazy"
                        decoding="async"
                      />
                    ))}
                  </div>
                </Phone>
              </div>
            )}
          </div>
          <div className="ls-text">
            <h3 className="head">{s.name}</h3>
            <p className="lead">{s.line}</p>
            <a
              className="btn btn-main"
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${s.open}: ${s.name}`}
            >
              {s.open}
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}
