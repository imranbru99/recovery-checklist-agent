import { SavedNote } from "@/components/bits";
import { one } from "@/lib/days";
import { getSetting } from "@/lib/settings";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const [companyName, supportEmail, clinicLabel, listEnabled] = await Promise.all([
    getSetting("companyName", "Aftercare List"),
    getSetting("supportEmail", "desk@aftercare.test"),
    getSetting("clinicLabel", "Sample Clinic"),
    getSetting("listEnabled", "true"),
  ]);
  return (
    <>
      <p className="kicker">Settings</p>
      <h1>Install settings</h1>
      <SavedNote flag={one(query.saved)} text="Settings saved." />
      <div className="panel">
        <form className="fields" action={saveSettings}>
          <label>
            Product name
            <input name="companyName" defaultValue={companyName} maxLength={80} />
          </label>
          <label>
            Desk email
            <input name="supportEmail" type="email" defaultValue={supportEmail} />
          </label>
          <label>
            Clinic label on the public page
            <input name="clinicLabel" defaultValue={clinicLabel} maxLength={80} />
          </label>
          <label>
            <span>
              <input type="checkbox" name="listEnabled" defaultChecked={listEnabled === "true"} /> listEnabled — store
              scores from RECOVERY_PROGRESS
            </span>
          </label>
          <p className="muted">
            When this flag is off, patients can still tick and the live fraction still shows. The job will not overwrite
            the stored score.
          </p>
          <button className="btn" type="submit">
            Save settings
          </button>
        </form>
      </div>
    </>
  );
}
