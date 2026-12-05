import Link from "next/link";
import { TASK_KINDS } from "@/lib/kinds";

export const metadata = { title: "Ticks" };

export default function TicksPage() {
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Ticks</p>
      <h1>A tick is a box, not a step.</h1>
      <p className="lede">
        The starter labels are the words clinics already write on a card. Aftercare List stores them so a patient can
        mark them done. It does not expand them into instructions.
      </p>
      <div className="card-grid">
        {TASK_KINDS.map((kind) => (
          <article key={kind.key} className="card">
            <p className="kicker">{kind.key}</p>
            <h2>{kind.label}</h2>
            <p>{kind.blurb}</p>
          </article>
        ))}
      </div>
      <p>
        Progress counts every tick the same way. Three done tasks and six tasks on the list is 3 / 6, whether the
        labels say walk or a custom clinic phrase.
      </p>
      <p>
        <Link href="/disclaimer">What the list will not do</Link>
      </p>
    </article>
  );
}
