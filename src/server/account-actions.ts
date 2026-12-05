"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanText } from "@/lib/validators";
import { requireUser } from "@/server/session";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = cleanText(formData.get("name"), 80);
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 200);
  if (name.length < 2) return { error: "Enter a name of at least 2 characters." };

  await prisma.user.update({ where: { id: user.id }, data: { name, phone, address } });
  await writeAudit(user.id, "profile.update", "User", user.id, `Updated profile for ${user.email}.`);
  revalidatePath("/profile");
  redirect("/profile?saved=1");
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const current = String(formData.get("current") || "");
  const next = String(formData.get("next") || "");
  if (next.length < 8 || next.length > 72) return { error: "Use a new password of 8 to 72 characters." };

  const row = await prisma.user.findUnique({ where: { id: user.id } });
  if (!row) return { error: "That account is not available." };
  const match = await bcrypt.compare(current, row.passwordHash);
  if (!match) return { error: "The current password does not match." };

  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next, 10) } });
  await writeAudit(user.id, "profile.password", "User", user.id, "Changed password.");
  redirect("/profile?saved=password");
}

export async function updatePreferences(formData: FormData) {
  const user = await requireUser();
  const notifyOnProgress = formData.get("notifyOnProgress") === "on";
  await prisma.user.update({ where: { id: user.id }, data: { notifyOnProgress } });
  await writeAudit(user.id, "profile.preferences", "User", user.id, `Progress notices ${notifyOnProgress ? "on" : "off"}.`);
  revalidatePath("/settings");
  redirect("/settings?saved=1");
}
