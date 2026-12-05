export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Terms</p>
      <h1>Use the list as a clipboard.</h1>
      <p>
        Aftercare List is software for recording ticks and notes. It is not a medical device, not a clinician, and not
        an instruction sheet. The procedure name on a list is text the clinic already chose. Displaying that name is
        not a description of surgery and not permission to change care.
      </p>
      <p>
        You are responsible for the words you type. If a note includes fever or bleeding, the interface shows “contact
        your clinic or emergency services.” That line is a fixed notice. It is not a diagnosis and it is not a
        treatment change.
      </p>
      <p>
        Staff may edit labels and open lists. Staff may not edit roles or delete users. Admins may. Do not share
        passwords. Self-hosted installs are operated by the people who run them.
      </p>
      <p>The software is provided as a desk tool. It does not promise a clinical outcome.</p>
    </article>
  );
}
