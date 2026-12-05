import Link from "next/link";
import { StandingLine } from "@/components/bits";

export const metadata = { title: "Guide" };

export default function GuidePage() {
  return (
    <article className="prose">
      <p className="kicker">Guide</p>
      <h1>How to use the clipboard</h1>
      <StandingLine />
      <h2>Tick</h2>
      <p>
        Open today and press Tick next to a label the clinic entered. Press Untick if the box was marked by mistake.
        The fraction updates from the boxes. It is ticks done / tasks.
      </p>
      <h2>Notes</h2>
      <p>
        A day note is your own words about that day. A tick note sits on one box. If either note contains fever or
        bleeding, the page shows: contact your clinic or emergency services.
      </p>
      <h2>What staff change</h2>
      <p>
        Staff can rename a label, add a short label, or close the list. Closing stops new ticks. Staff cannot edit
        roles or delete accounts.
      </p>
      <h2>Stored score</h2>
      <p>
        The progress page shows the live fraction immediately. RECOVERY_PROGRESS writes a stored copy when listEnabled
        is on. Queue that job from the list page if your role includes it, or from the desk jobs screen.
      </p>
      <p>
        <Link href="/disclaimer">Public disclaimer</Link>
      </p>
    </article>
  );
}
