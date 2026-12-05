import Link from "next/link";

export const metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Disclaimer</p>
      <h1>No surgical steps. No treatment changes.</h1>
      <p className="lede">
        Aftercare List displays a procedure name the clinic already entered and the tick labels the clinic already
        chose. It does not tell anyone how to perform a procedure, how to dress a wound, or how to change a medicine.
      </p>
      <p>
        Walk is a tick. Medication taken is a tick. Wound photo note is a tick that a note was made. None of those
        labels is an instruction.
      </p>
      <p>
        The sentence “contact your clinic or emergency services.” appears when a note contains fever or bleeding. It is
        not personal advice and it is not a triage result. If you need help, use the phone numbers your clinic gave
        you, or local emergency services.
      </p>
      <p>
        Progress is arithmetic: ticks marked done, divided by tasks on the list. A higher fraction is not a recovery
        score from a clinician. It is a count of boxes.
      </p>
      <p>
        <Link href="/terms">Terms</Link>
      </p>
    </article>
  );
}
