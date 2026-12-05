import Link from "next/link";
import { SavedNote } from "@/components/bits";
import { one } from "@/lib/days";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Accounts" };

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("users.read");
  const query = await searchParams;
  const q = one(query.q).trim();
  const users = await prisma.user.findMany({
    where: q ? { OR: [{ email: { contains: q } }, { name: { contains: q } }] } : {},
    include: { role: true },
    orderBy: { name: "asc" },
  });
  return (
    <>
      <p className="kicker">Accounts</p>
      <h1>People on this install</h1>
      <SavedNote flag={one(query.saved)} text="Account removed." />
      <p>
        <Link className="btn" href="/admin/users/new">
          New account
        </Link>
      </p>
      <form method="get" className="inline-fields">
        <label>
          Search
          <input name="q" defaultValue={q} />
        </label>
        <button className="btn" type="submit">
          Search
        </button>
      </form>
      <div className="panel" style={{ overflowX: "auto" }}>
        <table className="ledger">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Active</th>
            </tr>
          </thead>
          <tbody>
            {users.map((person) => (
              <tr key={person.id}>
                <td>
                  <Link href={`/admin/users/${person.id}`}>{person.name}</Link>
                </td>
                <td>{person.email}</td>
                <td>{person.role.name}</td>
                <td>{person.active ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
