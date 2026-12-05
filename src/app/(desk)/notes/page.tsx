import Link from "next/link";
import { ClinicAlert, SavedNote } from "@/components/bits";
import { planWhere } from "@/lib/access";
import { watchWords } from "@/lib/alert";
import { formatWhen, one } from "@/lib/days";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Day notes" };

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const notes = await prisma.dayNote.findMany({
    where: { plan: planWhere(user) },
    include: { plan: { select: { id: true, procedureName: true } }, author: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <p className="kicker">Notes</p>
      <h1>Day notes</h1>
      <SavedNote flag={one(query.saved)} text={one(query.saved) === "deleted" ? "Note removed." : "Saved."} />
      <p>
        <Link className="btn" href="/notes/new">
          Write a note
        </Link>
      </p>
      <div className="fields">
        {notes.map((note) => (
          <article key={note.id} className="panel">
            <p className="kicker">
              Day {note.dayIndex} · {note.author.name} · {formatWhen(note.createdAt)}
            </p>
            <h2>
              <Link href={`/notes/${note.id}`}>{note.plan.procedureName}</Link>
            </h2>
            <p>{note.body}</p>
            <ClinicAlert show={watchWords(note.body)} />
          </article>
        ))}
        {notes.length === 0 ? <p>No day notes yet.</p> : null}
      </div>
    </>
  );
}
