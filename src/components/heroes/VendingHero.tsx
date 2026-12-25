"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HeroScene } from "@/components/ui/HeroScene";

type Item = { slug: string; name: string };

/**
 * The opening of the services page: a machine that holds the seven services. The list and the machine
 * know of each other. Pointing at a line shakes its box, and a box that falls lights its line.
 */
export function VendingHero({ items, children }: { items: Item[]; children: React.ReactNode }) {
  const hero = useRef<HTMLElement>(null);
  const [out, setOut] = useState(-1);
  useEffect(() => {
    const el = hero.current!,
      fell = (e: Event) => setOut((e as CustomEvent<number>).detail);
    el.addEventListener("vended", fell);
    return () => el.removeEventListener("vended", fell);
  }, []);
  const want = (i: number) => hero.current!.dispatchEvent(new CustomEvent("want", { detail: i }));
  return (
    <section className="sec nh vm" data-ground="deep" data-tone="deep" data-hero ref={hero}>
      <div className="wrap vm-in">
        <div className="vm-words">
          {children}
          <nav aria-label="All services" className="vm-list">
            <ol>
              {items.map((s, i) => (
                <li key={s.slug}>
                  <Link
                    href={`/services/${s.slug}`}
                    data-out={i === out}
                    onPointerEnter={() => want(i)}
                    onFocus={() => want(i)}
                  >
                    <span className="vm-no" aria-hidden>
                      {i + 1}
                    </span>
                    {s.name}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        </div>
        <div className="vm-box" data-items={JSON.stringify(items)}>
          <HeroScene kind="vending" className="vm-scene" />
          <p className="small hint vm-hint" aria-hidden>
            Press a box or its number
          </p>
        </div>
      </div>
    </section>
  );
}
