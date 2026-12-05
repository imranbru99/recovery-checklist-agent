import Link from "next/link";
import { notFound } from "next/navigation";
import { NoteForm } from "@/components/forms";
import { canTickPlan, planWhere } from "@/lib/access";
import { one, todayIndex } from "@/lib/days";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "New note" };

export default async function NewNotePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const requested = one(query.plan);
  const plans = await prisma.plan.findMany({
    where: { ...planWhere(user), status: "open" },
    orderBy: { startDate: "desc" },
  });
  const visible = plans.filter((plan) => canTickPlan(user, plan.patientId));
  if (visible.length === 0) {
    return (
      <>
        <h1>No open list for a note</h1>
        <p>A day note needs an open list. Ask the desk to open one.</p>
      </>
    );
  }
  const plan = visible.find((item) => item.id === requested) || visible[0];
  if (!plan) notFound();
  return (
    <>
      <p className="kicker">{plan.procedureName}</p>
      <h1>Write a day note</h1>
      {visible.length > 1 ? (
        <p>
          List:{" "}
          {visible.map((item) => (
            <Link key={item.id} href={`/notes/new?plan=${item.id}`} style={{ marginRight: "0.6rem" }}>
              {item.procedureName}
            </Link>
          ))}
        </p>
      ) : null}
      <div className="panel">
        <NoteForm planId={plan.id} dayIndex={todayIndex(plan.startDate, plan.dayCount)} dayCount={plan.dayCount} />
      </div>
    </>
  );
}
