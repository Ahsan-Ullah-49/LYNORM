import { site } from "@/content/site";
import { Toc } from "./Toc";
import { Edge } from "./ui/Edge";
import { SignHead } from "./ui/SignHead";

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
/** The contact address as a link. */
export const Mail = () => <a href={`mailto:${site.email}`}>{site.email}</a>;
