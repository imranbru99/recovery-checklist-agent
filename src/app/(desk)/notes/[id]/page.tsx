import Link from "next/link";
import { notFound } from "next/navigation";
import { ClinicAlert } from "@/components/bits";
import { NoteForm } from "@/components/forms";
import { canEditNote, canViewPlan } from "@/lib/access";
import { watchWords } from "@/lib/alert";
import { formatWhen } from "@/lib/days";
import { prisma } from "@/lib/db";
import { deleteDayNote } from "@/server/list-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Note" };

export default async function NoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const note = await prisma.dayNote.findUnique({
    where: { id },
    include: { plan: true, author: true },
  });
  if (!note || !canViewPlan(user, note.plan.patientId)) notFound();
  const editable = note.plan.status === "open" && canEditNote(user, note.authorId, note.plan.patientId);
  return (
    <>
      <p className="kicker">
        Day {note.dayIndex} · {note.author.name} · {formatWhen(note.createdAt)}
      </p>
      <h1>Day note</h1>
      <p>
        On <Link href={`/plans/${note.planId}`}>{note.plan.procedureName}</Link>
      </p>
      <div className="panel">
        <p>{note.body}</p>
        <ClinicAlert show={watchWords(note.body)} />
      </div>
      {editable ? (
        <div className="panel" style={{ marginTop: "1rem" }}>
          <h2>Edit note</h2>
          <NoteForm id={note.id} planId={note.planId} dayIndex={note.dayIndex} dayCount={note.plan.dayCount} body={note.body} />
          <form action={deleteDayNote} style={{ marginTop: "0.8rem" }}>
            <input type="hidden" name="id" value={note.id} />
            <button className="btn btn-bad" type="submit">
              Remove note
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}
