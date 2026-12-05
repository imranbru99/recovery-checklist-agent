import { SavedNote } from "@/components/bits";
import { ClinicAlert } from "@/components/bits";
import { watchWords } from "@/lib/alert";
import { formatWhen, one } from "@/lib/days";
import { prisma } from "@/lib/db";
import { markAllRead, markNotification } from "@/server/admin-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const notes = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <p className="kicker">Notices</p>
      <h1>In-app notices</h1>
      <SavedNote flag={one(query.saved)} text="Notices updated." />
      <form action={markAllRead}>
        <button className="btn btn-ghost" type="submit">
          Mark all read
        </button>
      </form>
      <div className="fields" style={{ marginTop: "1rem" }}>
        {notes.map((note) => (
          <article key={note.id} className="panel">
            <p className="kicker">
              {note.read ? "Read" : "Unread"} · {formatWhen(note.createdAt)}
            </p>
            <h2>{note.title}</h2>
            <p>{note.body}</p>
            <ClinicAlert show={watchWords(note.body) || note.body === "contact your clinic or emergency services."} />
            {note.read ? null : (
              <form action={markNotification}>
                <input type="hidden" name="id" value={note.id} />
                <button className="btn" type="submit">
                  Mark read
                </button>
              </form>
            )}
          </article>
        ))}
        {notes.length === 0 ? <p>No notices yet.</p> : null}
      </div>
    </>
  );
}
