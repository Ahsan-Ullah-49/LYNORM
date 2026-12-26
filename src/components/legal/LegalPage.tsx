import { site } from "@/content/site";
import { Receipt } from "./Receipt";
import { Toc } from "./Toc";
import { Edge } from "@/components/ui/Edge";
import { HeroScene } from "@/components/ui/HeroScene";

/** Privacy and Terms open with a drawn scene, Refunds with the rules on a receipt. */
const heroes = {
  privacy: { kind: "eyes", hint: "Come close and they look away." },
  terms: { kind: "dominoes", hint: "Push one. Each step leads to the next." },
} as const;

/** Shared layout of the Privacy, Terms and Refund pages. */
export function LegalPage({
  title,
  lead,
  page,
  children,
}: {
  title: string;
  lead: string;
  page: keyof typeof heroes | "refund";
  children: React.ReactNode;
}) {
  const scene = page === "refund" ? null : heroes[page];
  return (
    <>
      <section className={`sec lh lh-${page}`} data-ground="deep" data-tone="deep" data-hero>
        {scene && <HeroScene kind={scene.kind} className="lh-scene" />}
        <div className="wrap">
          <div className="lh-words" data-words>
            <h1 className="title">
              <span className="ml">
                <span>{title}</span>
              </span>
            </h1>
            <p className="lead">{lead}</p>
            {scene && (
              <p className="small hint" aria-hidden>
                {scene.hint} <span data-count />
              </p>
            )}
          </div>
          {!scene && <Receipt />}
        </div>
      </section>
      <section className="sec" data-tone="plaster">
        <Edge />
        <div className="wrap lg">
          <Toc />
          <div className="prose">
            <p className="soft">Last updated: {site.legal.updated}</p>
            {children}
          </div>
        </div>
      </section>
    </>
  );
}
/** Shows a clear placeholder until the founders give the real value. */
export const fill = (value: string, label: string) => value || `[${label}]`;
/** Who runs the site, as the Privacy and Terms pages name it. */
export const Who = () => (
  <>
    {fill(site.legal.businessName, "legal business name")}, run by{" "}
    {fill(site.legal.owners, "owners")}
    {site.legal.address && `, ${site.legal.address}`} in {fill(site.legal.country, "country")}
  </>
);
/** The contact address as a link. */
export const Mail = () => <a href={`mailto:${site.email}`}>{site.email}</a>;
