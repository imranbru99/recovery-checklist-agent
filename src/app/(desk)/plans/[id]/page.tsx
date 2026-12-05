import Link from "next/link";
import { notFound } from "next/navigation";
import { ClinicAlert, ErrorNote, Fraction, SavedNote, StandingLine } from "@/components/bits";
import { PrintButton } from "@/components/print-button";
import { TickList } from "@/components/tick-list";
import { canViewPlan, canWriteAllPlans } from "@/lib/access";
import { watchWords } from "@/lib/alert";
import { dateForDay, formatDay, one, todayIndex } from "@/lib/days";
import { prisma } from "@/lib/db";
import { TASK_KINDS } from "@/lib/kinds";
import { tickFraction } from "@/lib/progress";
import { addTask, enqueuePlanProgress } from "@/server/list-actions";
import { can, requireUser } from "@/server/session";

export const metadata = { title: "List" };

const errors: Record<string, string> = {
  closed: "This list is closed, so ticks stay as they are.",
  task: "Check the day and the label.",
};

export default async function PlanDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const plan = await prisma.plan.findUnique({
    where: { id },
    include: {
      tasks: { orderBy: [{ dayIndex: "asc" }, { sortOrder: "asc" }] },
      notes: { orderBy: { createdAt: "desc" } },
      patient: true,
      openedBy: true,
    },
  });
  if (!plan || !canViewPlan(user, plan.patientId)) notFound();
  const fraction = tickFraction(plan.tasks);
  const day = todayIndex(plan.startDate, plan.dayCount);
  const desk = canWriteAllPlans(user);
  const locked = plan.status !== "open";
  const alert = plan.notes.some((note) => watchWords(note.body)) || plan.tasks.some((task) => watchWords(task.tickNote));

  return (
    <>
      <p className="kicker">
        {plan.clinicName} · {plan.patient.name} · {plan.status}
      </p>
      <h1>{plan.procedureName}</h1>
      <SavedNote flag={one(query.saved)} text="Saved." />
      <ErrorNote text={errors[one(query.error)] || ""} />
      <StandingLine />
      <Fraction done={fraction.done} total={fraction.total} />
      <p>
        Ticks done / tasks. Today is day {day}, {formatDay(dateForDay(plan.startDate, day))}.
        {plan.scoredAt ? ` Last stored job score: ${plan.scoredDone} / ${plan.scoredTotal}.` : " No stored job score yet."}
      </p>
      <ClinicAlert show={alert} />
      <div className="row-actions no-print">
        <PrintButton />
        <Link className="btn btn-ghost" href={`/notes/new?plan=${plan.id}`}>
          Add a day note
        </Link>
        {desk ? (
          <Link className="btn btn-ghost" href={`/plans/${plan.id}/edit`}>
            Edit names
          </Link>
        ) : null}
        {can(user, "jobs.process") ? (
          <form action={enqueuePlanProgress}>
            <input type="hidden" name="planId" value={plan.id} />
            <button className="btn btn-ghost" type="submit">
              Queue progress job
            </button>
          </form>
        ) : null}
      </div>
      {Array.from({ length: plan.dayCount }, (_, index) => index + 1).map((dayIndex) => (
        <section key={dayIndex} style={{ marginTop: "1rem" }}>
          <h2>
            <Link href={`/days/${dayIndex}?plan=${plan.id}`}>Day {dayIndex}</Link>
            <span className="muted"> · {formatDay(dateForDay(plan.startDate, dayIndex))}</span>
          </h2>
          <TickList
            tasks={plan.tasks.filter((task) => task.dayIndex === dayIndex)}
            back={`/plans/${plan.id}`}
            locked={locked}
          />
        </section>
      ))}
      <section style={{ marginTop: "1.2rem" }}>
        <h2>Day notes</h2>
        {plan.notes.length === 0 ? <p>No notes yet.</p> : null}
        {plan.notes.map((note) => (
          <article key={note.id} className="panel" style={{ marginBottom: "0.6rem" }}>
            <p className="kicker">Day {note.dayIndex}</p>
            <p>{note.body}</p>
            <ClinicAlert show={watchWords(note.body)} />
            <Link href={`/notes/${note.id}`}>Open note</Link>
          </article>
        ))}
      </section>
      {desk && !locked ? (
        <section className="panel" style={{ marginTop: "1rem" }}>
          <h2>Add a clinic label</h2>
          <p className="muted">A short label only. Do not type care steps into this box.</p>
          <form className="fields" action={addTask}>
            <input type="hidden" name="planId" value={plan.id} />
            <div className="inline-fields">
              <label>
                Day
                <select name="dayIndex" defaultValue={String(day)}>
                  {Array.from({ length: plan.dayCount }, (_, index) => (
                    <option key={index + 1} value={index + 1}>
                      Day {index + 1}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Kind
                <select name="kind" defaultValue="other">
                  {TASK_KINDS.map((kind) => (
                    <option key={kind.key} value={kind.key}>
                      {kind.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Label
              <input name="label" required minLength={2} maxLength={80} />
            </label>
            <button className="btn" type="submit">
              Add tick
            </button>
          </form>
        </section>
      ) : null}
      <p className="muted">Opened by {plan.openedBy?.name || "the desk"}.</p>
    </>
  );
}
