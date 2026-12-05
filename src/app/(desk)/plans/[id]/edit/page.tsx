import { notFound } from "next/navigation";
import { PlanForm } from "@/components/forms";
import { activePeople } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Edit list" };

export default async function EditPlanPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("plans.write.all");
  const { id } = await params;
  const [plan, patients] = await Promise.all([
    prisma.plan.findUnique({ where: { id } }),
    activePeople(),
  ]);
  if (!plan) notFound();
  return (
    <>
      <p className="kicker">Edit list</p>
      <h1>Names on the clipboard</h1>
      <p className="lede">Change the procedure name, the clinic name, the first day, or whether the list is open. This does not change treatment.</p>
      <div className="panel">
        <PlanForm
          id={plan.id}
          patients={patients}
          procedureName={plan.procedureName}
          clinicName={plan.clinicName}
          startDate={plan.startDate}
          status={plan.status}
          patientId={plan.patientId}
        />
      </div>
    </>
  );
}
