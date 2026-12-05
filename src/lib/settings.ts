import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function listEnabled() {
  return (await getSetting("listEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, clinicLabel] = await Promise.all([
    getSetting("companyName", "Aftercare List"),
    getSetting("supportEmail", "desk@aftercare.test"),
    getSetting("clinicLabel", "Sample Clinic"),
  ]);
  return { companyName, supportEmail, clinicLabel };
}
