import Link from "next/link";
import { fill, LegalPage, Mail } from "@/components/LegalPage";
import { site } from "@/content/site";
import { crumbsLd, Ld, meta, pageLd } from "@/lib/seo";

const seo = {
  title: "Privacy Policy",
  description:
    "What LYNORM collects on this website, why we need it, how long we keep it and how to have it removed.",
  path: "/privacy",
};
export const metadata = meta(seo);

/**
 * Privacy policy. Keep it true: it describes the contact form, the assistant and analytics as the
 * code runs them.
 */
export default function Privacy() {
  return (
    <LegalPage
      sign="lock"
      title="Privacy"
      lead="What we collect, why we need it and how to have it removed."
    >
      <h2>Who we are</h2>
      <p>
        This website is run by {fill(site.legal.businessName, "legal business name")},{" "}
        {fill(site.legal.address, "business address")}, {fill(site.legal.country, "country")}. For
        anything about your data, write to <Mail />.
      </p>
      <h2>What you send us</h2>
      <p>
        When you use the contact form we receive your name, email, phone or WhatsApp number if you
        add it, the service you choose, your message, whether you asked for a call, the time and the
        page you sent it from. If you pick a time for a call, the day, the hour and the time zone of
        your device go into the message, where you can edit them before you send it. We use your IP
        address for up to a day to stop spam and do not keep it with your message. Our hosting
        company keeps its own access logs, which also contain IP addresses. When you message us on
        WhatsApp or by email, we receive what you write there.
      </p>
      <p>
        Please do not send passwords, card numbers or private customer data through the form. We
        will agree on a safe way if a project needs access.
      </p>
      <h2>Why we use it</h2>
      <ul>
        <li>To answer you and prepare an offer.</li>
        <li>To carry out the work if we agree on a project.</li>
        <li>To keep records the law asks us to keep.</li>
      </ul>
      <p>
        We do this because you asked us to, because we have an agreement with you, or because we
        have a fair business reason to reply. We do not sell your data.
      </p>
      <h2>The assistant</h2>
      <p>
        The assistant on this site answers from a fixed set of questions about LYNORM. It works
        inside your browser. What you type to it is not sent to us or to an AI company, and it is
        gone when you close the page.
      </p>
      <h2 id="cookies">Cookies and similar storage</h2>
      <p>
        We store three small things in your browser so the site works: your theme choice, your
        cookie choice, and an unsent form draft that is removed when you send the form or close the
        tab.
      </p>
      <p>
        When analytics is in use, we ask you first. If you press Accept, we load Google Analytics to
        count visits and Meta Pixel to measure our ads. They set their own cookies and also record
        actions such as opening the contact panel or a project, pressing WhatsApp or call, a video
        playing, starting the form, which field had a mistake, sending the form with the service you
        chose, or which prepared answer was shown. They also see the address of the page you are on.
        They never receive your name, email, phone number, message or the words you type to the
        assistant. If you press Decline, neither is loaded. You can change your mind with
        &ldquo;Cookie choice&rdquo; at the bottom of the page.
      </p>
      <h2>Who else receives data</h2>
      <ul>
        <li>
          Google, for our email inbox and the sheet where we keep messages, and for Analytics if you
          accept.
        </li>
        <li>Meta, for WhatsApp if you message us there, and for the Pixel if you accept.</li>
        <li>Hostinger, which hosts this website and stores a copy of each form message.</li>
        <li>A specialist who helps on your project, only with what that work needs.</li>
        {site.bookingUrl && <li>Our booking service, if you pick a time for a call.</li>}
      </ul>
      <p>
        These companies may process data in countries other than yours, under their own safeguards.
      </p>
      <h2>How long we keep it</h2>
      <p>
        We keep messages that do not become a project for {fill(site.legal.keepMonths, "number")}{" "}
        months. We keep project records for as long as the law or our agreement requires.
      </p>
      <h2>Your choices</h2>
      <p>
        You can ask to see, correct, move or delete your data, or object to how we use it. Write to{" "}
        <Mail />. If you are in the UK or the EU, you can also complain to your data protection
        authority.
      </p>
      <h2>Children</h2>
      <p>Our services are for businesses. We do not knowingly collect data from children.</p>
      <h2>Changes</h2>
      <p>
        If this page changes, we update the date at the top. Questions are welcome on our{" "}
        <Link href="/contact">contact page</Link>.
      </p>
      <Ld
        graph={[
          pageLd("WebPage", seo.path, seo.title, seo.description),
          crumbsLd(["Privacy", seo.path]),
        ]}
      />
    </LegalPage>
  );
}
