import { ErrorNote, SavedNote } from "@/components/bits";
import { one } from "@/lib/days";
import { prisma } from "@/lib/db";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Media register" };

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <p className="kicker">Media</p>
      <h1>File register</h1>
      <p>Paths are names the desk typed. This register does not store wound photos.</p>
      <SavedNote flag={one(query.saved)} text="Register updated." />
      <ErrorNote text={one(query.error) === "fields" ? "Name is required and the path must start with /." : ""} />
      <div className="panel" style={{ overflowX: "auto" }}>
        <table className="ledger">
          <thead>
            <tr>
              <th>Name</th>
              <th>Path</th>
              <th>Note</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {assets.map((asset) => (
              <tr key={asset.id}>
                <td>{asset.name}</td>
                <td>{asset.path}</td>
                <td>{asset.note}</td>
                <td>
                  <form action={deleteMedia}>
                    <input type="hidden" name="id" value={asset.id} />
                    <button className="btn btn-ghost" type="submit">
                      Remove
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form className="panel fields" action={saveMedia} style={{ marginTop: "1rem" }}>
        <h2>Add a path</h2>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Path
          <input name="path" placeholder="/marks/day-strip.svg" required />
        </label>
        <label>
          MIME
          <input name="mime" defaultValue="image/svg+xml" />
        </label>
        <label>
          Note
          <input name="note" />
        </label>
        <button className="btn" type="submit">
          Add to register
        </button>
      </form>
    </>
  );
}
