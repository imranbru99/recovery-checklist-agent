import Link from "next/link";
import { notFound } from "next/navigation";
import { formatWhen } from "@/lib/days";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Job" };

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  return (
    <>
      <p className="kicker">{job.status}</p>
      <h1>{job.type}</h1>
      <p>
        Attempts {job.attempts}. Run at {formatWhen(job.runAt)}. Created {formatWhen(job.createdAt)} by{" "}
        {job.createdBy?.email || "the desk"}.
      </p>
      <section className="panel">
        <h2>Payload</h2>
        <pre style={{ whiteSpace: "pre-wrap" }}>{job.payload}</pre>
      </section>
      <section className="panel" style={{ marginTop: "0.8rem" }}>
        <h2>Result</h2>
        <p>{job.result || "No result yet."}</p>
        {job.lastError ? <p className="note-bad">{job.lastError}</p> : null}
      </section>
      <p>
        <Link href="/admin/jobs">Back to the queue</Link>
      </p>
    </>
  );
}
