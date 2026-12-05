import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  await requireDesk();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  return (
    <>
      <p className="kicker">Permissions</p>
      <h1>Permission catalog</h1>
      <p>This page lists keys. Editing which role holds them is an admin action on the role page. Staff cannot save that form.</p>
      <div className="panel" style={{ overflowX: "auto" }}>
        <table className="ledger">
          <thead>
            <tr>
              <th>Key</th>
              <th>Name</th>
              <th>What it allows</th>
            </tr>
          </thead>
          <tbody>
            {permissions.map((permission) => (
              <tr key={permission.id}>
                <td>{permission.key}</td>
                <td>{permission.name}</td>
                <td>{permission.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
