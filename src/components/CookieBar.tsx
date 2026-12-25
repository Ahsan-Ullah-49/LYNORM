"use client";
import Script from "next/script";
import { useEffect, useState } from "react";
import Link from "next/link";
import { allowTracking, track } from "@/lib/ui";

/** Both IDs are optional. Without them there is no cookie question and no analytics. */
const GA = process.env.NEXT_PUBLIC_GA_ID;
const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;
/** Name of the saved answer in localStorage. */
const KEY = "lynorm-cookies";
export const analyticsConfigured = Boolean(GA || PIXEL);

/** Footer link that opens the cookie question again. */
export function CookieButton() {
  if (!analyticsConfigured) return null;
  return (
    <button
      type="button"
      className="link link-quiet"
      onClick={() => window.dispatchEvent(new Event("lynorm:cookies"))}
    >
      Cookie choice
    </button>
  );
}

/** Nothing is loaded and nothing is stored until the visitor accepts. */
export function CookieBar() {
  const [choice, setChoice] = useState<"unknown" | "ask" | "yes" | "no">("unknown");
  useEffect(() => {
    if (!analyticsConfigured) return;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the saved choice only exists in the browser
    setChoice(saved === "yes" || saved === "no" ? saved : "ask");
    const again = () => setChoice("ask");
    window.addEventListener("lynorm:cookies", again);
    return () => window.removeEventListener("lynorm:cookies", again);
  }, []);
  // One listener for every link to a project: cards, the pile and "next project".
  useEffect(() => {
    allowTracking(choice === "yes");
    if (choice !== "yes") return;
    const open = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="/work/"]');
      if (a) track("project_open", { project: a.pathname.slice(6), from: location.pathname });
    };
    document.addEventListener("click", open, true);
    return () => document.removeEventListener("click", open, true);
  }, [choice]);
  if (!analyticsConfigured) return null;

  /** Saves the answer. Changing from Yes to No removes the cookies and loads the page again without the tools. */
  const pick = (v: "yes" | "no") => {
    let before: string | null = null;
    try {
      before = localStorage.getItem(KEY);
      localStorage.setItem(KEY, v);
    } catch {}
    setChoice(v);
    if (before === "yes" && v === "no") {
      document.cookie.split(";").forEach((c) => {
        const n = c.split("=")[0].trim();
        if (/^_(ga|gid|fbp|fbc)/.test(n))
          [
            "",
            `; domain=${location.hostname}`,
            `; domain=.${location.hostname.replace(/^www\./, "")}`,
          ].forEach((d) => {
            document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
          });
      });
      location.reload();
    }
  };

  return (
    <>
      {choice === "ask" && (
        <section className="cookies" data-tone="oxide" aria-label="Cookie choice">
          <p className="small">
            May we use cookies to count visits and measure our ads?{" "}
            <Link href="/privacy#cookies">Read more</Link>
          </p>
          <div>
            <button type="button" className="btn btn-sm" onClick={() => pick("no")}>
              Decline
            </button>
            <button type="button" className="btn btn-sm" onClick={() => pick("yes")}>
              Accept
            </button>
          </div>
        </section>
      )}
      {choice === "yes" && GA && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA}`}
            strategy="afterInteractive"
          />
          <Script
            id="ga"
            strategy="afterInteractive"
          >{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA}')`}</Script>
        </>
      )}
      {choice === "yes" && PIXEL && (
        <Script
          id="pixel"
          strategy="afterInteractive"
        >{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('set','autoConfig',false,'${PIXEL}');fbq('init','${PIXEL}');fbq('track','PageView')`}</Script>
      )}
    </>
  );
}
