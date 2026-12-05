import { prisma } from "@/lib/db";
import { writeAudit } from "@/lib/audit";
import { tickFraction } from "@/lib/progress";
import { listEnabled } from "@/lib/settings";

export function parseProgressPayload(payload: string) {
  let parsed: { planId?: string };
  try {
    parsed = JSON.parse(payload) as { planId?: string };
  } catch {
    throw new Error("RECOVERY_PROGRESS payload is not valid JSON.");
  }
  if (!parsed.planId) throw new Error("RECOVERY_PROGRESS needs a planId.");
  return { planId: parsed.planId };
}

async function scorePlan(planId: string, actorId: string | null) {
  const enabled = await listEnabled();
  const plan = await prisma.plan.findUnique({
    where: { id: planId },
    include: { tasks: true, patient: true },
  });
  if (!plan) throw new Error("That list is no longer on this install.");

  const live = tickFraction(plan.tasks);
  if (!enabled) {
    return `listEnabled is off. Stored score left at ${plan.scoredDone} / ${plan.scoredTotal}. Live ticks are ${live.label}.`;
  }

  const changed = plan.scoredDone !== live.done || plan.scoredTotal !== live.total || !plan.scoredAt;
  await prisma.plan.update({
    where: { id: plan.id },
    data: { scoredDone: live.done, scoredTotal: live.total, scoredAt: new Date() },
  });

  if (changed && plan.patient.notifyOnProgress) {
    await prisma.notification.create({
      data: {
        userId: plan.patientId,
        title: "Stored list progress",
        body: `The stored score for ${plan.procedureName} is ${live.label}.`,
      },
    });
  }

  await writeAudit(actorId, "progress.store", "Plan", plan.id, `${plan.procedureName}: ${live.label}.`);
  return live.label;
}

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== "RECOVERY_PROGRESS") {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  const parsed = parseProgressPayload(payload);
  return scorePlan(parsed.planId, actorId);
}

export async function enqueueRecoveryProgress(planId: string, createdById: string) {
  const pending = await prisma.job.findMany({
    where: { type: "RECOVERY_PROGRESS", status: "pending" },
    select: { id: true, payload: true },
  });
  const duplicate = pending.some((job) => {
    try {
      const parsed = JSON.parse(job.payload) as { planId?: string };
      return parsed.planId === planId;
    } catch {
      return false;
    }
  });
  if (duplicate) return null;

  return prisma.job.create({
    data: {
      type: "RECOVERY_PROGRESS",
      payload: JSON.stringify({ planId }),
      status: "pending",
      runAt: new Date(),
      createdById,
    },
  });
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
