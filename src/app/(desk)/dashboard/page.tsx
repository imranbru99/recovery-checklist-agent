import Link from "next/link";
import { ClinicAlert, Fraction, StandingLine } from "@/components/bits";
import { TickList } from "@/components/tick-list";
import { canWriteAllPlans, planWhere } from "@/lib/access";
import { watchWords } from "@/lib/alert";
import { dateForDay, formatDay, todayIndex } from "@/lib/days";
import { prisma } from "@/lib/db";
import { tickFraction } from "@/lib/progress";
import { requireUser } from "@/server/session";

export const metadata = { title: "Today" };

export default async function DashboardPage() {
  const user = await requireUser();
  const plans = await prisma.plan.findMany({
    where: planWhere(user),
    include: {
      tasks: { orderBy: [{ dayIndex: "asc" }, { sortOrder: "asc" }] },
      notes: true,
      patient: { select: { name: true } },
    },
    orderBy: { startDate: "desc" },
  });
  const open = plans.filter((plan) => plan.status === "open");
  const desk = canWriteAllPlans(user);

  return (
    <>
      <p className="kicker">Today</p>
      <h1>{desk ? "Lists on the desk" : "Your list today"}</h1>
      <StandingLine />
      {open.length === 0 ? (
        <div className="panel">
          <h2>No open list</h2>
          <p>
            {desk
              ? "Open a seven-day list and type the procedure name the clinic already uses."
              : "When the clinic opens a list, the daily ticks show up here. You can still update your profile."}
          </p>
          {desk ? (
            <Link className="btn" href="/plans/new">
              Open a list
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="fields">
          {open.map((plan) => {
            const fraction = tickFraction(plan.tasks);
            const day = todayIndex(plan.startDate, plan.dayCount);
            const todayTasks = plan.tasks.filter((task) => task.dayIndex === day);
            const alert = plan.notes.some((note) => note.alert || watchWords(note.body)) || plan.tasks.some((task) => watchWords(task.tickNote));
            return (
              <article key={plan.id} className="sheet">
                <p className="kicker">
                  {plan.clinicName}
                  {desk ? ` · ${plan.patient.name}` : ""} · Day {day} · {formatDay(dateForDay(plan.startDate, day))}
                </p>
                <h2>{plan.procedureName}</h2>
                <Fraction done={fraction.done} total={fraction.total} />
                <p>Ticks done / tasks on this list.</p>
                <ClinicAlert show={alert} />
                <h3>Today&apos;s ticks</h3>
                <TickList tasks={todayTasks} back="/dashboard" locked={false} />
                <p>
                  <Link href={`/plans/${plan.id}`}>Open the full clipboard</Link>
                </p>
              </article>
            );
          })}
        </div>
      )}
      {plans.length > open.length ? (
        <p>
          <Link href="/plans">Closed lists are kept on the lists page.</Link>
        </p>
      ) : null}
    </>
  );
}
