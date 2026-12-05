import Link from "next/link";
import { Fraction, StandingLine } from "@/components/bits";
import { planWhere } from "@/lib/access";
import { formatWhen } from "@/lib/days";
import { prisma } from "@/lib/db";
import { percentWidth, tickFraction } from "@/lib/progress";
import { listEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Progress" };

export default async function ProgressPage() {
  const user = await requireUser();
  const [plans, enabled] = await Promise.all([
    prisma.plan.findMany({
      where: planWhere(user),
      include: { tasks: true, patient: { select: { name: true } } },
      orderBy: { startDate: "desc" },
    }),
    listEnabled(),
  ]);

  return (
    <>
      <p className="kicker">Progress</p>
      <h1>Ticks done / tasks</h1>
      <StandingLine />
      <p>
        The bars use the live ticks. A stored score is written by the RECOVERY_PROGRESS job when listEnabled is{" "}
        {enabled ? "on" : "off"}. Turning the flag off does not hide the live fraction.
      </p>
      <div className="fields">
        {plans.map((plan) => {
          const live = tickFraction(plan.tasks);
          const days = Array.from({ length: plan.dayCount }, (_, index) => {
            const rows = plan.tasks.filter((task) => task.dayIndex === index + 1);
            return { day: index + 1, ...tickFraction(rows) };
          });
          return (
            <article key={plan.id} className="sheet">
              <p className="kicker">
                {plan.patient.name} · {plan.status}
              </p>
              <h2>
                <Link href={`/plans/${plan.id}`}>{plan.procedureName}</Link>
              </h2>
              <Fraction done={live.done} total={live.total} />
              <p className="muted">
                Stored job score: {plan.scoredDone} / {plan.scoredTotal}
                {plan.scoredAt ? ` · ${formatWhen(plan.scoredAt)}` : ""}
              </p>
              <ul className="fields" style={{ listStyle: "none", padding: 0 }}>
                {days.map((day) => (
                  <li key={day.day}>
                    <div className="bar-meta">
                      <Link href={`/days/${day.day}?plan=${plan.id}`}>Day {day.day}</Link>
                      <span>
                        {day.done} / {day.total}
                      </span>
                    </div>
                    <div className="track" aria-hidden="true">
                      <div className="fill" style={{ width: `${percentWidth(day.done, day.total)}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
        {plans.length === 0 ? <p>No list to score yet.</p> : null}
      </div>
    </>
  );
}
