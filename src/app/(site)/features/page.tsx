import Link from "next/link";

export const metadata = { title: "Roles" };

export default function FeaturesPage() {
  const rows = [
    ["Open a seven-day list", "No", "Yes", "Yes"],
    ["Type the procedure name the clinic already uses", "No", "Yes", "Yes"],
    ["Tick walk, medication taken, wound photo note", "Own list", "Any list", "Any list"],
    ["Write a day note", "Own list", "Any list", "Any list"],
    ["See ticks done / tasks", "Own list", "Every list", "Every list"],
    ["Queue RECOVERY_PROGRESS", "No", "Yes", "Yes"],
    ["Turn listEnabled on or off", "No", "Yes", "Yes"],
    ["Edit role permissions", "No", "No", "Yes"],
    ["Delete an account", "No", "No", "Yes"],
    ["Download CSV", "Own rows", "Every list", "Every list"],
  ];

  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Roles</p>
      <h1>Three roles, one clipboard.</h1>
      <p className="lede">
        A patient ticks. Staff keep the labels the clinic entered. Admins also hold the keys that change who can delete
        an account or edit a role.
      </p>
      <div className="panel" style={{ overflowX: "auto" }}>
        <table className="ledger">
          <thead>
            <tr>
              <th>Action</th>
              <th>Patient</th>
              <th>Staff</th>
              <th>Admin</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, index) => (
                  <td key={`${row[0]}-${index}`}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        <Link href="/how-it-works">How a day is counted</Link>
      </p>
    </article>
  );
}
