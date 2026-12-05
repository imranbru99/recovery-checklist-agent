import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New account" };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <p className="kicker">Accounts</p>
      <h1>New account</h1>
      <p>Staff can create patient and staff accounts. Staff cannot create an admin, edit roles, or delete a user.</p>
      <div className="panel">
        <UserForm roles={roles} actorRole={actor.role} />
      </div>
    </>
  );
}
