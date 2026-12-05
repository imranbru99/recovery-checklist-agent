import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap" style={{ padding: "3rem 0" }}>
      <p className="kicker">Missing</p>
      <h1>That page is not on the list</h1>
      <p className="lede">The address does not match a public page, a day clipboard, or a desk ledger.</p>
      <Link className="btn" href="/">
        Back to the front page
      </Link>
    </main>
  );
}
