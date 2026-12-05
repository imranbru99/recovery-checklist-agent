import { notFound } from "next/navigation";
import { SavedNote } from "@/components/bits";
import { RoleForm } from "@/components/forms";
import { one } from "@/lib/days";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Edit role" };

export default async function RoleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("roles.write");
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  return (
    <>
      <p className="kicker">Role</p>
      <h1>{role.name}</h1>
      <SavedNote flag={one(query.saved)} text="Permissions saved." />
      <p>{role.description}</p>
      {role.name === "ADMIN" ? (
        <p>The admin role is allowed every action in code. Its checklist is not edited here.</p>
      ) : (
        <RoleForm
          roleId={role.id}
          permissions={permissions}
          selected={role.permissions.map((row) => row.permissionId)}
        />
      )}
    </>
  );
}
