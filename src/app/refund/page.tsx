import Link from "next/link";
import { fill, LegalPage, Mail } from "@/components/legal/LegalPage";
import { site } from "@/content/site";
import { crumbsLd, Ld, meta, pageLd } from "@/lib/seo";

const seo = {
  title: "Refund Policy",
  description:
    "When LYNORM returns your advance, when it does not, and how to ask for a refund on a website, video, AI or marketing project.",
  path: "/refund",
};
export const metadata = meta(seo);

/** Refund policy. Values the founders still have to decide show as [placeholders]. */
export default function Refund() {
  return (
    <LegalPage
      page="refund"
      title="Refunds"
      lead="When we return your advance, when we do not, and how to ask."
    >
      <h2>If we cannot finish</h2>
      <p>If we are not able to complete the agreed work, we return your advance.</p>
      <h2>If you stop the project</h2>
      <p>
        If our work matches the agreed scope and you decide to stop, the advance is not returned. It
        covers the time already set aside and the work already done.
      </p>
      <h2>If the work goes badly</h2>
      <p>
        If you stop because our work does not match the agreed scope, or if we choose to end a
        project we could have finished, we return the part of your advance for work we have not
        done.
      </p>
      <h2>If you cancel before we begin</h2>
      <p>
        {fill(site.legal.cancelBeforeStart, "Rule for canceling before work begins, to be decided")}
      </p>
      <h2>After you approve and pay</h2>
      <p>
        Once you have approved the finished work and paid for it, we do not give refunds. If
        something does not work as agreed, we fix it at no cost, as described in our{" "}
        <Link href="/terms">terms</Link>.
      </p>
      <h2>Costs paid to others</h2>
      <p>
        Domains, hosting, ad spend, licenses and similar costs paid to other companies follow the
        refund rules of those companies.
      </p>
      <h2>How to ask</h2>
      <p>
        Write to <Mail /> with your name, the project and the reason. If a refund is due, we send it
        to the same payment method within {fill(site.legal.refundDays, "number")} days of agreeing
        it with you.
      </p>
      <h2>Your legal rights</h2>
      <p>Some countries give customers extra rights. Nothing on this page takes those away.</p>
      <Ld
        graph={[
          pageLd("WebPage", seo.path, seo.title, seo.description),
          crumbsLd(["Refunds", seo.path]),
        ]}
      />
    </LegalPage>
  );
}
