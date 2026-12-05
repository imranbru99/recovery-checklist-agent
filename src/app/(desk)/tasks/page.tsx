import Link from "next/link";
import { planWhere } from "@/lib/access";
import { formatDay } from "@/lib/days";
import { prisma } from "@/lib/db";
import { kindLabel } from "@/lib/kinds";
import { one } from "@/lib/days";
import { requireUser } from "@/server/session";

export const metadata = { title: "Ticks" };

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const day = Number(one(query.day));
  const q = one(query.q).trim();
  const tasks = await prisma.task.findMany({
    where: {
      plan: planWhere(user),
      ...(Number.isInteger(day) && day >= 1 && day <= 7 ? { dayIndex: day } : {}),
      ...(q ? { label: { contains: q } } : {}),
    },
    include: { plan: { select: { id: true, procedureName: true, patient: { select: { name: true } } } } },
    orderBy: [{ dayIndex: "asc" }, { sortOrder: "asc" }],
  });

  return (
    <>
      <p className="kicker">Ticks</p>
      <h1>Every box on your lists</h1>
      <form className="inline-fields" method="get">
        <label>
          Search label
          <input name="q" defaultValue={q} />
        </label>
        <label>
          Day
          <select name="day" defaultValue={Number.isInteger(day) ? String(day) : ""}>
            <option value="">All days</option>
            {Array.from({ length: 7 }, (_, index) => (
              <option key={index + 1} value={index + 1}>
                Day {index + 1}
              </option>
            ))}
          </select>
        </label>
        <button className="btn" type="submit">
          Filter
        </button>
      </form>
      <div className="panel" style={{ overflowX: "auto", marginTop: "1rem" }}>
        <table className="ledger">
          <thead>
            <tr>
              <th>Label</th>
              <th>Day</th>
              <th>Kind</th>
              <th>Done</th>
              <th>List</th>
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
                <td>
                  <Link href={`/plans/${task.plan.id}`}>{task.plan.procedureName}</Link>
                  <div className="muted">{task.plan.patient.name}</div>
                </td>
              </tr>
            ))}
            {tasks.length === 0 ? (
              <tr>
                <td colSpan={5}>No ticks match.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <p className="muted">Dates on the parent list start from the day the desk entered. This table is the boxes. {formatDay(new Date())} is today.</p>
    </>
  );
}
