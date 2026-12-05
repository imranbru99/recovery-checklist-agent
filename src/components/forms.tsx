"use client";

import { useActionState } from "react";
import { updateProfile, changePassword } from "@/server/account-actions";
import { savePost, saveRolePermissions, saveUser } from "@/server/admin-actions";
import { login, register } from "@/server/auth-actions";
import { sendMessage } from "@/server/contact-actions";
import { saveDayNote, savePlan, updatePlan } from "@/server/list-actions";
import { isoDate } from "@/lib/days";
import type { FormState } from "@/lib/types";

const initial: FormState = { error: "" };

function Alert({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="note-bad" role="alert">
      {error}
    </p>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="next" value={next} />
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Creating…" : "Create account"}
      </button>
    </form>
  );
}

export function ContactForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(sendMessage, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Subject
        <input name="subject" required maxLength={120} />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={8} maxLength={2000} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send to the desk"}
      </button>
    </form>
  );
}

export function ProfileForm({ name, phone, address }: { name: string; phone: string; address: string }) {
  const [state, action, pending] = useActionState(updateProfile, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required minLength={2} maxLength={80} />
      </label>
      <div className="inline-fields">
        <label>
          Phone
          <input name="phone" defaultValue={phone} maxLength={40} />
        </label>
        <label>
          Address
          <input name="address" defaultValue={address} maxLength={200} />
        </label>
      </div>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Current password
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label>
        New password
        <input name="next" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Updating…" : "Change password"}
      </button>
    </form>
  );
}

export function NoteForm({
  id,
  planId,
  dayIndex,
  dayCount,
  body,
}: {
  id?: string;
  planId: string;
  dayIndex: number;
  dayCount: number;
  body?: string;
}) {
  const [state, action, pending] = useActionState(saveDayNote, initial);
  const days = Array.from({ length: dayCount }, (_, index) => index + 1);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <input type="hidden" name="planId" value={planId} />
      <label>
        Day
        <select name="dayIndex" defaultValue={String(dayIndex)}>
          {days.map((day) => (
            <option key={day} value={day}>
              Day {day}
            </option>
          ))}
        </select>
      </label>
      <label>
        Note
        <textarea name="body" required minLength={2} maxLength={2000} defaultValue={body} />
      </label>
      <p className="muted">Words such as fever or bleeding only raise the clinic contact line. They do not change the list.</p>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : id ? "Save note" : "Add note"}
      </button>
    </form>
  );
}

export function PlanForm({
  id,
  patients,
  procedureName,
  clinicName,
  startDate,
  status,
  patientId,
}: {
  id?: string;
  patients: { id: string; name: string; email: string }[];
  procedureName?: string;
  clinicName?: string;
  startDate?: Date;
  status?: string;
  patientId?: string;
}) {
  const actionFn = id ? updatePlan : savePlan;
  const [state, action, pending] = useActionState(actionFn, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      {!id ? (
        <label>
          Patient
          <select name="patientId" defaultValue={patientId || patients[0]?.id || ""} required>
            {patients.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} · {person.email}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <input type="hidden" name="patientId" value={patientId || ""} />
      )}
      <label>
        Procedure name the clinic already uses
        <input name="procedureName" defaultValue={procedureName} required minLength={2} maxLength={120} />
      </label>
      <label>
        Clinic name
        <input name="clinicName" defaultValue={clinicName} required minLength={2} maxLength={120} />
      </label>
      <div className="inline-fields">
        <label>
          First day
          <input name="startDate" type="date" defaultValue={startDate ? isoDate(startDate) : ""} required />
        </label>
        {id ? (
          <label>
            Status
            <select name="status" defaultValue={status || "open"}>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
            </select>
          </label>
        ) : null}
      </div>
      <p className="muted">
        A new list places three tick labels on each of seven days: Walk, Medication taken, and Wound photo note. Rename
        them later if the clinic uses different words. This does not add care steps.
      </p>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : id ? "Save list" : "Open seven-day list"}
      </button>
    </form>
  );
}

type UserShape = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  active: boolean;
  roleId: string;
};

export function UserForm({
  user,
  roles,
  actorRole,
}: {
  user?: UserShape;
  roles: { id: string; name: string }[];
  actorRole: string;
}) {
  const [state, action, pending] = useActionState(saveUser, initial);
  const roleChoices = actorRole === "ADMIN" ? roles : roles.filter((role) => role.name !== "ADMIN");
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <label>
        Name
        <input name="name" defaultValue={user?.name} required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={user?.email} required />
      </label>
      <div className="inline-fields">
        <label>
          Phone
          <input name="phone" defaultValue={user?.phone || ""} maxLength={40} />
        </label>
        <label>
          Address
          <input name="address" defaultValue={user?.address || ""} maxLength={200} />
        </label>
      </div>
      <label>
        Role
        <select name="roleId" defaultValue={user?.roleId || roleChoices[0]?.id}>
          {roleChoices.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </label>
      <label className="check-list">
        <span>
          <input type="checkbox" name="active" defaultChecked={user ? user.active : true} /> Active account
        </span>
      </label>
      <label>
        {user ? "New password (admins only, leave blank to keep)" : "Password"}
        <input name="password" type="password" autoComplete="new-password" minLength={user ? undefined : 8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : user ? "Save account" : "Create account"}
      </button>
    </form>
  );
}

export function PostForm({
  post,
}: {
  post?: { id: string; title: string; slug: string; excerpt: string; content: string; authorName: string; published: boolean };
}) {
  const [state, action, pending] = useActionState(savePost, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <label>
        Title
        <input name="title" defaultValue={post?.title} required minLength={4} maxLength={140} />
      </label>
      <label>
        Address slug
        <input name="slug" defaultValue={post?.slug} maxLength={80} />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" defaultValue={post?.excerpt} required minLength={8} maxLength={240} />
      </label>
      <label>
        Body
        <textarea name="content" defaultValue={post?.content} required minLength={20} maxLength={8000} />
      </label>
      <label>
        Author line
        <input name="authorName" defaultValue={post?.authorName || "Aftercare List"} maxLength={80} />
      </label>
      <label>
        <span>
          <input type="checkbox" name="published" defaultChecked={post ? post.published : true} /> Published
        </span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save post"}
      </button>
    </form>
  );
}

export function RoleForm({
  roleId,
  permissions,
  selected,
}: {
  roleId: string;
  permissions: { id: string; key: string; name: string; description: string }[];
  selected: string[];
}) {
  const [state, action, pending] = useActionState(saveRolePermissions, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="roleId" value={roleId} />
      <div className="check-list">
        {permissions.map((permission) => (
          <label key={permission.id}>
            <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={selected.includes(permission.id)} />
            <span>
              <strong>{permission.name}</strong>
              <br />
              <span className="muted">
                {permission.key} — {permission.description}
              </span>
            </span>
          </label>
        ))}
      </div>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save permissions"}
      </button>
    </form>
  );
}
