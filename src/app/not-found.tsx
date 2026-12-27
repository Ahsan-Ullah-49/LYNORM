import type { Metadata } from "next";
import Link from "next/link";
import { Roll } from "@/components/ui/Roll";
import { HeroScene } from "@/components/ui/HeroScene";
import { TalkLink } from "@/components/ui/TalkLink";

export const metadata: Metadata = { title: "Page not found" };

/** The 404 page. */
export default function NotFound() {
  return (
    <section className="sec nf" data-ground="deep" data-tone="deep" data-hero>
      <HeroScene kind="runaway" className="nf-floor" />
      <div className="wrap nf-in">
        <h1 className="title">We can&apos;t find this page.</h1>
        <p className="lead">
          The address is wrong, or the page has moved. Go to the home page or ask us.
        </p>
        <div className="hero-act">
          <Link href="/" className="btn btn-main">
            <Roll>Go home</Roll>
          </Link>
          <TalkLink className="btn">Ask us</TalkLink>
        </div>
        <p className="small hint" aria-hidden>
          <span data-count>One block ran away. Can you catch it?</span>
        </p>
      </div>
    </section>
  );
}
