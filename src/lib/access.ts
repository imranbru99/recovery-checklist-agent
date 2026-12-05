import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import type { Prisma } from "@prisma/client";

export function seesAllPlans(user: SessionUser) {
  return can(user, "plans.read.all");
}

export function canWriteAllPlans(user: SessionUser) {
  return can(user, "plans.write.all");
}

export function canTickOwn(user: SessionUser) {
  return can(user, "plans.write.own") || can(user, "plans.write.all");
}

export function planWhere(user: SessionUser): Prisma.PlanWhereInput {
  return seesAllPlans(user) ? {} : { patientId: user.id };
}

export function canViewPlan(user: SessionUser, patientId: string) {
  if (seesAllPlans(user)) return true;
  return can(user, "plans.read.own") && user.id === patientId;
}

export function canTickPlan(user: SessionUser, patientId: string) {
  if (canWriteAllPlans(user)) return true;
  return can(user, "plans.write.own") && user.id === patientId;
}

export function canEditNote(user: SessionUser, authorId: string, patientId: string) {
  if (canWriteAllPlans(user)) return true;
  return can(user, "plans.write.own") && (user.id === authorId || user.id === patientId);
}

export async function activePeople() {
  return prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
}
