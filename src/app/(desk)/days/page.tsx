import Link from "next/link";
import { planWhere } from "@/lib/access";
import { dateForDay, formatDay, todayIndex } from "@/lib/days";
import { prisma } from "@/lib/db";
import { tickFraction } from "@/lib/progress";
import { requireUser } from "@/server/session";

export const metadata = { title: "Seven days" };

export default async function DaysPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const requested = typeof query.plan === "string" ? query.plan : "";
  const plans = await prisma.plan.findMany({
    where: planWhere(user),
    include: { tasks: true },
    orderBy: { startDate: "desc" },
  });
  const plan = plans.find((item) => item.id === requested) || plans.find((item) => item.status === "open") || plans[0];

  return (
    <>
      <p className="kicker">Calendar</p>
      <h1>Seven days</h1>
      {plans.length > 1 ? (
        <p>
          {plans.map((item) => (
            <Link key={item.id} href={`/days?plan=${item.id}`} style={{ marginRight: "0.7rem" }}>
              {item.procedureName}
            </Link>
          ))}
        </p>
      ) : null}
      {!plan ? (
        <p>No list is on this account yet.</p>
      ) : (
        <>
          <p>
            {plan.procedureName}. Today falls on day {todayIndex(plan.startDate, plan.dayCount)}.
          </p>
          <div className="day-strip">
            {Array.from({ length: plan.dayCount }, (_, index) => {
              const day = index + 1;
              const fraction = tickFraction(plan.tasks.filter((task) => task.dayIndex === day));
              const today = day === todayIndex(plan.startDate, plan.dayCount);
              return (
                <Link key={day} className="day-pill" href={`/days/${day}?plan=${plan.id}`} data-today={today ? "true" : "false"}>
                  <span className="muted">{formatDay(dateForDay(plan.startDate, day))}</span>
                  <strong>Day {day}</strong>
                  <span>
                    {fraction.done} / {fraction.total}
                  </span>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}
