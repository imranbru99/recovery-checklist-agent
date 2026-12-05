import Link from "next/link";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Roles" };

export default async function RolesPage() {
  const actor = await requireDesk();
  const roles = await prisma.role.findMany({
    include: { _count: { select: { users: true, permissions: true } } },
    orderBy: { name: "asc" },
  });
  const editor = can(actor, "roles.write");
  return (
    <>
      <p className="kicker">Roles</p>
      <h1>Who can do what</h1>
      <p>{editor ? "Admins can edit permissions." : "Staff can read roles. Staff cannot edit them."}</p>
      <div className="panel" style={{ overflowX: "auto" }}>
        <table className="ledger">
          <thead>
            <tr>
              <th>Role</th>
              <th>People</th>
              <th>Permissions</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role.id}>
                <td>{role.name}</td>
                <td>{role._count.users}</td>
                <td>{role.name === "ADMIN" ? "All, in code" : role._count.permissions}</td>
                <td>
                  {editor && role.name !== "ADMIN" ? <Link href={`/admin/roles/${role.id}`}>Edit permissions</Link> : "View only"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
