import { liveSites } from "@/content/site";

/** Each tall website capture is saved in three pieces, placed one under the other. */
const PARTS = [0, 1, 2];
/** Websites we built for clients. Scrolling the page scrolls the site inside its frame. */
export function LiveSites() {
  return (
    <div className="ls">
      {liveSites.map((s, i) => (
        <article key={s.key} id={s.key} className={`ls-one ls-${i}`} data-scrub="through">
          <div className="ls-stage">
            <div className="ls-wide slab">
              <div className="ls-win">
                <div className="ls-page">
                  {PARTS.map((n) => (
                    <img
                      key={n}
                      src={`/live/${s.key}-wide-${n}.webp`}
                      alt={n ? "" : `${s.name}, desktop version of the website`}
                      width={1440}
                      height={900}
                      loading="lazy"
                      decoding="async"
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="ls-phone slab" aria-hidden>
              <div className="ls-win">
                <div className="ls-page">
                  {PARTS.map((n) => (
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
              </div>
            </div>
          </div>
          <div className="ls-text">
            <h3 className="head">{s.name}</h3>
            <p className="lead">{s.line}</p>
            <a
              className="btn btn-main"
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
            >{`Open ${s.name}`}</a>
          </div>
        </article>
      ))}
    </div>
  );
}
