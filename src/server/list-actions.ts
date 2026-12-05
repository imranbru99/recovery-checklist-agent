"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canTickPlan, canViewPlan, canWriteAllPlans } from "@/lib/access";
import { watchWords } from "@/lib/alert";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueRecoveryProgress } from "@/lib/jobs";
import { TASK_KINDS } from "@/lib/kinds";
import type { FormState } from "@/lib/types";
import { cleanText, parseDayIndex, parsePlanFields, parseTaskFields } from "@/lib/validators";
import { requirePermission, requireUser } from "@/server/session";

function refresh(planId: string) {
  revalidatePath("/dashboard");
  revalidatePath("/plans");
  revalidatePath(`/plans/${planId}`);
  revalidatePath("/tasks");
  revalidatePath("/notes");
  revalidatePath("/progress");
  revalidatePath("/days");
}

export async function toggleTask(formData: FormData) {
  const user = await requireUser();
  const id = cleanText(formData.get("taskId"), 80);
  const task = await prisma.task.findUnique({ where: { id }, include: { plan: true } });
  if (!task || !canTickPlan(user, task.plan.patientId)) redirect("/forbidden");
  if (task.plan.status !== "open") redirect(`/plans/${task.planId}?error=closed`);

  const done = !task.done;
  await prisma.task.update({
    where: { id },
    data: { done, doneAt: done ? new Date() : null },
  });
  await writeAudit(user.id, done ? "task.tick" : "task.untick", "Task", id, `${task.label} on day ${task.dayIndex}.`);
  refresh(task.planId);
  const back = String(formData.get("back") || "");
  const safe = back.startsWith("/") && !back.startsWith("//") && !back.includes("\\") ? back : `/plans/${task.planId}`;
  redirect(safe);
}

export async function saveTickNote(formData: FormData) {
  const user = await requireUser();
  const id = cleanText(formData.get("taskId"), 80);
  const tickNote = cleanText(formData.get("tickNote"), 500);
  const task = await prisma.task.findUnique({ where: { id }, include: { plan: true } });
  if (!task || !canTickPlan(user, task.plan.patientId)) redirect("/forbidden");
  if (task.plan.status !== "open") redirect(`/plans/${task.planId}?error=closed`);

  await prisma.task.update({ where: { id }, data: { tickNote } });
  await writeAudit(user.id, "task.note", "Task", id, tickNote.slice(0, 180));
  refresh(task.planId);
  redirect(`/tasks/${id}`);
}

export async function saveDayNote(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = cleanText(formData.get("id"), 80);
  const planId = cleanText(formData.get("planId"), 80);
  const body = cleanText(formData.get("body"), 2000);
  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  if (!plan || !canTickPlan(user, plan.patientId)) return { error: "That list is not open to you." };
  if (plan.status !== "open") return { error: "This list is closed. Notes stay as they were." };
  const dayIndex = parseDayIndex(formData.get("dayIndex"), plan.dayCount);
  if (!dayIndex) return { error: "Choose a day on this list." };
  if (body.length < 2) return { error: "Write the note." };

  const alert = watchWords(body);
  if (id) {
    const existing = await prisma.dayNote.findUnique({ where: { id } });
    if (!existing || existing.planId !== plan.id) return { error: "That note was not found." };
    if (existing.authorId !== user.id && !canWriteAllPlans(user)) return { error: "You can edit your own notes." };
    await prisma.dayNote.update({ where: { id }, data: { body, dayIndex, alert } });
    await writeAudit(user.id, "note.update", "DayNote", id, `Day ${dayIndex}.`);
    refresh(plan.id);
    redirect(`/notes/${id}`);
  }

  const note = await prisma.dayNote.create({
    data: { planId: plan.id, authorId: user.id, dayIndex, body, alert },
  });
  if (alert) {
    await prisma.notification.create({
      data: {
        userId: plan.patientId,
        title: `Day ${dayIndex} note`,
        body: "contact your clinic or emergency services.",
      },
    });
  }
  await writeAudit(user.id, "note.create", "DayNote", note.id, `Day ${dayIndex}.`);
  refresh(plan.id);
  redirect(`/notes/${note.id}`);
}

export async function deleteDayNote(formData: FormData) {
  const user = await requireUser();
  const id = cleanText(formData.get("id"), 80);
  const note = await prisma.dayNote.findUnique({ where: { id }, include: { plan: true } });
  if (!note || !canViewPlan(user, note.plan.patientId)) redirect("/forbidden");
  if (note.authorId !== user.id && !canWriteAllPlans(user)) redirect("/forbidden");
  await prisma.dayNote.delete({ where: { id } });
  await writeAudit(user.id, "note.delete", "DayNote", id, `Removed a day ${note.dayIndex} note.`);
  refresh(note.planId);
  redirect("/notes?saved=deleted");
}

export async function savePlan(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requirePermission("plans.write.all");
  const parsed = parsePlanFields(formData);
  if (!parsed.ok) return parsed;
  const patientId = parsed.data.patientId || user.id;
  const patient = await prisma.user.findFirst({ where: { id: patientId, active: true } });
  if (!patient) return { error: "Choose an active account for this list." };

  const plan = await prisma.plan.create({
    data: {
      patientId: patient.id,
      openedById: user.id,
      procedureName: parsed.data.procedureName,
      clinicName: parsed.data.clinicName,
      startDate: parsed.data.startDate,
      dayCount: 7,
      status: "open",
      tasks: {
        create: Array.from({ length: 7 }, (_, index) => index + 1).flatMap((dayIndex) =>
          TASK_KINDS.filter((kind) => kind.key !== "other").map((kind, sortOrder) => ({
            dayIndex,
            label: kind.label,
            kind: kind.key,
            sortOrder,
          })),
        ),
      },
    },
  });
  await writeAudit(user.id, "plan.create", "Plan", plan.id, `${plan.procedureName} for ${patient.email}.`);
  refresh(plan.id);
  redirect(`/plans/${plan.id}?saved=1`);
}

export async function updatePlan(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requirePermission("plans.write.all");
  const id = cleanText(formData.get("id"), 80);
  const parsed = parsePlanFields(formData);
  if (!parsed.ok) return parsed;
  const plan = await prisma.plan.findUnique({ where: { id } });
  if (!plan) return { error: "That list was not found." };

  await prisma.plan.update({
    where: { id },
    data: {
      procedureName: parsed.data.procedureName,
      clinicName: parsed.data.clinicName,
      startDate: parsed.data.startDate,
      status: parsed.data.status,
    },
  });
  await writeAudit(user.id, "plan.update", "Plan", id, parsed.data.procedureName);
  refresh(id);
  redirect(`/plans/${id}?saved=1`);
}

export async function addTask(formData: FormData) {
  const user = await requirePermission("plans.write.all");
  const planId = cleanText(formData.get("planId"), 80);
  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  if (!plan) redirect("/plans");
  const parsed = parseTaskFields(formData, plan.dayCount);
  if (!parsed.ok) redirect(`/plans/${planId}?error=task`);
  const count = await prisma.task.count({ where: { planId, dayIndex: parsed.data.dayIndex } });
  await prisma.task.create({
    data: {
      planId,
      dayIndex: parsed.data.dayIndex,
      label: parsed.data.label,
      kind: parsed.data.kind,
      sortOrder: count,
    },
  });
  await writeAudit(user.id, "task.create", "Plan", planId, parsed.data.label);
  refresh(planId);
  redirect(`/plans/${planId}?saved=task`);
}

export async function updateTask(formData: FormData) {
  const user = await requirePermission("plans.write.all");
  const id = cleanText(formData.get("taskId"), 80);
  const task = await prisma.task.findUnique({ where: { id }, include: { plan: true } });
  if (!task) redirect("/tasks");
  const parsed = parseTaskFields(formData, task.plan.dayCount);
  if (!parsed.ok) redirect(`/tasks/${id}?error=label`);
  await prisma.task.update({
    where: { id },
    data: { label: parsed.data.label, kind: parsed.data.kind, dayIndex: parsed.data.dayIndex },
  });
  await writeAudit(user.id, "task.update", "Task", id, parsed.data.label);
  refresh(task.planId);
  redirect(`/tasks/${id}?saved=1`);
}

export async function deleteTask(formData: FormData) {
  const user = await requirePermission("plans.write.all");
  const id = cleanText(formData.get("taskId"), 80);
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) redirect("/tasks");
  await prisma.task.delete({ where: { id } });
  await writeAudit(user.id, "task.delete", "Task", id, task.label);
  refresh(task.planId);
  redirect(`/plans/${task.planId}?saved=removed`);
}

export async function enqueuePlanProgress(formData: FormData) {
  const user = await requirePermission("jobs.process");
  const planId = cleanText(formData.get("planId"), 80);
  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  if (!plan) redirect("/admin/jobs?error=missing");
  const job = await enqueueRecoveryProgress(plan.id, user.id);
  await writeAudit(user.id, "job.enqueue", "Plan", plan.id, job ? "Queued RECOVERY_PROGRESS." : "A pending score job already exists.");
  redirect(job ? `/admin/jobs/${job.id}` : "/admin/jobs?error=duplicate");
}
