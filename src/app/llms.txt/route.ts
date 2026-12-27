import { founders, homeQuestions } from "@/content/about";
import { services } from "@/content/services";
import { realProjects } from "@/content/projects";
import { site } from "@/content/site";

export const dynamic = "force-static";

/** A short plain-text guide for AI assistants that read the site. Built from the same words as the pages. */
export function GET() {
  const text = `# LYNORM

> ${site.tagline} ${site.description}

- Email: ${site.email}
- WhatsApp and calls: ${site.phones.join(", ")}
- Where: ${site.location}
- Prices: agreed per project before work starts. No price list.

## Services

${services.map((s) => `- [${s.name}](${site.url}/services/${s.slug}): ${s.metaDescription}`).join("\n")}

## Projects

${realProjects.map((p) => `- [${p.name}](${site.url}/work/${p.slug}), ${p.type}: ${p.line}`).join("\n")}

## Founders

${founders.map((f) => `- ${f.name}, ${f.role}. ${f.text}${f.profile && ` Profile: ${f.profile}`}`).join("\n")}

## Frequently asked questions

${homeQuestions.map((x) => `- ${x.q} ${x.a}`).join("\n")}

## Pages

- [Work](${site.url}/work)
- [About](${site.url}/about)
- [Contact](${site.url}/contact)
- [Questions and answers](${site.url}/questions): price, payment, time, changes and ownership
- [Terms](${site.url}/terms)
- [Privacy policy](${site.url}/privacy)
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
