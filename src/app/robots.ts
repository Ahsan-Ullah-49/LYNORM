import type { MetadataRoute } from "next";
import { site } from "@/content/site";

/** Lets search engines read the pages and points them to the sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
