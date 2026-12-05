import Link from "next/link";
import { notFound } from "next/navigation";
import { ClinicAlert, ErrorNote, SavedNote } from "@/components/bits";
import { canTickPlan, canViewPlan, canWriteAllPlans } from "@/lib/access";
import { watchWords } from "@/lib/alert";
import { formatWhen, one } from "@/lib/days";
import { prisma } from "@/lib/db";
import { TASK_KINDS, kindLabel } from "@/lib/kinds";
import { deleteTask, saveTickNote, toggleTask, updateTask } from "@/server/list-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Tick" };

export default async function TaskDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const task = await prisma.task.findUnique({
    where: { id },
    include: { plan: { include: { patient: true } } },
  });
  if (!task || !canViewPlan(user, task.plan.patientId)) notFound();
  const locked = task.plan.status !== "open";
  const canTick = canTickPlan(user, task.plan.patientId) && !locked;
  const desk = canWriteAllPlans(user);

  return (
    <>
      <p className="kicker">
        Day {task.dayIndex} · {kindLabel(task.kind)} · {task.plan.patient.name}
      </p>
      <h1>{task.label}</h1>
      <SavedNote flag={one(query.saved)} text="Label saved." />
      <ErrorNote text={one(query.error) === "label" ? "Check the label and the day." : ""} />
      <p>
        On <Link href={`/plans/${task.planId}`}>{task.plan.procedureName}</Link>. Status: {task.done ? "ticked" : "open"}.
        {task.doneAt ? ` Marked ${formatWhen(task.doneAt)}.` : ""}
      </p>
      {canTick ? (
        <form action={toggleTask}>
          <input type="hidden" name="taskId" value={task.id} />
          <input type="hidden" name="back" value={`/tasks/${task.id}`} />
          <button className="btn" type="submit">
            {task.done ? "Untick" : "Tick"}
          </button>
        </form>
      ) : (
        <p className="muted">{locked ? "The list is closed." : "You can read this tick."}</p>
      )}
      <section className="panel" style={{ marginTop: "1rem" }}>
        <h2>Tick note</h2>
        {task.tickNote ? <p>{task.tickNote}</p> : <p className="muted">No note on this tick.</p>}
        <ClinicAlert show={watchWords(task.tickNote)} />
        {canTick ? (
          <form className="fields" action={saveTickNote}>
            <input type="hidden" name="taskId" value={task.id} />
            <label>
              Note
              <textarea name="tickNote" defaultValue={task.tickNote} maxLength={500} />
            </label>
            <button className="btn" type="submit">
              Save tick note
            </button>
          </form>
        ) : null}
      </section>
      {desk ? (
        <section className="panel" style={{ marginTop: "1rem" }}>
          <h2>Clinic label</h2>
          <p className="muted">Rename the box. Do not type surgical steps or a dose change.</p>
          <form className="fields" action={updateTask}>
            <input type="hidden" name="taskId" value={task.id} />
            <label>
              Label
              <input name="label" defaultValue={task.label} required minLength={2} maxLength={80} />
            </label>
            <div className="inline-fields">
              <label>
                Kind
                <select name="kind" defaultValue={task.kind}>
                  {TASK_KINDS.map((kind) => (
                    <option key={kind.key} value={kind.key}>
                      {kind.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Day
                <select name="dayIndex" defaultValue={String(task.dayIndex)}>
                  {Array.from({ length: task.plan.dayCount }, (_, index) => (
                    <option key={index + 1} value={index + 1}>
                      Day {index + 1}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <button className="btn" type="submit">
              Save label
            </button>
          </form>
          <form action={deleteTask} style={{ marginTop: "0.8rem" }}>
            <input type="hidden" name="taskId" value={task.id} />
            <button className="btn btn-bad" type="submit">
              Remove this tick
            </button>
          </form>
        </section>
      ) : null}
    </>
  );
}
