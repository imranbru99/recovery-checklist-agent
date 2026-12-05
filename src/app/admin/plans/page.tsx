import Link from "next/link";
import { formatDay } from "@/lib/days";
import { prisma } from "@/lib/db";
import { tickFraction } from "@/lib/progress";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All lists" };

export default async function AdminPlansPage() {
  await requirePermission("plans.read.all");
  const plans = await prisma.plan.findMany({
    include: { patient: true, tasks: true, openedBy: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <p className="kicker">Lists</p>
      <h1>Every clipboard</h1>
      <p>
        <Link className="btn" href="/plans/new">
          Open a list
        </Link>
      </p>
      <div className="panel" style={{ overflowX: "auto" }}>
        <table className="ledger">
          <thead>
            <tr>
              <th>Procedure name</th>
              <th>Patient</th>
              <th>Start</th>
              <th>Status</th>
              <th>Ticks</th>
              <th>Opened by</th>
            </tr>
          </thead>
          <tbody>
            {plans.map((plan) => (
              <tr key={plan.id}>
                <td>
                  <Link href={`/admin/plans/${plan.id}`}>{plan.procedureName}</Link>
                </td>
                <td>{plan.patient.email}</td>
                <td>{formatDay(plan.startDate)}</td>
                <td>{plan.status}</td>
                <td>{tickFraction(plan.tasks).label}</td>
                <td>{plan.openedBy?.name || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
