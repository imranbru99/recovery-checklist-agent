import Link from "next/link";

export const metadata = { title: "How it works" };

export default function HowItWorksPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">How it works</p>
      <h1>Seven days, then a fraction.</h1>
      <p className="lede">
        Day 1 is the start date the desk entered. Day 7 is six days later. Today&apos;s column is whichever of those
        days matches the calendar.
      </p>
      <ol>
        <li>Staff open a list and type the procedure name the clinic already uses.</li>
        <li>The list places three labels on each day. Staff can rename or add a short label.</li>
        <li>The patient ticks a label when that item is done, and can add a day note.</li>
        <li>Progress on screen is ticks done / tasks, counted from the boxes, not from a guess.</li>
        <li>RECOVERY_PROGRESS stores that fraction when listEnabled is true.</li>
      </ol>
      <p>
        A day with unticked tasks still counts those tasks in the denominator. Closing a list freezes new ticks. It
        does not erase the record.
      </p>
      <p>
        If a note or a tick note contains the word fever or the word bleeding, the page shows: contact your clinic or
        emergency services.
      </p>
      <p>
        <Link href="/ticks">Read the three starter labels</Link>
      </p>
    </article>
  );
}
