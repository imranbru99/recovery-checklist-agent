import { SavedNote } from "@/components/bits";
import { one } from "@/lib/days";
import { prisma } from "@/lib/db";
import { updatePreferences } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Preferences" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const row = await prisma.user.findUnique({ where: { id: user.id } });
  return (
    <>
      <p className="kicker">Preferences</p>
      <h1>Notices for stored progress</h1>
      <SavedNote flag={one(query.saved)} text="Preferences saved." />
      <div className="panel">
        <p>
          When a RECOVERY_PROGRESS job stores a new fraction, this account can get an in-app notice. The live ticks on
          the clipboard do not depend on this switch.
        </p>
        <form action={updatePreferences} className="fields">
          <label>
            <span>
              <input type="checkbox" name="notifyOnProgress" defaultChecked={row?.notifyOnProgress ?? true} /> Tell me
              when a stored score changes
            </span>
          </label>
          <button className="btn" type="submit">
            Save preferences
          </button>
        </form>
      </div>
    </>
  );
}
