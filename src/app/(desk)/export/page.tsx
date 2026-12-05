import Link from "next/link";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata = { title: "CSV" };

export default async function ExportPage() {
  const user = await requireUser();
  const all = can(user, "export.lists") || can(user, "plans.read.all");
  return (
    <>
      <p className="kicker">CSV</p>
      <h1>Download the clipboard</h1>
      <p className="lede">
        {all
          ? "These files include every list you are allowed to read."
          : "These files include only the lists on your account."}{" "}
        A CSV is a record of labels and ticks. It is not a care plan.
      </p>
      <ul>
        <li>
          <Link href="/api/tasks/export">Tasks CSV</Link>
        </li>
        <li>
          <Link href="/api/plans/export">Plans CSV</Link>
        </li>
        <li>
          <Link href="/api/notes/export">Day notes CSV</Link>
        </li>
      </ul>
    </>
  );
}
