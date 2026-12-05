import { notFound } from "next/navigation";
import { ErrorNote, SavedNote } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { one } from "@/lib/days";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { deleteUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Account" };

const errors: Record<string, string> = {
  confirm: "Tick the box before deleting an account.",
  self: "You cannot delete the account you are signed in with.",
  "last-admin": "Keep at least one admin account.",
};

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const person = await prisma.user.findUnique({
    where: { id },
    include: { role: true, _count: { select: { plans: true } } },
  });
  if (!person) notFound();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const canWrite = can(actor, "users.write") && (actor.role === "ADMIN" || person.role.name !== "ADMIN");
  return (
    <>
      <p className="kicker">{person.role.name}</p>
      <h1>{person.name}</h1>
      <SavedNote flag={one(query.saved)} text="Account saved." />
      <ErrorNote text={errors[one(query.error)] || ""} />
      <p className="muted">
        {person.email} · {person._count.plans} lists
      </p>
      {canWrite ? (
        <div className="panel">
          <UserForm
            actorRole={actor.role}
            roles={roles}
            user={{
              id: person.id,
              name: person.name,
              email: person.email,
              phone: person.phone,
              address: person.address,
              active: person.active,
              roleId: person.roleId,
            }}
          />
        </div>
      ) : (
        <p>You can view this account. Staff cannot edit an admin.</p>
      )}
      {can(actor, "users.delete") ? (
        <form action={deleteUser} className="panel" style={{ marginTop: "1rem" }}>
          <h2>Delete account</h2>
          <p>Deleting removes the account and its lists. Staff do not have this button.</p>
          <input type="hidden" name="id" value={person.id} />
          <label>
            <span>
              <input type="checkbox" name="confirm" /> I understand this removes the account
            </span>
          </label>
          <button className="btn btn-bad" type="submit">
            Delete account
          </button>
        </form>
      ) : (
        <p className="muted">Staff cannot delete users.</p>
      )}
    </>
  );
}
