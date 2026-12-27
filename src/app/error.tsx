"use client";
import { site } from "@/content/site";

/** Shown when a page breaks while it is open. Offers to try again. */
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="sec page-head lost" data-ground="deep" data-tone="deep">
      <div className="wrap">
        <h1 className="title">Something went wrong.</h1>
        <p className="lead">
          This page did not load. Try again, or write to{" "}
          <a className="link-in" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          .
        </p>
        <button type="button" className="btn btn-main" onClick={reset}>
          Try again
        </button>
      </div>
    </section>
  );
}
