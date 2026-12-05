"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { processDueJobs } from "@/lib/jobs";
import { can } from "@/lib/permissions";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, slugify, validEmail } from "@/lib/validators";
import { requirePermission, requireUser } from "@/server/session";

export async function saveUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("users.write");
  const id = cleanText(formData.get("id"), 80);
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 200);
  const roleId = cleanText(formData.get("roleId"), 80);
  const active = formData.get("active") === "on";
  const password = String(formData.get("password") || "");

  if (name.length < 2) return { error: "Enter a name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };

  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) return { error: "Choose a role." };
  if (actor.role !== "ADMIN" && (role.name === "ADMIN" || !active)) {
    return { error: "Staff cannot assign the admin role or deactivate an account." };
  }
  if (actor.role !== "ADMIN") {
    const current = id ? await prisma.user.findUnique({ where: { id }, include: { role: true } }) : null;
    if (current?.role.name === "ADMIN") return { error: "Staff cannot edit an admin account." };
    if (current && current.roleId !== roleId) return { error: "Staff cannot change roles." };
  }

  const duplicate = await prisma.user.findFirst({ where: id ? { email, NOT: { id } } : { email } });
  if (duplicate) return { error: "That email is already in use." };

  if (!id) {
    if (password.length < 8 || password.length > 72) return { error: "Set a password of 8 to 72 characters." };
    const created = await prisma.user.create({
      data: { name, email, phone, address, active, roleId, passwordHash: await bcrypt.hash(password, 10) },
    });
    await writeAudit(actor.id, "user.create", "User", created.id, email);
    revalidatePath("/admin/users");
    redirect(`/admin/users/${created.id}?saved=1`);
  }

  const data: {
    name: string;
    email: string;
    phone: string;
    address: string;
    active: boolean;
    roleId: string;
    passwordHash?: string;
  } = { name, email, phone, address, active, roleId };
  if (password) {
    if (actor.role !== "ADMIN") return { error: "Staff cannot reset a password from this form." };
    if (password.length < 8 || password.length > 72) return { error: "Use a password of 8 to 72 characters." };
    data.passwordHash = await bcrypt.hash(password, 10);
  }
  await prisma.user.update({ where: { id }, data });
  await writeAudit(actor.id, "user.update", "User", id, email);
  revalidatePath("/admin/users");
  redirect(`/admin/users/${id}?saved=1`);
}

export async function deleteUser(formData: FormData) {
  const actor = await requirePermission("users.delete");
  const id = cleanText(formData.get("id"), 80);
  if (formData.get("confirm") !== "on") redirect(`/admin/users/${id}?error=confirm`);
  if (id === actor.id) redirect(`/admin/users/${id}?error=self`);

  const person = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!person) redirect("/admin/users");
  if (person.role.name === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true } });
    if (admins <= 1) redirect(`/admin/users/${id}?error=last-admin`);
  }
  await prisma.user.delete({ where: { id } });
  await writeAudit(actor.id, "user.delete", "User", id, person.email);
  redirect("/admin/users?saved=deleted");
}

export async function saveRolePermissions(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("roles.write");
  const roleId = cleanText(formData.get("roleId"), 80);
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) return { error: "That role was not found." };
  if (role.name === "ADMIN") return { error: "The admin role keeps every permission in code." };

  const selected = formData.getAll("permissionId").map((value) => String(value));
  const permissions = await prisma.permission.findMany({ where: { id: { in: selected } } });
  await prisma.rolePermission.deleteMany({ where: { roleId } });
  if (permissions.length) {
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId, permissionId: permission.id })),
    });
  }
  await writeAudit(actor.id, "role.permissions", "Role", roleId, `${role.name}: ${permissions.length} permissions.`);
  revalidatePath("/admin/roles");
  redirect(`/admin/roles/${roleId}?saved=1`);
}

export async function saveSettings(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const entries = [
    ["companyName", cleanText(formData.get("companyName"), 80) || "Aftercare List"],
    ["supportEmail", cleanEmail(formData.get("supportEmail")) || "desk@aftercare.test"],
    ["clinicLabel", cleanText(formData.get("clinicLabel"), 80) || "Sample Clinic"],
    ["listEnabled", formData.get("listEnabled") === "on" ? "true" : "false"],
  ] as const;
  for (const [key, value] of entries) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit(actor.id, "settings.update", "Setting", null, `listEnabled=${entries[3][1]}.`);
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("blog.write");
  const id = cleanText(formData.get("id"), 80);
  const title = cleanText(formData.get("title"), 140);
  const excerpt = cleanText(formData.get("excerpt"), 240);
  const content = cleanText(formData.get("content"), 8000);
  const authorName = cleanText(formData.get("authorName"), 80) || "Aftercare List";
  const published = formData.get("published") === "on";
  if (title.length < 4) return { error: "Enter a title." };
  if (excerpt.length < 8) return { error: "Enter a short excerpt." };
  if (content.length < 20) return { error: "Write the post." };

  const slugInput = cleanText(formData.get("slug"), 80);
  const slug = slugify(slugInput || title);
  const duplicate = await prisma.blogPost.findFirst({ where: id ? { slug, NOT: { id } } : { slug } });
  if (duplicate) return { error: "That address is already used." };

  if (id) {
    await prisma.blogPost.update({ where: { id }, data: { title, excerpt, content, authorName, published, slug } });
    await writeAudit(actor.id, "blog.update", "BlogPost", id, title);
    redirect(`/admin/blog/${id}?saved=1`);
  }
  const post = await prisma.blogPost.create({
    data: { title, excerpt, content, authorName, published, slug },
  });
  await writeAudit(actor.id, "blog.create", "BlogPost", post.id, title);
  redirect(`/admin/blog/${post.id}?saved=1`);
}

export async function deletePost(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = cleanText(formData.get("id"), 80);
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit(actor.id, "blog.delete", "BlogPost", id, "Removed a journal post.");
  redirect("/admin/blog?saved=deleted");
}

export async function saveTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = cleanText(formData.get("id"), 80);
  const name = cleanText(formData.get("name"), 80);
  const role = cleanText(formData.get("role"), 80);
  const quote = cleanText(formData.get("quote"), 400);
  const published = formData.get("published") === "on";
  const sortOrder = Number(formData.get("sortOrder") || 0);
  if (name.length < 2 || role.length < 2 || quote.length < 8) redirect("/admin/testimonials?error=fields");
  if (id) {
    await prisma.testimonial.update({
      where: { id },
      data: { name, role, quote, published, sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0 },
    });
  } else {
    await prisma.testimonial.create({
      data: { name, role, quote, published, sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0 },
    });
  }
  await writeAudit(actor.id, "testimonial.save", "Testimonial", id || null, name);
  redirect("/admin/testimonials?saved=1");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = cleanText(formData.get("id"), 80);
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "testimonial.delete", "Testimonial", id, "Removed a quote.");
  redirect("/admin/testimonials?saved=deleted");
}

export async function savePricing(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = cleanText(formData.get("id"), 80);
  const name = cleanText(formData.get("name"), 80);
  const price = cleanText(formData.get("price"), 40);
  const period = cleanText(formData.get("period"), 40);
  const description = cleanText(formData.get("description"), 400);
  const features = cleanText(formData.get("features"), 800);
  const highlighted = formData.get("highlighted") === "on";
  const sortOrder = Number(formData.get("sortOrder") || 0);
  if (name.length < 2 || price.length < 1) redirect("/admin/pricing?error=fields");
  const data = {
    name,
    price,
    period: period || "install",
    description,
    features,
    highlighted,
    sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
  };
  if (id) await prisma.pricingPlan.update({ where: { id }, data });
  else await prisma.pricingPlan.create({ data });
  await writeAudit(actor.id, "pricing.save", "PricingPlan", id || null, name);
  redirect("/admin/pricing?saved=1");
}

export async function deletePricing(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = cleanText(formData.get("id"), 80);
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit(actor.id, "pricing.delete", "PricingPlan", id, "Removed a tier.");
  redirect("/admin/pricing?saved=deleted");
}

export async function saveMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const name = cleanText(formData.get("name"), 80);
  const path = cleanText(formData.get("path"), 160);
  const mime = cleanText(formData.get("mime"), 80) || "text/plain";
  const note = cleanText(formData.get("note"), 240);
  if (name.length < 2 || !path.startsWith("/")) redirect("/admin/media?error=fields");
  const asset = await prisma.mediaAsset.create({ data: { name, path, mime, note } });
  await writeAudit(actor.id, "media.create", "MediaAsset", asset.id, name);
  redirect("/admin/media?saved=1");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = cleanText(formData.get("id"), 80);
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit(actor.id, "media.delete", "MediaAsset", id, "Removed a media register row.");
  redirect("/admin/media?saved=deleted");
}

export async function deleteContact(formData: FormData) {
  const actor = await requirePermission("messages.read");
  const id = cleanText(formData.get("id"), 80);
  await prisma.contactMessage.delete({ where: { id } });
  await writeAudit(actor.id, "contact.delete", "ContactMessage", id, "Removed a message.");
  redirect("/admin/contacts?saved=deleted");
}

export async function markNotification(formData: FormData) {
  const user = await requireUser();
  const id = cleanText(formData.get("id"), 80);
  const note = await prisma.notification.findUnique({ where: { id } });
  if (!note) redirect("/notifications");
  const desk = can(user, "notifications.read");
  if (note.userId !== user.id && !desk) redirect("/forbidden");
  await prisma.notification.update({ where: { id }, data: { read: true } });
  redirect(formData.get("scope") === "admin" ? "/admin/notifications?saved=1" : "/notifications?saved=1");
}

export async function markAllRead() {
  const user = await requireUser();
  await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  redirect("/notifications?saved=1");
}

export async function runJobs() {
  const actor = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "job.process",
    "Job",
    null,
    `Processed ${summary.processed}. Completed ${summary.completed}. Failed ${summary.failed}.`,
  );
  redirect(`/admin/jobs?saved=${summary.completed}`);
}
