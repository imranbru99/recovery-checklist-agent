import { SavedNote } from "@/components/bits";
import { formatWhen, one } from "@/lib/days";
import { prisma } from "@/lib/db";
import { markNotification } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All notices" };

export default async function AdminNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("notifications.read");
  const query = await searchParams;
  const notes = await prisma.notification.findMany({
    include: { user: { select: { email: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <>
      <p className="kicker">Notices</p>
      <h1>Notices on every account</h1>
      <SavedNote flag={one(query.saved)} text="Notice marked read." />
      <div className="fields">
        {notes.map((note) => (
          <article key={note.id} className="panel">
            <p className="kicker">
              {note.user.email} · {note.read ? "Read" : "Unread"} · {formatWhen(note.createdAt)}
            </p>
            <h2>{note.title}</h2>
            <p>{note.body}</p>
            {note.read ? null : (
              <form action={markNotification}>
                <input type="hidden" name="id" value={note.id} />
                <input type="hidden" name="scope" value="admin" />
                <button className="btn btn-ghost" type="submit">
                  Mark read
                </button>
              </form>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
