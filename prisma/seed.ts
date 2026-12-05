import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

const prisma = new PrismaClient();

function atNoon(offsetDays: number) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  return date;
}

const STARTER = [
  { kind: "walk", label: "Walk" },
  { kind: "medication", label: "Medication taken" },
  { kind: "wound_photo", label: "Wound photo note" },
] as const;

function isDone(day: number, kind: string) {
  if (day <= 3) return true;
  if (day === 4 && kind !== "wound_photo") return true;
  return false;
}

async function main() {
  await prisma.job.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.dayNote.deleteMany();
  await prisma.task.deleteMany();
  await prisma.plan.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissions = await Promise.all(
    PERMISSIONS.map((permission) =>
      prisma.permission.create({
        data: { key: permission.key, name: permission.name, description: permission.description },
      }),
    ),
  );
  const byKey = new Map(permissions.map((permission) => [permission.key, permission.id]));

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full desk, including role edits and account deletion.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Opens lists, edits labels, and runs progress jobs. Cannot edit roles or delete users.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Ticks their own list and writes day notes.",
    },
  });

  async function grant(roleId: string, keys: string[]) {
    await prisma.rolePermission.createMany({
      data: keys.map((key) => ({ roleId, permissionId: byKey.get(key)! })),
    });
  }

  await grant(adminRole.id, PERMISSIONS.map((permission) => permission.key));
  await grant(
    staffRole.id,
    PERMISSIONS.map((permission) => permission.key).filter((key) => !STAFF_EXCLUDED.includes(key)),
  );
  await grant(userRole.id, [...USER_PERMISSIONS]);

  const [admin, staff, patient] = await Promise.all([
    prisma.user.create({
      data: {
        name: "Clinic Admin",
        email: "admin@aftercare.test",
        passwordHash: await bcrypt.hash("Admin12345!", 10),
        phone: "Desk line",
        roleId: adminRole.id,
      },
    }),
    prisma.user.create({
      data: {
        name: "Clinic Staff",
        email: "staff@aftercare.test",
        passwordHash: await bcrypt.hash("Staff12345!", 10),
        phone: "Desk line",
        roleId: staffRole.id,
      },
    }),
    prisma.user.create({
      data: {
        name: "Listed Patient",
        email: "user@aftercare.test",
        passwordHash: await bcrypt.hash("User12345!", 10),
        phone: "Home line",
        address: "Sample street",
        roleId: userRole.id,
      },
    }),
  ]);

  const startDate = atNoon(-4);
  const plan = await prisma.plan.create({
    data: {
      patientId: patient.id,
      openedById: staff.id,
      procedureName: "Knee day-case list",
      clinicName: "Sample Clinic",
      startDate,
      dayCount: 7,
      status: "open",
      scoredDone: 9,
      scoredTotal: 21,
      scoredAt: atNoon(-1),
      tasks: {
        create: Array.from({ length: 7 }, (_, index) => index + 1).flatMap((dayIndex) =>
          STARTER.map((item, sortOrder) => {
            const done = isDone(dayIndex, item.kind);
            return {
              dayIndex,
              label: item.label,
              kind: item.kind,
              sortOrder,
              done,
              doneAt: done ? atNoon(-4 + dayIndex - 1) : null,
            };
          }),
        ),
      },
    },
  });

  await prisma.dayNote.createMany({
    data: [
      {
        planId: plan.id,
        authorId: patient.id,
        dayIndex: 1,
        alert: false,
        body: "Short walk in the hall. The medication tick matches the paper card from the clinic. The photo note stays on the phone, not on this list.",
      },
      {
        planId: plan.id,
        authorId: patient.id,
        dayIndex: 2,
        alert: true,
        body: "The photo note mentions bleeding at the edge of the dressing.",
      },
      {
        planId: plan.id,
        authorId: patient.id,
        dayIndex: 4,
        alert: true,
        body: "Woke with a fever and stayed in the chair for the morning.",
      },
    ],
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: patient.id,
        title: "List opened",
        body: "Sample Clinic opened Knee day-case list. Tick the labels the clinic entered. Progress is ticks done / tasks.",
        read: true,
      },
      {
        userId: patient.id,
        title: "Day 2 note",
        body: "contact your clinic or emergency services.",
        read: false,
      },
    ],
  });

  await prisma.job.create({
    data: {
      type: "RECOVERY_PROGRESS",
      payload: JSON.stringify({ planId: plan.id }),
      status: "completed",
      result: "9 / 21",
      attempts: 1,
      runAt: atNoon(-1),
      createdById: staff.id,
    },
  });
  await prisma.job.create({
    data: {
      type: "RECOVERY_PROGRESS",
      payload: JSON.stringify({ planId: plan.id }),
      status: "pending",
      runAt: new Date(),
      createdById: staff.id,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: staff.id,
      action: "plan.create",
      entity: "Plan",
      entityId: plan.id,
      detail: "Opened Knee day-case list for user@aftercare.test. The name is the one the clinic already uses.",
    },
  });
  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "settings.seed",
      entity: "Setting",
      entityId: null,
      detail: "listEnabled starts on.",
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Aftercare List" },
      { key: "supportEmail", value: "desk@aftercare.test" },
      { key: "clinicLabel", value: "Sample Clinic" },
      { key: "listEnabled", value: "true" },
    ],
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "ticks-done-over-tasks",
        title: "Ticks done, divided by tasks",
        excerpt: "The only progress number on Aftercare List is a count of boxes the clinic already entered.",
        authorName: "Aftercare List",
        published: true,
        publishedAt: atNoon(-12),
        content: [
          "A seven-day list holds the labels the desk typed. Each label is a box. When the patient ticks it, that box counts as done.",
          "Progress is ticks done / tasks. If eleven boxes are ticked and the clinic entered twenty-one tasks, the clipboard shows 11 / 21. Unticked tasks stay in the denominator. They are not dropped and they are not stored as zero days.",
          "The live fraction is counted from the boxes. RECOVERY_PROGRESS stores the same fraction when the listEnabled flag is on. The stored copy can lag behind the live ticks until the job runs.",
        ].join("\n\n"),
      },
      {
        slug: "the-list-does-not-change-a-dose",
        title: "The list does not change a dose",
        excerpt: "Medication taken is a tick. It is not a new prescription and not a change to one the clinic already wrote.",
        authorName: "Aftercare List",
        published: true,
        publishedAt: atNoon(-9),
        content: [
          "Clinics already hand people a paper card. One line often says medication taken. Aftercare List keeps that line as a tick the patient can mark.",
          "The app does not name a medicine, does not print a dose, and does not suggest a change. If the clinic uses different words, staff rename the label. Renaming a label edits the clipboard. It does not edit treatment.",
          "Walk and wound photo note work the same way. Walk is not a distance. Wound photo note means a note was made. The photo stays off this list.",
        ].join("\n\n"),
      },
      {
        slug: "fever-and-bleeding-notes",
        title: "When a note says fever or bleeding",
        excerpt: "Those two words show one fixed line. The list does not add steps after them.",
        authorName: "Aftercare List",
        published: true,
        publishedAt: atNoon(-6),
        content: [
          "Day notes and tick notes are free text. If the text contains fever or bleeding, the page shows: contact your clinic or emergency services.",
          "That sentence is the whole notice. It is not a reading of the note, not a triage result, and not a treatment change. The words can appear in a sentence such as a report of bleeding on a dressing photo.",
          "For anything else in a note, the list stores the words and leaves them alone. Questions about care go to the clinic that named the procedure.",
        ].join("\n\n"),
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Day-case patient",
        role: "Ticks a paper card at home",
        quote: "I mark the three boxes the clinic wrote. The fraction tells me how many are still open. It does not tell me what to do next.",
        sortOrder: 1,
      },
      {
        name: "Clinic coordinator",
        role: "Types the labels before someone goes home",
        quote: "We type the procedure name we already use on the paperwork. The list shows that name. It does not explain the procedure.",
        sortOrder: 2,
      },
      {
        name: "Ward clerk",
        role: "Reads the fraction at the desk",
        quote: "11 / 21 is a count of ticks. If a note says fever, the screen shows the contact line and nothing more.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Clipboard",
        price: "0",
        period: "Single desk",
        description: "One SQLite file, three roles, and a seven-day list for a clinic that already names its own procedures.",
        features: "Patient ticks|Staff labels|CSV of one install",
        sortOrder: 1,
      },
      {
        name: "Desk",
        price: "24",
        period: "Each month",
        description: "The same clipboard with the progress job, the journal, and a media register of paths rather than photos.",
        features: "RECOVERY_PROGRESS job|listEnabled flag|Journal and quotes",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Clinic install",
        price: "180",
        period: "Each year",
        description: "A self-hosted year for a desk that wants the audit log and every-list CSV on the same machine.",
        features: "Audit log|Every-list CSV|Role catalog",
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.create({
    data: {
      name: "Day strip mark",
      path: "/marks/day-strip.svg",
      mime: "image/svg+xml",
      note: "Clay tick used on public pages. Not a clinical image.",
    },
  });

  await prisma.contactMessage.create({
    data: {
      name: "Front desk visitor",
      email: "visitor@aftercare.test",
      subject: "Where the fraction comes from",
      message: "Please confirm the public page shows ticks done divided by tasks, and that fever in a note only shows the clinic contact line.",
    },
  });

  console.log(`Seeded plan ${plan.id} for ${patient.email}. Live ticks should read 11 / 21. Stored score is 9 / 21 until the pending job runs.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
