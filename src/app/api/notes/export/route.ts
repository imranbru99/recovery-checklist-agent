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
  const notes = await prisma.dayNote.findMany({
    where: { plan: planWhere(user) },
    include: { plan: { include: { patient: true } }, author: true },
    orderBy: { createdAt: "desc" },
  });
  const rows = [
    ["procedure", "patient", "author", "day", "alert", "createdAt", "body"],
    ...notes.map((note) => [
      note.plan.procedureName,
      note.plan.patient.name,
      note.author.name,
      note.dayIndex,
      note.alert ? "yes" : "no",
      note.createdAt.toISOString(),
      note.body,
    ]),
  ];
  return new NextResponse(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="aftercare-notes.csv"',
    },
  });
}
