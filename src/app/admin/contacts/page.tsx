import Link from "next/link";
import { SavedNote } from "@/components/bits";
import { formatWhen, one } from "@/lib/days";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Messages" };

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("messages.read");
  const query = await searchParams;
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <p className="kicker">Messages</p>
      <h1>Contact form</h1>
      <SavedNote flag={one(query.saved)} text="Message removed." />
      <div className="panel" style={{ overflowX: "auto" }}>
        <table className="ledger">
          <thead>
            <tr>
              <th>Subject</th>
              <th>From</th>
              <th>When</th>
            </tr>
          </thead>
          <tbody>
            {messages.map((message) => (
              <tr key={message.id}>
                <td>
                  <Link href={`/admin/contacts/${message.id}`}>{message.subject}</Link>
                </td>
                <td>
                  {message.name}
                  <div className="muted">{message.email}</div>
                </td>
                <td>{formatWhen(message.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
