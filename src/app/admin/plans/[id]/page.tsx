import Link from "next/link";
import { notFound } from "next/navigation";
import { Fraction } from "@/components/bits";
import { formatDay, formatWhen } from "@/lib/days";
import { prisma } from "@/lib/db";
import { tickFraction } from "@/lib/progress";
import { enqueuePlanProgress } from "@/server/list-actions";
import { can, requirePermission } from "@/server/session";

export const metadata = { title: "List record" };

export default async function AdminPlanPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requirePermission("plans.read.all");
  const { id } = await params;
  const plan = await prisma.plan.findUnique({
    where: { id },
    include: { patient: true, tasks: true, openedBy: true, _count: { select: { notes: true } } },
  });
  if (!plan) notFound();
  const live = tickFraction(plan.tasks);
  return (
    <>
      <p className="kicker">{plan.status}</p>
      <h1>{plan.procedureName}</h1>
      <Fraction done={live.done} total={live.total} />
      <p>
        {plan.clinicName} · {plan.patient.name} · starts {formatDay(plan.startDate)} · {plan._count.notes} notes.
        Stored score {plan.scoredDone} / {plan.scoredTotal}
        {plan.scoredAt ? ` at ${formatWhen(plan.scoredAt)}` : ""}. Opened by {plan.openedBy?.name || "the desk"}.
      </p>
      <div className="row-actions">
        <Link className="btn" href={`/plans/${plan.id}`}>
          Open clipboard
        </Link>
        <Link className="btn btn-ghost" href={`/plans/${plan.id}/edit`}>
          Edit names
        </Link>
        {can(actor, "jobs.process") ? (
          <form action={enqueuePlanProgress}>
            <input type="hidden" name="planId" value={plan.id} />
            <button className="btn btn-ghost" type="submit">
              Queue RECOVERY_PROGRESS
            </button>
          </form>
        ) : null}
      </div>
    </>
  );
}
