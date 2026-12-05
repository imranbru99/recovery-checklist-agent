import Link from "next/link";
import { prisma } from "@/lib/db";
import { tickFraction } from "@/lib/progress";
import { listEnabled } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Desk overview" };

export default async function AdminHomePage() {
  await requireDesk();
  const [plans, notes, jobs, users, enabled] = await Promise.all([
    prisma.plan.findMany({ where: { status: "open" }, include: { tasks: true } }),
    prisma.dayNote.count({ where: { alert: true } }),
    prisma.job.count({ where: { status: "pending", type: "RECOVERY_PROGRESS" } }),
    prisma.user.count({ where: { active: true } }),
    listEnabled(),
  ]);
  const tasks = plans.flatMap((plan) => plan.tasks);
  const fraction = tickFraction(tasks);
  return (
    <>
      <p className="kicker">Overview</p>
      <h1>Clinic desk</h1>
      <p className="lede">
        Open lists, live ticks, and the progress queue. listEnabled is {enabled ? "on" : "off"}. The flag controls
        whether RECOVERY_PROGRESS stores a score. Live ticks stay visible either way.
      </p>
      <div className="stat-row">
        <article className="stat panel">
          <b>{plans.length}</b>
          Open lists
        </article>
        <article className="stat panel">
          <b>
            {fraction.done} / {fraction.total}
          </b>
          Ticks done / tasks
        </article>
        <article className="stat panel">
          <b>{notes}</b>
          Notes with a watch word
        </article>
        <article className="stat panel">
          <b>{jobs}</b>
          Pending score jobs
        </article>
      </div>
      <p className="muted">{users} active accounts.</p>
      <div className="row-actions">
        <Link className="btn" href="/plans/new">
          Open a list
        </Link>
        <Link className="btn btn-ghost" href="/admin/jobs">
          Progress jobs
        </Link>
        <Link className="btn btn-ghost" href="/admin/notes">
          Watched notes
        </Link>
      </div>
    </>
  );
}
