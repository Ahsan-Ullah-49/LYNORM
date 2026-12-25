import type { Metadata } from "next";
import { founders } from "@/content/about";
import { services } from "@/content/services";
import { site } from "@/content/site";

/** Change this when the words on the pages change. The sitemap shows it to search engines. */
export const updated = "2026-12-25";
/** Full address of a path. */
export const at = (path: string) => `${site.url}${path === "/" ? "/" : path}`;
/** Names that let the structured data of all pages point to the same company and website. */
export const ids = { org: `${site.url}/#organization`, web: `${site.url}/#website` };

type Page = {
  title?: string;
  description: string;
  path: string;
  /** File name in public/og, made by scripts/art/og.mjs */ og?: string;
  image?: { url: string; width: number; height: number; alt: string };
  robots?: Metadata["robots"];
};
/**
 * Everything a page tells search engines and link previews. A page's openGraph replaces the one of
 * the layout completely, so each page has to carry the full set.
 */
export function meta({ title, description, path, og, image, robots }: Page): Metadata {
  const shown = title ? `${title} | LYNORM` : home;
  const picture = image || {
    url: og ? `/og/${og}.jpg` : "/og-image.png",
    width: 1200,
    height: 630,
    alt: title ? `LYNORM: ${title}` : `LYNORM. ${site.tagline}`,
  };
  return {
    title: title || { absolute: home },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "LYNORM",
      locale: "en_US",
      url: path,
      title: shown,
      description,
      images: [picture],
    },
    twitter: { card: "summary_large_image", title: shown, description, images: [picture.url] },
    robots,
  };
}
/** Title of the home page. */
const home = "LYNORM | Web Development, AI Automation & Video Editing";

/** Structured data. Only facts that are also on the page. */
export function Ld({ graph }: { graph: object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(
          /</g,
          "\\u003c",
        ),
      }}
    />
  );
}

const people = founders.map((f) => ({
  "@type": "Person",
  "@id": `${site.url}/about#${f.name.toLowerCase().replace(/ /g, "-")}`,
  name: f.name,
  jobTitle: f.role,
  description: f.text,
  image: at(f.photo),
  worksFor: { "@id": ids.org },
  ...(f.profile && { sameAs: [f.profile] }),
}));
export const peopleLd = people;
const tel = site.phones.map((n) => n.replace(/[^+\d]/g, ""));

/** The company, for search engines. */
export const orgLd = {
  "@type": ["Organization", "ProfessionalService"],
  "@id": ids.org,
  name: "LYNORM",
  url: at("/"),
  slogan: site.tagline,
  description: site.description,
  logo: { "@type": "ImageObject", url: at("/icon-512.png"), width: 512, height: 512 },
  image: at("/og-image.png"),
  email: site.email,
  telephone: tel,
  contactPoint: tel.map((telephone) => ({
    "@type": "ContactPoint",
    telephone,
    contactType: "sales",
    areaServed: "Worldwide",
    availableLanguage: ["English"],
  })),
  address: { "@type": "PostalAddress", addressCountry: "PK" },
  areaServed: "Worldwide",
  knowsAbout: services.map((s) => s.name),
  founder: people.map((p) => ({ "@id": p["@id"], "@type": "Person", name: p.name })),
  sameAs: site.social.map((s) => s.url).filter(Boolean),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Services",
    itemListElement: services.map((s) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        "@id": `${at(`/services/${s.slug}`)}#service`,
        name: s.name,
        url: at(`/services/${s.slug}`),
      },
    })),
  },
};
/** The website itself. */
export const siteLd = {
  "@type": "WebSite",
  "@id": ids.web,
  url: at("/"),
  name: "LYNORM",
  description: site.description,
  inLanguage: "en-US",
  publisher: { "@id": ids.org },
};

/** One page. */
export const pageLd = (
  type: string,
  path: string,
  name: string,
  description: string,
  more: object = {},
) => ({
  "@type": type,
  "@id": `${at(path)}#page`,
  url: at(path),
  name,
  description,
  inLanguage: "en-US",
  isPartOf: { "@id": ids.web },
  about: { "@id": ids.org },
  dateModified: updated,
  ...more,
});
/** The way from the home page to this page. */
export const crumbsLd = (...trail: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"] as [string, string], ...trail].map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: at(path),
  })),
});
/** Questions and answers that are visible on the page. */
export const faqLd = (items: { q: string; a: string }[], path: string) => ({
  "@type": "FAQPage",
  "@id": `${at(path)}#faq`,
  mainEntity: items.map((x) => ({
    "@type": "Question",
    name: x.q,
    acceptedAnswer: { "@type": "Answer", text: x.a },
  })),
});
