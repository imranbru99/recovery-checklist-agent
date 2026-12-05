import Link from "next/link";
import { prisma } from "@/lib/db";
import { percentWidth, tickFraction } from "@/lib/progress";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Scores" };

export default async function AdminProgressPage() {
  await requirePermission("plans.read.all");
  const plans = await prisma.plan.findMany({
    include: { tasks: true, patient: true },
    orderBy: { startDate: "desc" },
  });
  return (
    <>
      <p className="kicker">Scores</p>
      <h1>Live fraction and stored score</h1>
      <p>Live numbers are ticks done / tasks right now. Stored numbers are whatever RECOVERY_PROGRESS last wrote.</p>
      <div className="fields">
        {plans.map((plan) => {
          const live = tickFraction(plan.tasks);
          return (
            <article key={plan.id} className="panel">
              <div className="bar-meta">
                <Link href={`/admin/plans/${plan.id}`}>{plan.procedureName}</Link>
                <span>
                  {live.label} live · {plan.scoredDone} / {plan.scoredTotal} stored
                </span>
              </div>
              <div className="track">
                <div className="fill" style={{ width: `${percentWidth(live.done, live.total)}%` }} />
              </div>
              <p className="muted">{plan.patient.name}</p>
            </article>
          );
        })}
      </div>
    </>
  );
}
