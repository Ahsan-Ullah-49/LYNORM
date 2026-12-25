import { site } from "@/content/site";
import { Toc } from "./Toc";
import { Edge } from "@/components/ui/Edge";
import { SignHead } from "@/components/ui/SignHead";

/** Shared layout of the Privacy, Terms and Refund pages. */
export function LegalPage({
  title,
  lead,
  sign,
  children,
}: {
  title: string;
  lead: string;
  sign: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <SignHead sign={sign}>
        <h1 className="title">
          <span className="ml">
            <span>{title}</span>
          </span>
        </h1>
        <p className="lead">{lead}</p>
      </SignHead>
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
