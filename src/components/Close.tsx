import { Bloom } from "./Bloom";
import { Edge } from "./ui/Edge";
import { Mark } from "./ui/Logo";

/** Last scene of every page: the mark on its floor of blocks, one line, and a button that comes to the pointer. */
export function Close({
  title = "Don't hesitate. Talk to us any time.",
  topic,
  button = "Let's talk",
}: {
  title?: string;
  topic?: string;
  button?: string;
}) {
  return (
    <section
      className="sec close"
      data-ground="chalk"
      data-tone="chalk"
      data-world="close"
      aria-labelledby="close-title"
    >
      <Edge />
      <div className="wrap close-in">
        <div className="close-mark" data-mark>
          <Mark />
        </div>
        <h2 id="close-title" className="title" data-lines>
          {title}
        </h2>
        <Bloom label={button} topic={topic} />
      </div>
    </section>
  );
}
