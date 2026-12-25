import type { Metadata } from "next";
import Link from "next/link";
import { Roll } from "@/components/ui/Roll";
import { SignHead } from "@/components/ui/SignHead";
import { TalkLink } from "@/components/ui/TalkLink";

export const metadata: Metadata = { title: "Page not found" };

/** The 404 page. */
export default function NotFound() {
  return (
    <SignHead sign="lost">
      <h1 className="title">This page is out of line.</h1>
      <p className="lead">
        The address is wrong or the page has moved. These two will get you back.
      </p>
      <div className="hero-act">
        <Link href="/" className="btn btn-main">
          <Roll>Go home</Roll>
        </Link>
        <TalkLink className="btn">Ask us</TalkLink>
      </div>
    </SignHead>
  );
}
