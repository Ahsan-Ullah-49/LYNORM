import Link from "next/link";
import { fill, LegalPage, Mail } from "@/components/LegalPage";
import { site } from "@/content/site";
import { crumbsLd, Ld, meta, pageLd } from "@/lib/seo";

const seo = {
  title: "Terms of Service",
  description:
    "How projects with LYNORM work, in plain words: scope, advance and final payment, changes, ownership of the finished work and responsibility.",
  path: "/terms",
};
export const metadata = meta(seo);

/** Terms of service. Values the founders still have to decide show as [placeholders]. */
export default function Terms() {
  return (
    <LegalPage sign="paper" title="Terms" lead="How a project with us works, in plain words.">
      <h2>Who these terms are between</h2>
      <p>
        These terms are between you and {fill(site.legal.businessName, "legal business name")},{" "}
        {fill(site.legal.address, "business address")}, {fill(site.legal.country, "country")}. They
        cover this website and the work we do for you. If we sign a separate agreement with you,
        that agreement comes first.
      </p>
      <h2>Offer and scope</h2>
      <p>
        After we talk, we send you a written scope with what we will make, the price and the date.
        Work starts when you accept it and pay the advance.
      </p>
      <h2>Payment</h2>
      <p>
        The advance is agreed for each project, usually 10 to 20 percent of the price. The balance
        is due when you approve the finished work. We deliver the final files after the full payment
        arrives.
      </p>
      <p>
        If an agreed amount is not paid, we may stop work, hold the final files and recover the
        amount through legal means.
      </p>
      <h2>What we need from you</h2>
      <p>
        Please send content, files, access and feedback on time. If they arrive late, the delivery
        date moves too. You confirm that you have the right to use everything you send us.
      </p>
      <h2>Changes</h2>
      <p>
        Changes within the agreed scope are part of the project. If you ask for something new, we
        tell you the price and the time it adds, and we begin after you agree.
      </p>
      <h2>Ownership</h2>
      <p>
        After the final payment, the finished work belongs to you, including the final files, and
        the code or accounts we made for you. Fonts, music, stock media, plugins and other
        third-party parts keep their own licenses. Until the final payment, the work remains ours.
      </p>
      <p>We show finished work as an example only with your permission.</p>
      <h2>AI features</h2>
      <p>
        AI tools can give wrong answers. We set limits and test them with you, and you decide which
        actions need a person&apos;s approval. You are responsible for how the tool is used in your
        business after delivery.
      </p>
      <h2>After delivery</h2>
      <p>
        If something we built does not work as agreed, tell us within{" "}
        {fill(site.legal.freeFixDays, "number")} days of delivery and we will fix it at no cost.
        Later work, updates and new features are agreed separately.
      </p>
      <h2>Other companies&apos; services</h2>
      <p>
        Projects often depend on services such as hosting, app stores, ad platforms and AI models.
        Their prices, rules and outages are outside our control.
      </p>
      <h2>Responsibility</h2>
      <p>
        We work with care, but we cannot promise a ranking, a number of sales or that a system will
        never stop. As far as the law allows, our total responsibility for a project is limited to
        the amount you paid for it.
      </p>
      <h2>Ending a project</h2>
      <p>
        Either side can end a project in writing. What happens to the money is explained on our{" "}
        <Link href="/refund">refund page</Link>.
      </p>
      <h2>Law</h2>
      <p>
        These terms follow the law of {fill(site.legal.law, "country or state")}. We will always try
        to settle a problem by talking first.
      </p>
      <h2>Contact</h2>
      <p>
        Questions about these terms: <Mail />.
      </p>
      <Ld
        graph={[
          pageLd("WebPage", seo.path, seo.title, seo.description),
          crumbsLd(["Terms", seo.path]),
        ]}
      />
    </LegalPage>
  );
}
