import Link from "next/link";

export const metadata = { title: "Clinic name" };

export default function ClinicPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Clinic name</p>
      <h1>The procedure name is already written.</h1>
      <p className="lede">
        When staff open a list, they type the procedure name the clinic uses on its own paperwork, and the clinic&apos;s
        name. Aftercare List shows that text on the clipboard. It does not look up a procedure and it does not explain
        one.
      </p>
      <p>
        Example of a name, not an instruction: “Knee day-case list”. The words identify the clipboard. They are not a
        description of what happened in the room and not a plan for what should happen next.
      </p>
      <p>
        If the clinic uses a different phrase, staff edit the name field. Renaming the list does not rename a
        treatment. Patients cannot change the procedure name. They tick and write notes.
      </p>
      <p>
        <Link href="/features">Who can edit a name</Link>
      </p>
    </article>
  );
}
