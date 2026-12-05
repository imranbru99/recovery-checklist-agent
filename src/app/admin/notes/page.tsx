import Link from "next/link";
import { ClinicAlert } from "@/components/bits";
import { watchWords } from "@/lib/alert";
import { formatWhen, one } from "@/lib/days";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All notes" };

export default async function AdminNotesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("plans.read.all");
  const query = await searchParams;
  const onlyAlert = one(query.alert) === "1";
  const notes = await prisma.dayNote.findMany({
    where: onlyAlert ? { alert: true } : {},
    include: { plan: true, author: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <p className="kicker">Notes</p>
      <h1>Day notes</h1>
      <p className="row-actions">
        <Link href="/admin/notes">All</Link>
        <Link href="/admin/notes?alert=1">Watch words only</Link>
      </p>
      <div className="fields">
        {notes.map((note) => (
          <article key={note.id} className="panel">
            <p className="kicker">
              {note.plan.procedureName} · day {note.dayIndex} · {formatWhen(note.createdAt)}
            </p>
            <p>{note.body}</p>
            <ClinicAlert show={watchWords(note.body)} />
            <Link href={`/notes/${note.id}`}>Open</Link>
          </article>
        ))}
        {notes.length === 0 ? <p>No notes in this filter.</p> : null}
      </div>
    </>
  );
}
