import { isTaskKind } from "@/lib/kinds";
import { parseDay } from "@/lib/days";

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "").trim().toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "").trim().slice(0, max);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export function safeNext(value: FormDataEntryValue | string | null | undefined) {
  if (typeof value !== "string") return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/dashboard";
  return value;
}

export function parseDayIndex(value: FormDataEntryValue | null, dayCount = 7) {
  const day = Number(value);
  if (!Number.isInteger(day) || day < 1 || day > dayCount) return null;
  return day;
}

export function parsePlanFields(formData: FormData) {
  const procedureName = cleanText(formData.get("procedureName"), 120);
  const clinicName = cleanText(formData.get("clinicName"), 120);
  const startDate = parseDay(String(formData.get("startDate") || ""));
  const patientId = cleanText(formData.get("patientId"), 80);
  const status = String(formData.get("status") || "open") === "closed" ? "closed" : "open";
  if (procedureName.length < 2) return { ok: false as const, error: "Enter the procedure name the clinic already uses." };
  if (clinicName.length < 2) return { ok: false as const, error: "Enter the clinic name." };
  if (!startDate) return { ok: false as const, error: "Enter the first day of the seven-day list." };
  return { ok: true as const, data: { procedureName, clinicName, startDate, patientId, status } };
}

export function parseTaskFields(formData: FormData, dayCount = 7) {
  const label = cleanText(formData.get("label"), 80);
  const kind = String(formData.get("kind") || "");
  const dayIndex = parseDayIndex(formData.get("dayIndex"), dayCount);
  if (!isTaskKind(kind)) return { ok: false as const, error: "Choose a tick kind." };
  if (label.length < 2) return { ok: false as const, error: "Enter the short label the clinic uses." };
  if (!dayIndex) return { ok: false as const, error: "Choose a day from 1 to 7." };
  return { ok: true as const, data: { label, kind, dayIndex } };
}
