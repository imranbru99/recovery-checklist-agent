import { notFound } from "next/navigation";
import { formatWhen } from "@/lib/days";
import { prisma } from "@/lib/db";
import { deleteContact } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Message" };

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("messages.read");
  const { id } = await params;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();
  return (
    <>
      <p className="kicker">{formatWhen(message.createdAt)}</p>
      <h1>{message.subject}</h1>
      <p>
        {message.name} · {message.email}
      </p>
      <div className="panel">
        <p>{message.message}</p>
      </div>
      <form action={deleteContact} style={{ marginTop: "0.8rem" }}>
        <input type="hidden" name="id" value={message.id} />
        <button className="btn btn-bad" type="submit">
          Delete message
        </button>
      </form>
    </>
  );
}
