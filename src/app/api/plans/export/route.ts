import { NextResponse } from "next/server";
import { planWhere } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { isoDate } from "@/lib/days";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { tickFraction } from "@/lib/progress";
import { getSessionUser } from "@/server/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });
  if (!can(user, "plans.read.own") && !can(user, "plans.read.all")) {
    return new NextResponse("Not allowed.", { status: 403 });
  }
  const plans = await prisma.plan.findMany({
    where: planWhere(user),
    include: { patient: true, tasks: true },
    orderBy: { startDate: "desc" },
  });
  const rows = [
    ["procedure", "clinic", "patient", "email", "start", "status", "liveDone", "liveTotal", "storedDone", "storedTotal"],
    ...plans.map((plan) => {
      const live = tickFraction(plan.tasks);
      return [
        plan.procedureName,
        plan.clinicName,
        plan.patient.name,
        plan.patient.email,
        isoDate(plan.startDate),
        plan.status,
        live.done,
        live.total,
        plan.scoredDone,
        plan.scoredTotal,
      ];
    }),
  ];
  return new NextResponse(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="aftercare-plans.csv"',
    },
  });
}
