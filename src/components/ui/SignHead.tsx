import { Sign } from "@/components/services/Sign";

/** Opening of an inner page: the words on the left, a sign built from blocks on the right. */
export function SignHead({ sign, children }: { sign: string; children: React.ReactNode }) {
  return (
    <section
      className="sec page-head sx-head sv-head"
      data-ground="deep"
      data-tone="deep"
      data-world="sign"
      data-sign={sign}
    >
      <div className="sv-still">
        <Sign slug={sign} />
      </div>
      <div className="wrap">{children}</div>
    </section>
  );
}
