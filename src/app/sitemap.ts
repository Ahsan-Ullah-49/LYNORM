import type { MetadataRoute } from "next";
import { founders } from "@/content/about";
import { realProjects } from "@/content/projects";
import { services } from "@/content/services";
import { at, updated } from "@/lib/seo";

/** Samples and concepts are not listed. Each real project adds itself with its pictures. */
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, images: string[] = []) => ({
    url: at(path),
    lastModified: updated,
    ...(images.length ? { images: images.map(at) } : {}),
  });
  return [
    page("/", ["/og-image.png", ...founders.map((f) => f.photo)]),
    page("/services"),
    ...services.map((s) => page(`/services/${s.slug}`, [`/og/${s.slug}.jpg`])),
    page("/work"),
    ...realProjects.map((p) =>
      page(
        `/work/${p.slug}`,
        [p.cover, ...p.shots].map((x) => x.src),
      ),
    ),
    page(
      "/about",
      founders.map((f) => f.photo),
    ),
    page("/contact"),
    page("/questions"),
    page("/privacy"),
    page("/terms"),
  ];
}
