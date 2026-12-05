import { PlanForm } from "@/components/forms";
import { activePeople } from "@/lib/access";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Open a list" };

export default async function NewPlanPage() {
  await requirePermission("plans.write.all");
  const patients = await activePeople();
  return (
    <>
      <p className="kicker">New list</p>
      <h1>Open a seven-day list</h1>
      <p className="lede">
        Type the procedure name the clinic already uses. The form adds tick labels only. It does not add surgical steps
        or a treatment change.
      </p>
      <div className="panel">
        <PlanForm patients={patients} clinicName="Sample Clinic" />
      </div>
    </>
  );
}
