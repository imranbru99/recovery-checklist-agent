import Link from "next/link";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">About</p>
      <h1>A clipboard, not a care plan.</h1>
      <p className="lede">
        Aftercare List is a self-hosted desk for the days after a procedure the clinic has already named. The product
        stores labels, ticks, and short notes. It does not invent the next step.
      </p>
      <p>
        Clinics already hand people a paper card: walk, medication taken, wound photo note, and whatever other short
        words they chose. This app keeps that same card for seven days. The patient ticks a box. The desk sees ticks
        done / tasks.
      </p>
      <p>
        A day note is free text. If the words fever or bleeding appear, the page shows one line: contact your clinic or
        emergency services. The app does not interpret the note, suggest a dose, or describe a dressing.
      </p>
      <p>
        Staff open lists and edit labels. Staff cannot edit role permissions or delete accounts. Admins can. A
        RECOVERY_PROGRESS job stores the fraction when the listEnabled flag is on. The live fraction on the clipboard
        is counted from the ticks themselves.
      </p>
      <p>
        Software contact is Imran Ahmed, <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>,{" "}
        <a href="https://github.com/imranbru99">github.com/imranbru99</a>.
      </p>
      <p>
        <Link href="/disclaimer">Read the boundary</Link>
      </p>
    </article>
  );
}
