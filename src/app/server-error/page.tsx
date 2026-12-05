import Link from "next/link";

export const metadata = { title: "Page problem" };

export default function ServerErrorPage() {
  return (
    <main id="main" className="wrap" style={{ padding: "3rem 0" }}>
      <p className="kicker">Clipboard</p>
      <h1>If a page fails</h1>
      <p className="lede">
        A failed page is a software problem. It is not a message about fever, bleeding, or the procedure the clinic
        named. Retry the page. If it still fails, write to the desk from the contact form.
      </p>
      <p>
        The list still means the same thing when it loads: ticks done / tasks. It does not replace a call to the clinic.
      </p>
      <Link className="btn" href="/contact">
        Contact the desk
      </Link>
    </main>
  );
}
