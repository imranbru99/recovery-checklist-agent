import Link from "next/link";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Export all" };

export default async function AdminExportPage() {
  await requirePermission("export.lists");
  return (
    <>
      <p className="kicker">CSV</p>
      <h1>Download every list</h1>
      <p>These files include every patient on this install. They are a record of labels and ticks, not a care plan.</p>
      <ul>
        <li>
          <Link href="/api/tasks/export">All tasks</Link>
        </li>
        <li>
          <Link href="/api/plans/export">All plans</Link>
        </li>
        <li>
          <Link href="/api/notes/export">All day notes</Link>
        </li>
      </ul>
    </>
  );
}
