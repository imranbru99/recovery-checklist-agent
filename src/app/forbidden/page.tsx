import Link from "next/link";

export const metadata = { title: "Not allowed" };

export default function ForbiddenPage() {
  return (
    <main id="main" className="wrap" style={{ padding: "3rem 0" }}>
      <p className="kicker">Desk</p>
      <h1>That action is not on your role</h1>
      <p className="lede">
        Staff can run the list and the progress job. Staff cannot edit role permissions or delete accounts. Patients
        tick their own list.
      </p>
      <div className="row-actions">
        <Link className="btn" href="/dashboard">
          Back to today
        </Link>
        <Link className="btn btn-ghost" href="/">
          Front page
        </Link>
      </div>
    </main>
  );
}
