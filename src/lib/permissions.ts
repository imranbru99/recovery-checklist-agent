export const PERMISSIONS = [
  {
    key: "plans.read.own",
    name: "Read own list",
    description: "View the signed-in patient's plan, ticks, and day notes.",
  },
  {
    key: "plans.write.own",
    name: "Tick own list",
    description: "Tick tasks and write day notes on the signed-in patient's list.",
  },
  {
    key: "plans.read.all",
    name: "Read every list",
    description: "View plans, ticks, and notes for every patient on this install.",
  },
  {
    key: "plans.write.all",
    name: "Edit every list",
    description: "Open plans, rename clinic labels, and tick tasks for any patient.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names and contact details.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account. Admins only.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the RECOVERY_PROGRESS queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due RECOVERY_PROGRESS jobs and enqueue a list score.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change list settings, including the listEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing tiers, quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.lists",
    name: "Export every list",
    description: "Download a CSV of every patient's ticks, plans, and notes.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["plans.read.own", "plans.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
