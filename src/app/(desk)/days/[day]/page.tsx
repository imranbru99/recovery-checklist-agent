import Link from "next/link";
import { notFound } from "next/navigation";
import { ClinicAlert, Fraction } from "@/components/bits";
import { TickList } from "@/components/tick-list";
import { canViewPlan, planWhere } from "@/lib/access";
import { watchWords } from "@/lib/alert";
import { dateForDay, formatDay } from "@/lib/days";
import { prisma } from "@/lib/db";
import { tickFraction } from "@/lib/progress";
import { requireUser } from "@/server/session";

export const metadata = { title: "Day" };

export default async function DayPage({
  params,
  searchParams,
}: {
  params: Promise<{ day: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { day: dayParam } = await params;
  const day = Number(dayParam);
  if (!Number.isInteger(day) || day < 1 || day > 7) notFound();
  const query = await searchParams;
  const requested = typeof query.plan === "string" ? query.plan : "";
  const plans = await prisma.plan.findMany({
    where: planWhere(user),
    include: {
      tasks: { where: { dayIndex: day }, orderBy: { sortOrder: "asc" } },
      notes: { where: { dayIndex: day }, orderBy: { createdAt: "desc" } },
      patient: { select: { name: true, id: true } },
    },
    orderBy: { startDate: "desc" },
  });
  const chosen = plans.filter((plan) => canViewPlan(user, plan.patientId));
  const focus = chosen.filter((plan) => (requested ? plan.id === requested : true));
  const rows = focus.length ? focus : chosen;
  if (requested && focus.length === 0) notFound();

  return (
    <>
      <p className="kicker">Day {day}</p>
      <h1>Day {day} ticks</h1>
      <p>
        <Link href="/days">All seven days</Link>
      </p>
      {rows.length === 0 ? <p>No list covers this day.</p> : null}
      {rows.map((plan) => {
        const fraction = tickFraction(plan.tasks);
        const alert = plan.notes.some((note) => watchWords(note.body)) || plan.tasks.some((task) => watchWords(task.tickNote));
        return (
          <article key={plan.id} className="sheet" style={{ marginTop: "1rem" }}>
            <p className="kicker">
              {plan.patient.name} · {formatDay(dateForDay(plan.startDate, day))}
            </p>
            <h2>
              <Link href={`/plans/${plan.id}`}>{plan.procedureName}</Link>
            </h2>
            <Fraction done={fraction.done} total={fraction.total} />
            <p>Ticks done / tasks on this day.</p>
            <ClinicAlert show={alert} />
            <TickList tasks={plan.tasks} back={`/days/${day}?plan=${plan.id}`} locked={plan.status !== "open"} />
            <h3>Notes</h3>
            {plan.notes.length === 0 ? <p className="muted">No note on this day.</p> : null}
            {plan.notes.map((note) => (
              <p key={note.id}>
                <Link href={`/notes/${note.id}`}>{note.body}</Link>
              </p>
            ))}
          </article>
        );
      })}
    </>
  );
}
