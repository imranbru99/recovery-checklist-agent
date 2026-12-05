import Link from "next/link";
import { ErrorNote, SavedNote } from "@/components/bits";
import { formatWhen, one } from "@/lib/days";
import { prisma } from "@/lib/db";
import { runJobs } from "@/server/admin-actions";
import { can, requirePermission } from "@/server/session";

export const metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("jobs.read");
  const query = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <>
      <p className="kicker">Jobs</p>
      <h1>RECOVERY_PROGRESS</h1>
      <SavedNote flag={one(query.saved)} text={`Completed ${one(query.saved)} job(s).`} />
      <ErrorNote
        text={
          one(query.error) === "duplicate"
            ? "That list already has a pending score job."
            : one(query.error) === "missing"
              ? "That list was not found."
              : ""
        }
      />
      <p>The handler stores ticks done / tasks when listEnabled is on. If the flag is off, the job finishes without changing the stored score.</p>
      {can(actor, "jobs.process") ? (
        <form action={runJobs}>
          <button className="btn" type="submit">
            Run due jobs
          </button>
        </form>
      ) : null}
      <div className="panel" style={{ overflowX: "auto", marginTop: "1rem" }}>
        <table className="ledger">
          <thead>
            <tr>
              <th>Type</th>
              <th>Status</th>
              <th>When</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link href={`/admin/jobs/${job.id}`}>{job.type}</Link>
                </td>
                <td>{job.status}</td>
                <td>{formatWhen(job.runAt)}</td>
                <td>{job.result || job.lastError || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
