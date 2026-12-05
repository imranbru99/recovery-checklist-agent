export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Privacy</p>
      <h1>What this install stores.</h1>
      <p className="lede">
        Aftercare List keeps its data in a SQLite file on the machine where you install it. There is no separate cloud
        account inside the app.
      </p>
      <p>
        An account stores a name, email, optional phone and address, a password hash, and a role. A list stores the
        procedure name the clinic typed, the clinic name, the start day, task labels, ticks, tick notes, and day notes.
        A session cookie named aftercare_session holds a signed token for seven days.
      </p>
      <p>
        Wound photo notes are text. The app does not accept a photo file of a wound. The media register stores a name
        and a path the desk typed, not an uploaded clinical image.
      </p>
      <p>
        Contact messages stay in the same database for the desk to read. Admins can delete an account. Staff cannot.
        You can export your own ticks as CSV from the desk.
      </p>
      <p>
        Questions about this software: Imran Ahmed, me@imrandev.bd. Questions about a person&apos;s care belong to the
        clinic that named the procedure, not to this page.
      </p>
    </article>
  );
}
