"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, validEmail } from "@/lib/validators";
import { getSessionUser } from "@/server/session";

export async function sendMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const subject = cleanText(formData.get("subject"), 120);
  const message = cleanText(formData.get("message"), 2000);
  if (name.length < 2) return { error: "Enter your name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };
  if (subject.length < 2) return { error: "Enter a subject." };
  if (message.length < 8) return { error: "Write a message of at least 8 characters." };

  const user = await getSessionUser();
  const row = await prisma.contactMessage.create({
    data: { name, email, subject, message, userId: user?.id },
  });
  await writeAudit(user?.id ?? null, "contact.create", "ContactMessage", row.id, subject);
  redirect("/contact?sent=1");
}
