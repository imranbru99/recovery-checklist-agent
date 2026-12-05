import { NextResponse } from "next/server";
import { planWhere } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });
  if (!can(user, "plans.read.own") && !can(user, "plans.read.all")) {
    return new NextResponse("Not allowed.", { status: 403 });
  }
  const tasks = await prisma.task.findMany({
    where: { plan: planWhere(user) },
    include: { plan: { include: { patient: true } } },
    orderBy: [{ dayIndex: "asc" }, { sortOrder: "asc" }],
  });
  const rows = [
    ["procedure", "clinic", "patient", "email", "day", "label", "kind", "done", "doneAt", "tickNote"],
    ...tasks.map((task) => [
      task.plan.procedureName,
      task.plan.clinicName,
      task.plan.patient.name,
      task.plan.patient.email,
      task.dayIndex,
      task.label,
      task.kind,
      task.done ? "yes" : "no",
      task.doneAt ? task.doneAt.toISOString() : "",
      task.tickNote,
    ]),
  ];
  return new NextResponse(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="aftercare-tasks.csv"',
    },
  });
}
