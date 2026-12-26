/** The rules of the page below in a few words. Keep both the same when a rule changes. */
const lines = [
  ["We cannot finish", "Advance returned"],
  ["Work does not match the scope", "Returned for work not done"],
  ["You cancel before we begin", "Returned, minus costs already paid"],
  ["You stop, but the work matches", "Not returned"],
  ["You approved and paid", "No refund, we fix faults"],
];

/** Refunds: the short version of the rules, printed on a receipt. */
export function Receipt() {
  return (
    <div className="rc">
      <i className="rc-slot" aria-hidden />
      <div className="rc-clip">
        <div className="rc-paper">
          <p className="rc-name">
            <strong>Refunds in short</strong>
            <span>LYNORM</span>
          </p>
          <dl>
            {lines.map(([when, what]) => (
              <div key={when} data-no={/^No/.test(what)}>
                <dt>{when}</dt>
                <dd>{what}</dd>
              </div>
            ))}
          </dl>
          <p className="rc-end">The full text below is what counts.</p>
        </div>
      </div>
    </div>
  );
}
