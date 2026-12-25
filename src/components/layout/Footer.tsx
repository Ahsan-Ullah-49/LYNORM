import Link from "next/link";
import { services } from "@/content/services";
import { legalNav, moreNav, nav, site } from "@/content/site";
import { CookieButton } from "./CookieBar";
import { BackToTop } from "@/components/ui/BackToTop";
import { BigWord } from "@/components/ui/BigWord";
import { Logo } from "@/components/ui/Logo";
import { Roll } from "@/components/ui/Roll";
import { Social } from "@/components/ui/Social";
import { TalkLink } from "@/components/ui/TalkLink";

/** Footer on every page: contact, services, pages and legal links. */
export function Footer() {
  return (
    <footer className="foot" data-tone="lacquer">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-lead">
            <Link href="/" className="foot-logo" aria-label="LYNORM home">
              <Logo />
            </Link>
            <p className="foot-tag">{site.tagline}</p>
            <a className="link foot-mail" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            <Social />
          </div>
          <nav aria-labelledby="f-services" className="foot-list foot-services">
            <h2 id="f-services" className="foot-head">
              Our services
            </h2>
            {services.map((s) => (
              <Link key={s.slug} className="flip" href={`/services/${s.slug}`}>
                <Roll>{s.name}</Roll>
              </Link>
            ))}
          </nav>
          <nav aria-labelledby="f-pages" className="foot-list foot-pages">
            <h2 id="f-pages" className="foot-head">
              Explore
            </h2>
            {[...nav, ...moreNav].map((n) => (
              <Link key={n.href} className="flip" href={n.href}>
                <Roll>{n.label}</Roll>
              </Link>
            ))}
          </nav>
          <div className="foot-list foot-touch">
            <h2 className="foot-head">Get in touch</h2>
            <TalkLink>{"Let's talk"}</TalkLink>
            <TalkLink className="btn" view="call">
              Ask for a call
            </TalkLink>
            <ul className="foot-nums">
              {site.phones.map((n) => (
                <li key={n}>
                  <a className="link link-quiet" href={`tel:${n.replace(/[^+\d]/g, "")}`}>
                    {n}
                  </a>
                </li>
              ))}
            </ul>
            <p className="small soft">{site.location}</p>
          </div>
        </div>
        <BigWord />
        <div className="foot-end">
          <p className="small">
            © {new Date().getFullYear()} {site.legal.businessName || site.name}. All rights
            reserved.
          </p>
          <nav aria-label="Legal" className="foot-legal small">
            {legalNav.map((n) => (
              <Link key={n.href} className="link link-quiet" href={n.href}>
                {n.label}
              </Link>
            ))}
            <CookieButton />
          </nav>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
