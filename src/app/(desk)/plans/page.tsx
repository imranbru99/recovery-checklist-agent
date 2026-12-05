import Link from "next/link";
import { canWriteAllPlans, planWhere } from "@/lib/access";
import { formatDay } from "@/lib/days";
import { prisma } from "@/lib/db";
import { tickFraction } from "@/lib/progress";
import { requireUser } from "@/server/session";

export const metadata = { title: "Lists" };

export default async function PlansPage() {
  const user = await requireUser();
  const plans = await prisma.plan.findMany({
    where: planWhere(user),
    include: { tasks: true, patient: { select: { name: true, email: true } } },
    orderBy: { startDate: "desc" },
  });
  const desk = canWriteAllPlans(user);
  return (
    <>
      <p className="kicker">Lists</p>
      <h1>Seven-day clipboards</h1>
      <p className="lede">Each list keeps the procedure name the clinic typed and the ticks on that name.</p>
      {desk ? (
        <p>
          <Link className="btn" href="/plans/new">
            Open a list
          </Link>
        </p>
      ) : null}
      <div className="panel" style={{ overflowX: "auto" }}>
        <table className="ledger">
          <thead>
            <tr>
              <th>Procedure name</th>
              <th>Patient</th>
              <th>Starts</th>
              <th>Status</th>
              <th>Ticks</th>
            </tr>
          </thead>
          <tbody>
            {plans.map((plan) => {
              const fraction = tickFraction(plan.tasks);
              return (
                <tr key={plan.id}>
                  <td>
                    <Link href={`/plans/${plan.id}`}>{plan.procedureName}</Link>
                    <div className="muted">{plan.clinicName}</div>
                  </td>
                  <td>{plan.patient.name}</td>
                  <td>{formatDay(plan.startDate)}</td>
                  <td>{plan.status}</td>
                  <td>
                    {fraction.label}
                  </td>
                </tr>
              );
            })}
            {plans.length === 0 ? (
              <tr>
                <td colSpan={5}>No list yet.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
