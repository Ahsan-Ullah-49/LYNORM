import Image from "next/image";
import { SellerBadge } from "@/components/ui/SellerBadge";
import { founders } from "@/content/about";

/**
 * The two founder cards. A founder without a photo gets a drawn figure and a visible placeholder.
 */
export function Founders() {
  return (
    <div className="founders">
      {founders.map((f, i) => (
        <article key={f.name} className={`fd fd-${i}`} data-tilt>
          <div className="fd-top">
            {f.photo ? (
              <div className="fd-pic" data-cut>
                <Image
                  src={f.photo}
                  alt={`${f.name}, co-founder of LYNORM`}
                  width={900}
                  height={1125}
                  sizes="(min-width: 1080px) 28vw, 50vw"
                  quality={90}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            ) : (
              <div
                className="fd-pic"
                data-cut
                role="img"
                aria-label={`Photo of ${f.name} to be added`}
              >
                <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden>
                  <rect width="400" height="500" fill={i ? "#cfe3f2" : "#74182a"} />
                  <path
                    d={i ? "M0 500V240L260 500z" : "M400 500V180L80 500z"}
                    fill={i ? "#7db0d4" : "#3b0a16"}
                  />
                  <circle cx="200" cy="205" r="66" fill={i ? "#3b0a16" : "#cfe3f2"} />
                  <path d="M78 500V372l58-58h128l58 58v128z" fill={i ? "#3b0a16" : "#cfe3f2"} />
                  <path d="M200 398l44-84h-88z" fill="#f24424" />
                </svg>
                <span className="fd-note small">[Photo to be added]</span>
              </div>
            )}
            <ul className="fd-tags">
              <li>{f.years} years of experience</li>
              {f.badge && (
                <li className="fd-badge">
                  <SellerBadge text={f.badge} profile={f.profile} />
                </li>
              )}
            </ul>
          </div>
          <h3 className="sub">{f.name}</h3>
          <p className="soft">{f.role}</p>
          {f.line && <p>{f.line}</p>}
        </article>
      ))}
    </div>
  );
}
