/**
 * Questions as plain <details>, so they open without JavaScript. Opening one closes the others.
 */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="faq" data-rows>
      {items.map((x, i) => (
        <details key={x.q} name="faq" className="row" open={i === 0}>
          <summary>
            <span className="sub">{x.q}</span>
            <i aria-hidden />
          </summary>
          <p>{x.a}</p>
        </details>
      ))}
    </div>
  );
}
