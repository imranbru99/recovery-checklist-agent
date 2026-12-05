import Link from "next/link";
import { prisma } from "@/lib/db";
import { kindLabel } from "@/lib/kinds";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All ticks" };

export default async function AdminTasksPage() {
  await requirePermission("plans.read.all");
  const tasks = await prisma.task.findMany({
    include: { plan: { include: { patient: true } } },
    orderBy: [{ planId: "asc" }, { dayIndex: "asc" }, { sortOrder: "asc" }],
    take: 200,
  });
  return (
    <>
      <p className="kicker">Ticks</p>
      <h1>Labels on every list</h1>
      <div className="panel" style={{ overflowX: "auto" }}>
        <table className="ledger">
          <thead>
            <tr>
              <th>Label</th>
              <th>Day</th>
              <th>Kind</th>
              <th>Done</th>
              <th>Patient</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td>
                  <Link href={`/tasks/${task.id}`}>{task.label}</Link>
                </td>
                <td>{task.dayIndex}</td>
                <td>{kindLabel(task.kind)}</td>
                <td>{task.done ? "Ticked" : "Open"}</td>
                <td>{task.plan.patient.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
